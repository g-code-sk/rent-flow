import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PropertySummaryDto } from './dto/property-response.dto';

@Injectable()
export class PropertiesService {
  constructor(private readonly prisma: PrismaService) {}

  async listByUser(userId: string): Promise<PropertySummaryDto[]> {
    return this.prisma.property.findMany({
      where: { userId },
      orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
      select: { id: true, name: true, updatedAt: true },
    });
  }
}
