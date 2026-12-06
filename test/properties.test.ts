import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { createApp } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";

const emails: string[] = [];
let server: Server;
let baseUrl = "";

const snapshot = {
   schemaVersion: 1,
   formValues: { rentMonthly: 750, vacancyReservePercent: 5 },
   formYearlyCounts: { vacancyReservePercent: 1 },
   activeExpenseIds: ["vacancyReservePercent"],
};

before(async () => {
   const app = createApp();
   server = app.listen(0, "127.0.0.1");
   await new Promise<void>((resolve) => server.once("listening", resolve));
   const address = server.address() as AddressInfo;
   baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
   if (emails.length > 0) {
      await prisma.user.deleteMany({ where: { email: { in: emails } } });
   }
   await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
   });
   await prisma.$disconnect();
});

test("listing properties rejects a signed-out caller", async () => {
   const response = await api("/api/properties");

   assert.equal(response.status, 401);
   assert.equal(response.json.ok, false);
   if (response.json.ok) {
      return;
   }
   assert.equal(response.json.error.code, "unauthenticated");
   assert.equal(response.json.error.message, "Najprv sa prihláste.");
});

test("a signed-in user starts with no properties", async () => {
   const user = await signUp("empty");
   const response = await api("/api/properties", user.cookie);

   assert.equal(response.status, 200);
   assert.deepEqual(response.json, { ok: true, data: { properties: [] } });
});

test("saving a scenario creates a property and returns only calculator inputs", async () => {
   const user = await signUp("create");
   const saved = await api("/api/scenarios", user.cookie, {
      method: "POST",
      body: JSON.stringify({
         name: "  Základný scenár  ",
         propertyName: "  Bratislava – Ružinov  ",
         snapshot: { ...snapshot, taxDetailsOpen: false, summary: { net: 1 } },
      }),
   });

   assert.equal(saved.status, 400);
   assert.equal(saved.json.ok, false);

   const created = await api("/api/scenarios", user.cookie, {
      method: "POST",
      body: JSON.stringify({
         name: "  Základný scenár  ",
         propertyName: "  Bratislava – Ružinov  ",
         snapshot,
      }),
   });

   assert.equal(created.status, 201);
   assert.equal(created.json.ok, true);
   if (!created.json.ok) {
      return;
   }

   const data = created.json.data as {
      property: { id: string; name: string };
      scenario: { id: string; name: string; propertyId: string; snapshot: unknown };
   };
   assert.equal(data.property.name, "Bratislava – Ružinov");
   assert.equal(data.scenario.name, "Základný scenár");
   assert.equal(data.scenario.propertyId, data.property.id);
   assert.deepEqual(data.scenario.snapshot, snapshot);

   const listed = await api("/api/properties", user.cookie);
   assert.equal(listed.status, 200);
   if (!listed.json.ok) {
      return;
   }
   const properties = listed.json.data as { properties: { id: string; name: string }[] };
   assert.deepEqual(
      properties.properties.map((property) => property.name),
      ["Bratislava – Ružinov"],
   );
});

test("a scenario can be saved under an existing property, which becomes the most recently used", async () => {
   const user = await signUp("existing");
   const older = await saveNew(user.cookie, "Starší byt", "Prvý scenár");
   await delay(20);
   await saveNew(user.cookie, "Novší byt", "Druhý scenár");
   await delay(20);

   const again = await api("/api/scenarios", user.cookie, {
      method: "POST",
      body: JSON.stringify({
         name: "Tretí scenár",
         propertyId: older.property.id,
         snapshot,
      }),
   });

   assert.equal(again.status, 201);
   const listed = await api("/api/properties", user.cookie);
   if (!listed.json.ok) {
      assert.fail("expected property list");
   }
   const names = (listed.json.data as { properties: { name: string }[] }).properties.map((property) => property.name);
   assert.deepEqual(names, ["Starší byt", "Novší byt"]);
});

test("the same property name is rejected for one user and allowed for another", async () => {
   const owner = await signUp("owner");
   const other = await signUp("other");
   await saveNew(owner.cookie, "Byt Ružinov", "Scenár");

   const duplicate = await api("/api/scenarios", owner.cookie, {
      method: "POST",
      body: JSON.stringify({
         name: "Ďalší scenár",
         propertyName: "Byt Ružinov",
         snapshot,
      }),
   });

   assert.equal(duplicate.status, 409);
   assert.equal(duplicate.json.ok, false);
   if (duplicate.json.ok) {
      return;
   }
   assert.equal(duplicate.json.error.message, "Nehnuteľnosť s týmto názvom už máte.");
   const details = duplicate.json.error.details as { fieldErrors?: { propertyName?: string[] } };
   assert.equal(details.fieldErrors?.propertyName?.[0], "Nehnuteľnosť s týmto názvom už máte.");

   const listed = await api("/api/properties", owner.cookie);
   if (!listed.json.ok) {
      assert.fail("expected property list");
   }
   assert.equal((listed.json.data as { properties: unknown[] }).properties.length, 1);

   const otherSaved = await saveNew(other.cookie, "Byt Ružinov", "Scenár");
   assert.equal(otherSaved.property.name, "Byt Ružinov");
});

