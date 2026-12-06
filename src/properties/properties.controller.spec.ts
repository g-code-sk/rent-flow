import { Test, TestingModule } from '@nestjs/testing';
import { AuthGuard } from '../auth/auth.guard';
import { PropertiesController } from './properties.controller';
import { PropertiesService } from './properties.service';

describe('PropertiesController', () => {
  let controller: PropertiesController;
  const mockPropertiesService = {
    listByUser: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PropertiesController],
      providers: [{ provide: PropertiesService, useValue: mockPropertiesService }],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<PropertiesController>(PropertiesController);
    jest.clearAllMocks();
  });

  it('returns properties for the current user', async () => {
    const properties = [{ id: 'prop-1', name: 'Byt Ružinov', updatedAt: new Date('2026-01-01T00:00:00.000Z') }];
    mockPropertiesService.listByUser.mockResolvedValue(properties);

    const result = await controller.list({ id: 'user-1', email: 'a@b.sk', name: 'Jozef' });

    expect(mockPropertiesService.listByUser).toHaveBeenCalledWith('user-1');
    expect(result).toEqual({ properties });
  });
});
