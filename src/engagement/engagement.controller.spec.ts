import { Test, TestingModule } from '@nestjs/testing';
import { ThrottlerGuard } from '@nestjs/throttler';
import { EngagementController } from './engagement.controller';
import { EngagementService } from './engagement.service';

describe('EngagementController', () => {
  let controller: EngagementController;
  const mockEngagementService = {
    subscribeWaitlist: jest.fn(),
    createFeedback: jest.fn(),
    optOutEmail: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EngagementController],
      providers: [{ provide: EngagementService, useValue: mockEngagementService }],
    })
      .overrideGuard(ThrottlerGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<EngagementController>(EngagementController);
    jest.clearAllMocks();
  });

  it('subscribes email to waitlist', async () => {
    await controller.subscribeWaitlist({ email: 'user@example.sk', consent: true });
    expect(mockEngagementService.subscribeWaitlist).toHaveBeenCalledWith('user@example.sk');
  });

  it('creates feedback', async () => {
    await controller.createFeedback({ body: 'Skvelý nástroj', email: 'user@example.sk' });
    expect(mockEngagementService.createFeedback).toHaveBeenCalledWith({
      body: 'Skvelý nástroj',
      email: 'user@example.sk',
    });
  });

  it('opts out email', async () => {
    await controller.optOut({ email: 'user@example.sk' });
    expect(mockEngagementService.optOutEmail).toHaveBeenCalledWith('user@example.sk');
  });
});
