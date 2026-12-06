import { Router } from "express";
import { sendError, sendOk } from "../http/apiResponse.js";
import { readAuthenticatedUser, requireUser } from "../http/requireUser.js";
import {
   duplicatePropertyNameMessage,
   propertyNotFoundMessage,
   saveScenarioSchema,
   type SaveScenarioBody,
} from "../schemas/scenarioSchemas.js";
import { listProperties, saveScenario } from "../services/scenarioService.js";
import { validate } from "../http/validate.js";

export const propertyRouter = Router();

propertyRouter.get("/properties", requireUser, async (_req, res) => {
   const user = readAuthenticatedUser(res.locals);
   const properties = await listProperties(user.id);
   sendOk(res, { properties });
});

propertyRouter.post("/scenarios", requireUser, validate(saveScenarioSchema), async (req, res) => {
   const user = readAuthenticatedUser(res.locals);
   const result = await saveScenario(user.id, req.body as SaveScenarioBody);

   if ("error" in result && result.error === "duplicate_property_name") {
      sendError(res, 409, "duplicate_property_name", duplicatePropertyNameMessage, {
         formErrors: [],
         fieldErrors: { propertyName: [duplicatePropertyNameMessage] },
      });
      return;
   }

   if ("error" in result) {
      sendError(res, 404, "not_found", propertyNotFoundMessage);
      return;
   }

   sendOk(res, result, 201);
});
