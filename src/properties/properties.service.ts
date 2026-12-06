import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PropertySummaryDto } from './dto/property-response.dto';
import { ScenarioSnapshotDto } from './dto/scenario-snapshot.dto';

@Injectable()
export class PropertiesService {
  constructor(private readonly prisma: PrismaService) {}

  async listByUser(userId: string): Promise<PropertySummaryDto[]> {
    const properties = await this.prisma.property.findMany({
      where: { userId },
      orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
      select: {
        id: true,
        name: true,
        updatedAt: true,
        scenarios: {
          orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
          select: { id: true, name: true, createdAt: true, snapshot: true },
        },
      },
    });

    return properties.map((property) => ({
      id: property.id,
      name: property.name,
      updatedAt: property.updatedAt,
      scenarios: property.scenarios.map((scenario) => ({
        id: scenario.id,
        name: scenario.name,
        createdAt: scenario.createdAt,
        snapshot: scenario.snapshot as unknown as ScenarioSnapshotDto,
      })),
    }));
  }
}