test("saving onto another user's property is rejected", async () => {
   const owner = await signUp("cross-owner");
   const stranger = await signUp("cross-stranger");
   const saved = await saveNew(owner.cookie, "Súkromný byt", "Scenár");

   const rejected = await api("/api/scenarios", stranger.cookie, {
      method: "POST",
      body: JSON.stringify({
         name: "Cudzí scenár",
         propertyId: saved.property.id,
         snapshot,
      }),
   });

   assert.equal(rejected.status, 404);
   assert.equal(rejected.json.ok, false);
   if (!rejected.json.ok) {
      assert.equal(rejected.json.error.message, "Nehnuteľnosť sa nenašla.");
   }

   const strangerList = await api("/api/properties", stranger.cookie);
   assert.deepEqual(strangerList.json, { ok: true, data: { properties: [] } });

   const ownerList = await api("/api/properties", owner.cookie);
   if (!ownerList.json.ok) {
      assert.fail("expected owner list");
   }
   assert.equal((ownerList.json.data as { properties: { name: string }[] }).properties[0]?.name, "Súkromný byt");
});

test("a snapshot without rent or with an unknown expense does not create a property", async () => {
   const user = await signUp("invalid-snapshot");

   const missingRent = await api("/api/scenarios", user.cookie, {
      method: "POST",
      body: JSON.stringify({
         name: "Základný scenár",
         propertyName: "Bez nájmu",
         snapshot: {
            schemaVersion: 1,
            formValues: { vacancyReservePercent: 5 },
            formYearlyCounts: { vacancyReservePercent: 1 },
            activeExpenseIds: ["vacancyReservePercent"],
         },
      }),
   });
   assert.equal(missingRent.status, 400);

   const unknownExpense = await api("/api/scenarios", user.cookie, {
      method: "POST",
      body: JSON.stringify({
         name: "Základný scenár",
         propertyName: "Neznámy výdavok",
         snapshot: {
            schemaVersion: 1,
            formValues: { rentMonthly: 100 },
            formYearlyCounts: {},
            activeExpenseIds: ["notAnExpense"],
         },
      }),
   });
   assert.equal(unknownExpense.status, 400);

   const listed = await api("/api/properties", user.cookie);
   assert.deepEqual(listed.json, { ok: true, data: { properties: [] } });
});

test("creating a scenario without a session is rejected", async () => {
   const response = await api("/api/scenarios", undefined, {
      method: "POST",
      body: JSON.stringify({
         name: "Základný scenár",
         propertyName: "Bratislava",
         snapshot,
      }),
   });

   assert.equal(response.status, 401);
   assert.equal(response.json.ok, false);
});

async function signUp(label: string) {
   const email = `${label}-${crypto.randomUUID()}@example.com`;
   emails.push(email);
   const response = await fetch(`${baseUrl}/api/auth/sign-up/email`, {
      method: "POST",
      headers: {
         "content-type": "application/json",
         origin: "http://localhost:5173",
      },
      body: JSON.stringify({ name: "Test User", email, password: "password1!" }),
   });
   const text = await response.text();
   if (!response.ok) {
      throw new Error(`sign-up failed ${response.status}: ${text}`);
   }

   const cookie = response.headers.getSetCookie().map((value) => value.split(";")[0]).join("; ");
   if (!cookie) {
      throw new Error(`sign-up did not set a session cookie: ${text}`);
   }

   return { email, cookie };
}

async function saveNew(cookie: string, propertyName: string, name: string) {
   const response = await api("/api/scenarios", cookie, {
      method: "POST",
      body: JSON.stringify({ name, propertyName, snapshot }),
   });
   assert.equal(response.status, 201);
   assert.equal(response.json.ok, true);
   if (!response.json.ok) {
      throw new Error("save failed");
   }
   return response.json.data as { property: { id: string; name: string } };
}

async function api(path: string, cookie?: string, init?: RequestInit) {
   const headers = new Headers(init?.headers);
   if (cookie) {
      headers.set("cookie", cookie);
   }
   if (init?.body) {
      headers.set("content-type", "application/json");
   }

   const response = await fetch(`${baseUrl}${path}`, { ...init, headers });
   const json = (await response.json()) as { ok: boolean; data?: unknown; error?: { code: string; message: string; details?: unknown } };
   return { status: response.status, json };
}

function delay(ms: number) {
   return new Promise((resolve) => setTimeout(resolve, ms));
}
