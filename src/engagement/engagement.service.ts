import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EngagementService {
  constructor(private readonly prisma: PrismaService) {}

  async subscribeWaitlist(email: string): Promise<void> {
    const normalizedEmail = email.toLowerCase();

    await this.prisma.waitlistEmail.upsert({
      where: { email: normalizedEmail },
      create: {
        email: normalizedEmail,
        consentedAt: new Date(),
      },
      update: {},
    });
  }

  async createFeedback(input: { body: string; email?: string }): Promise<void> {
    const email = input.email?.trim() ? input.email.trim().toLowerCase() : null;

    await this.prisma.feedback.create({
      data: {
        body: input.body,
        email,
      },
    });
  }

  async optOutEmail(email: string): Promise<void> {
    const normalizedEmail = email.toLowerCase();

    await this.prisma.$transaction([
      this.prisma.waitlistEmail.deleteMany({ where: { email: normalizedEmail } }),
      this.prisma.feedback.updateMany({
        where: { email: normalizedEmail },
        data: { email: null },
      }),
    ]);
  }
}
