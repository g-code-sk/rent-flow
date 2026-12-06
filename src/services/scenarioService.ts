import { prisma } from "../lib/prisma.js";
import { scenarioSnapshotSchema, type SaveScenarioBody, type ScenarioSnapshot } from "../schemas/scenarioSchemas.js";

export type PropertySummary = {
   id: string;
   name: string;
   updatedAt: Date;
};

export type SavedScenario = {
   property: {
      id: string;
      name: string;
   };
   scenario: {
      id: string;
      name: string;
      propertyId: string;
      snapshot: ScenarioSnapshot;
      createdAt: Date;
   };
};

export type SaveScenarioResult = SavedScenario | { error: "duplicate_property_name" | "property_not_found" };

type PropertyRecord = {
   id: string;
   name: string;
};

export async function listProperties(userId: string): Promise<PropertySummary[]> {
   return prisma.property.findMany({
      where: { userId },
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      select: { id: true, name: true, updatedAt: true },
   });
}

export async function saveScenario(userId: string, input: SaveScenarioBody): Promise<SaveScenarioResult> {
   try {
      return await prisma.$transaction(async (tx) => {
         const propertyResult = input.propertyName
            ? await createNamedProperty(tx, userId, input.propertyName)
            : await findOwnedProperty(tx, userId, input.propertyId);

         if ("error" in propertyResult) {
            return propertyResult;
         }

         const created = await tx.scenario.create({
            data: {
               propertyId: propertyResult.property.id,
               name: input.name,
               snapshot: input.snapshot,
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
            property: propertyResult.property,
            scenario: {
               id: created.id,
               name: created.name,
               propertyId: created.propertyId,
               snapshot: scenarioSnapshotSchema.parse(created.snapshot),
               createdAt: created.createdAt,
            },
         };
      });
   } catch (error) {
      if (isUniqueViolation(error)) {
         return { error: "duplicate_property_name" };
      }

      throw error;
   }
}

type PropertyClient = Pick<typeof prisma, "property">;

async function createNamedProperty(
   tx: PropertyClient,
   userId: string,
   name: string,
): Promise<{ property: PropertyRecord } | { error: "duplicate_property_name" }> {
   const existing = await tx.property.findUnique({
      where: { userId_name: { userId, name } },
      select: { id: true },
   });

   if (existing) {
      return { error: "duplicate_property_name" };
   }

   const property = await tx.property.create({
      data: { userId, name },
      select: { id: true, name: true },
   });

   return { property };
}

async function findOwnedProperty(
   tx: PropertyClient,
   userId: string,
   propertyId: string | undefined,
): Promise<{ property: PropertyRecord } | { error: "property_not_found" }> {
   if (!propertyId) {
      return { error: "property_not_found" };
   }

   const property = await tx.property.findFirst({
      where: { id: propertyId, userId },
      select: { id: true, name: true },
   });

   if (!property) {
      return { error: "property_not_found" };
   }

   await tx.property.update({
      where: { id: property.id },
      data: { updatedAt: new Date() },
   });

   return { property };
}

function isUniqueViolation(error: unknown): boolean {
   return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}
