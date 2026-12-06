import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { HoneypotGuard } from '../common/guards/honeypot.guard';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { OptOutDto } from './dto/opt-out.dto';
import { SubscribeWaitlistDto } from './dto/subscribe-waitlist.dto';
import { EngagementService } from './engagement.service';

@UseGuards(ThrottlerGuard, HoneypotGuard)
@Controller('api')
export class EngagementController {
  constructor(private readonly engagementService: EngagementService) {}

  @Post('waitlist')
  @HttpCode(HttpStatus.NO_CONTENT)
  async subscribeWaitlist(@Body() dto: SubscribeWaitlistDto): Promise<void> {
    await this.engagementService.subscribeWaitlist(dto.email);
  }

  @Post('feedback')
  @HttpCode(HttpStatus.NO_CONTENT)
  async createFeedback(@Body() dto: CreateFeedbackDto): Promise<void> {
    await this.engagementService.createFeedback({ body: dto.body, email: dto.email });
  }

  @Post('opt-out')
  @HttpCode(HttpStatus.NO_CONTENT)
  async optOut(@Body() dto: OptOutDto): Promise<void> {
    await this.engagementService.optOutEmail(dto.email);
  }
}
