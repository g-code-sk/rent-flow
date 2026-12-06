import { HttpStatus, Injectable } from '@nestjs/common';
import { AppException } from '../common/exceptions/app.exception';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SaveScenarioResponseDto } from './dto/property-response.dto';
import { PROPERTY_MESSAGES, SaveScenarioDto } from './dto/save-scenario.dto';
import { ScenarioSnapshotDto } from './dto/scenario-snapshot.dto';

type PropertyRecord = {
  id: string;
  name: string;
};

@Injectable()
export class ScenariosService {
  constructor(private readonly prisma: PrismaService) {}

  async saveScenario(userId: string, input: SaveScenarioDto): Promise<SaveScenarioResponseDto> {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const property = input.propertyName
          ? await this.createNamedProperty(tx, userId, input.propertyName)
          : await this.findOwnedProperty(tx, userId, input.propertyId);

        const snapshotJson: Prisma.InputJsonValue = {
          schemaVersion: input.snapshot.schemaVersion,
          formValues: input.snapshot.formValues,
          formYearlyCounts: input.snapshot.formYearlyCounts,
          activeExpenseIds: input.snapshot.activeExpenseIds,
        };

        const created = await tx.scenario.create({
          data: {
            propertyId: property.id,
            name: input.name,
            snapshot: snapshotJson,
          },
          select: {
            id: true,
            name: true,
            propertyId: true,
            snapshot: true,
            createdAt: true,
          },
        });

        return {
          property,
          scenario: {
            id: created.id,
            name: created.name,
            propertyId: created.propertyId,
            snapshot: created.snapshot as unknown as ScenarioSnapshotDto,
            createdAt: created.createdAt,
          },
        };
      });
    } catch (error) {
      if (isUniqueViolation(error)) {
        throwDuplicatePropertyError();
      }
      throw error;
    }
  }

  private async createNamedProperty(
    tx: Prisma.TransactionClient,
    userId: string,
    name: string,
  ): Promise<PropertyRecord> {
    const existing = await tx.property.findUnique({
      where: { userId_name: { userId, name } },
      select: { id: true },
    });

    if (existing) {
      throwDuplicatePropertyError();
    }

    return tx.property.create({
      data: { userId, name },
      select: { id: true, name: true },
    });
  }

  private async findOwnedProperty(
    tx: Prisma.TransactionClient,
    userId: string,
    propertyId: string | undefined,
  ): Promise<PropertyRecord> {
    if (!propertyId) {
      throw new AppException(HttpStatus.NOT_FOUND, 'not_found', PROPERTY_MESSAGES.propertyNotFound);
    }

    const property = await tx.property.findFirst({
      where: { id: propertyId, userId },
      select: { id: true, name: true },
    });

    if (!property) {
      throw new AppException(HttpStatus.NOT_FOUND, 'not_found', PROPERTY_MESSAGES.propertyNotFound);
    }

    await tx.property.update({
      where: { id: property.id },
      data: { updatedAt: new Date() },
    });

    return property;
  }
}

function throwDuplicatePropertyError(): never {
  throw new AppException(HttpStatus.CONFLICT, 'duplicate_property_name', PROPERTY_MESSAGES.duplicatePropertyName, {
    formErrors: [],
    fieldErrors: { propertyName: [PROPERTY_MESSAGES.duplicatePropertyName] },
  });
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002';
}
