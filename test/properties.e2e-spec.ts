import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as crypto from 'node:crypto';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Properties & Scenarios (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const emails: string[] = [];

  const snapshot = {
    schemaVersion: 1,
    formValues: { rentMonthly: 750, vacancyReservePercent: 5 },
    formYearlyCounts: { vacancyReservePercent: 1 },
    activeExpenseIds: ['vacancyReservePercent'],
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication({ bodyParser: false });
    configureApp(app);
    await app.init();

    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    if (emails.length > 0) {
      await prisma.user.deleteMany({ where: { email: { in: emails } } });
    }
    await app.close();
  });

  async function signUp(label: string): Promise<{ email: string; cookie: string }> {
    const email = `${label}-${crypto.randomUUID()}@example.com`;
    emails.push(email);

    const response = await request(app.getHttpServer())
      .post('/api/auth/sign-up/email')
      .set('Origin', 'http://localhost:5173')
      .send({ name: 'Test User', email, password: 'password1!' });

    if (response.status >= 400) {
      throw new Error(`sign-up failed ${response.status}: ${JSON.stringify(response.body)}`);
    }

    const setCookieHeader = response.headers['set-cookie'];
    const cookies = Array.isArray(setCookieHeader) ? setCookieHeader : setCookieHeader ? [setCookieHeader] : [];
    const cookie = cookies.map((value) => value.split(';')[0]).join('; ');
    if (!cookie) {
      throw new Error('sign-up did not set a session cookie');
    }

    return { email, cookie };
  }

  async function saveNew(cookie: string, propertyName: string, name: string) {
    const response = await request(app.getHttpServer())
      .post('/api/scenarios')
      .set('Cookie', cookie)
      .send({ name, propertyName, snapshot });

    expect(response.status).toBe(201);
    return response.body as { property: { id: string; name: string } };
  }

  it('listing properties rejects a signed-out caller', async () => {
    const response = await request(app.getHttpServer()).get('/api/properties');

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({
      statusCode: 401,
      code: 'unauthenticated',
      message: 'Najprv sa prihláste.',
    });
  });

  it('a signed-in user starts with no properties', async () => {
    const user = await signUp('empty');
    const response = await request(app.getHttpServer()).get('/api/properties').set('Cookie', user.cookie);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ properties: [] });
  });

  it('saving a scenario creates a property and returns only calculator inputs', async () => {
    const user = await signUp('create');

    const rejectedExtra = await request(app.getHttpServer())
      .post('/api/scenarios')
      .set('Cookie', user.cookie)
      .send({
        name: '  Základný scenár  ',
        propertyName: '  Bratislava – Ružinov  ',
        snapshot: { ...snapshot, taxDetailsOpen: false, summary: { net: 1 } },
      });

    expect(rejectedExtra.status).toBe(400);

    const created = await request(app.getHttpServer())
      .post('/api/scenarios')
      .set('Cookie', user.cookie)
      .send({
        name: '  Základný scenár  ',
        propertyName: '  Bratislava – Ružinov  ',
        snapshot,
      });

    expect(created.status).toBe(201);
    expect(created.body.property.name).toBe('Bratislava – Ružinov');
    expect(created.body.scenario.name).toBe('Základný scenár');
    expect(created.body.scenario.propertyId).toBe(created.body.property.id);
    expect(created.body.scenario.snapshot).toEqual(snapshot);

    const listed = await request(app.getHttpServer()).get('/api/properties').set('Cookie', user.cookie);
    expect(listed.status).toBe(200);
    expect(listed.body.properties.map((property: { name: string }) => property.name)).toEqual(['Bratislava – Ružinov']);
  });

  it('a scenario can be saved under an existing property, which becomes the most recently used', async () => {
    const user = await signUp('existing');
    const older = await saveNew(user.cookie, 'Starší byt', 'Prvý scenár');
    await delay(20);
    await saveNew(user.cookie, 'Novší byt', 'Druhý scenár');
    await delay(20);

    const again = await request(app.getHttpServer())
      .post('/api/scenarios')
      .set('Cookie', user.cookie)
      .send({
        name: 'Tretí scenár',
        propertyId: older.property.id,
        snapshot,
      });

    expect(again.status).toBe(201);

    const listed = await request(app.getHttpServer()).get('/api/properties').set('Cookie', user.cookie);
    expect(listed.status).toBe(200);
    expect(listed.body.properties.map((property: { name: string }) => property.name)).toEqual([
      'Starší byt',
      'Novší byt',
    ]);
  });

  it('the same property name is rejected for one user and allowed for another', async () => {
    const owner = await signUp('owner');
    const other = await signUp('other');
    await saveNew(owner.cookie, 'Byt Ružinov', 'Scenár');

    const duplicate = await request(app.getHttpServer())
      .post('/api/scenarios')
      .set('Cookie', owner.cookie)
      .send({
        name: 'Ďalší scenár',
        propertyName: 'Byt Ružinov',
        snapshot,
      });

    expect(duplicate.status).toBe(409);
    expect(duplicate.body.message).toBe('Nehnuteľnosť s týmto názvom už máte.');
    expect(duplicate.body.details?.fieldErrors?.propertyName?.[0]).toBe('Nehnuteľnosť s týmto názvom už máte.');

    const listed = await request(app.getHttpServer()).get('/api/properties').set('Cookie', owner.cookie);
    expect(listed.body.properties).toHaveLength(1);

    const otherSaved = await saveNew(other.cookie, 'Byt Ružinov', 'Scenár');
    expect(otherSaved.property.name).toBe('Byt Ružinov');
  });

  it("saving onto another user's property is rejected", async () => {
    const owner = await signUp('cross-owner');
    const stranger = await signUp('cross-stranger');
    const saved = await saveNew(owner.cookie, 'Súkromný byt', 'Scenár');

    const rejected = await request(app.getHttpServer())
      .post('/api/scenarios')
      .set('Cookie', stranger.cookie)
      .send({
        name: 'Cudzí scenár',
        propertyId: saved.property.id,
        snapshot,
      });

    expect(rejected.status).toBe(404);
    expect(rejected.body.message).toBe('Nehnuteľnosť sa nenašla.');

    const strangerList = await request(app.getHttpServer()).get('/api/properties').set('Cookie', stranger.cookie);
    expect(strangerList.body).toEqual({ properties: [] });

    const ownerList = await request(app.getHttpServer()).get('/api/properties').set('Cookie', owner.cookie);
    expect(ownerList.body.properties[0]?.name).toBe('Súkromný byt');
  });

  it('a snapshot without rent or with an unknown expense does not create a property', async () => {
    const user = await signUp('invalid-snapshot');

    const missingRent = await request(app.getHttpServer())
      .post('/api/scenarios')
      .set('Cookie', user.cookie)
      .send({
        name: 'Základný scenár',
        propertyName: 'Bez nájmu',
        snapshot: {
          schemaVersion: 1,
          formValues: { vacancyReservePercent: 5 },
          formYearlyCounts: { vacancyReservePercent: 1 },
          activeExpenseIds: ['vacancyReservePercent'],
        },
      });
    expect(missingRent.status).toBe(400);

    const unknownExpense = await request(app.getHttpServer())
      .post('/api/scenarios')
      .set('Cookie', user.cookie)
      .send({
        name: 'Základný scenár',
        propertyName: 'Neznámy výdavok',
        snapshot: {
          schemaVersion: 1,
          formValues: { rentMonthly: 100 },
          formYearlyCounts: {},
          activeExpenseIds: ['notAnExpense'],
        },
      });
    expect(unknownExpense.status).toBe(400);

    const listed = await request(app.getHttpServer()).get('/api/properties').set('Cookie', user.cookie);
    expect(listed.body).toEqual({ properties: [] });
  });

  it("lists a user's properties with scenario names, dates, and snapshots, and hides them from other users", async () => {
    const owner = await signUp('browse-owner');
    const stranger = await signUp('browse-stranger');
    const older = await saveNew(owner.cookie, 'Byt Ružinov', 'Starší scenár');
    await delay(20);

    const newerSnapshot = {
      ...snapshot,
      formValues: { rentMonthly: 900, vacancyReservePercent: 5 },
    };
    const newer = await request(app.getHttpServer())
      .post('/api/scenarios')
      .set('Cookie', owner.cookie)
      .send({
        name: 'Novší scenár',
        propertyId: older.property.id,
        snapshot: newerSnapshot,
      });
    expect(newer.status).toBe(201);

    const listed = await request(app.getHttpServer()).get('/api/properties').set('Cookie', owner.cookie);
    expect(listed.status).toBe(200);
    expect(listed.body.properties).toHaveLength(1);

    const property = listed.body.properties[0];
    expect(property).toMatchObject({ id: older.property.id, name: 'Byt Ružinov' });
    expect(property.scenarios.map((scenario: { name: string }) => scenario.name)).toEqual(['Novší scenár', 'Starší scenár']);
    expect(property.scenarios[0].snapshot).toEqual(newerSnapshot);
    expect(property.scenarios[1].snapshot).toEqual(snapshot);
    expect(property.scenarios[0]).not.toHaveProperty('summary');
    expect(new Date(property.scenarios[0].createdAt).getTime()).toBeGreaterThan(new Date(property.scenarios[1].createdAt).getTime());

    const hidden = await request(app.getHttpServer()).get('/api/properties').set('Cookie', stranger.cookie);
    expect(hidden.body).toEqual({ properties: [] });
  });

  it('creating a scenario without a session is rejected', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/scenarios')
      .send({
        name: 'Základný scenár',
        propertyName: 'Bratislava',
        snapshot,
      });

    expect(response.status).toBe(401);
  });
});

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
