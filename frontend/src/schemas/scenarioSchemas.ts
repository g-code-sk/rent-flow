import { z } from "zod";

export const scenarioSchemaVersion = 1;

export const duplicatePropertyNameMessage = "Nehnuteľnosť s týmto názvom už máte.";
export const propertyNameRequiredMessage = "Zadajte názov nehnuteľnosti.";
export const propertyNameTooLongMessage = "Názov nehnuteľnosti môže mať najviac 80 znakov.";
export const scenarioNameRequiredMessage = "Zadajte názov scenára.";
export const scenarioNameTooLongMessage = "Názov scenára môže mať najviac 80 znakov.";
export const propertyChoiceMessage = "Vyberte nehnuteľnosť alebo zadajte nový názov.";
export const propertyNotFoundMessage = "Nehnuteľnosť sa nenašla.";

const inputKey = /^[A-Za-z][A-Za-z0-9]*$/;
const amount = z.number().finite().min(0).max(1_000_000_000);
const yearlyCount = z.number().int().min(0).max(366);

export const scenarioSnapshotSchema = z
   .strictObject({
      schemaVersion: z.literal(scenarioSchemaVersion),
      formValues: z.record(z.string(), amount),
      formYearlyCounts: z.record(z.string(), yearlyCount),
      activeExpenseIds: z.array(z.string()).max(100),
   })
   .superRefine((snapshot, ctx) => {
      if (typeof snapshot.formValues.rentMonthly !== "number") {
         ctx.addIssue({
            code: "custom",
            message: "Chýba mesačný nájom.",
            path: ["formValues", "rentMonthly"],
         });
      }

      for (const key of Object.keys(snapshot.formValues)) {
         if (!inputKey.test(key) || key.length > 64) {
            ctx.addIssue({
               code: "custom",
               message: "Neplatné pole vstupu.",
               path: ["formValues", key],
            });
         }
      }

      for (const key of Object.keys(snapshot.formYearlyCounts)) {
         if (key === "rentMonthly" || !inputKey.test(key) || key.length > 64) {
            ctx.addIssue({
               code: "custom",
               message: "Neplatný ročný počet.",
               path: ["formYearlyCounts", key],
            });
         }
      }

      const seen = new Set<string>();
      for (const id of snapshot.activeExpenseIds) {
         const known = inputKey.test(id) && id in snapshot.formValues && id in snapshot.formYearlyCounts && !seen.has(id);
         seen.add(id);
         if (known) {
            continue;
         }

         ctx.addIssue({
            code: "custom",
            message: "Neplatný zoznam výdavkov.",
            path: ["activeExpenseIds"],
         });
         break;
      }
   });

export type ScenarioSnapshot = z.infer<typeof scenarioSnapshotSchema>;

const propertyNameSchema = z.string().trim().min(1, propertyNameRequiredMessage).max(80, propertyNameTooLongMessage);

export const saveScenarioSchema = z
   .strictObject({
      name: z.string().trim().min(1, scenarioNameRequiredMessage).max(80, scenarioNameTooLongMessage),
      propertyId: z.uuid("Vyberte nehnuteľnosť.").optional(),
      propertyName: propertyNameSchema.optional(),
      snapshot: scenarioSnapshotSchema,
   })
   .superRefine((body, ctx) => {
      const hasPropertyId = body.propertyId !== undefined;
      const hasPropertyName = body.propertyName !== undefined;
      if (hasPropertyId === hasPropertyName) {
         ctx.addIssue({
            code: "custom",
            message: propertyChoiceMessage,
            path: ["propertyName"],
         });
      }
   });

export type SaveScenarioBody = z.infer<typeof saveScenarioSchema>;
