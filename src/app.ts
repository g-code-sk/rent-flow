import { toNodeHandler } from "better-auth/node";
import express from "express";
import { auth } from "./auth.js";
import { sendError, sendOk } from "./http/apiResponse.js";
import { engagementRouter } from "./routes/engagementRoutes.js";
import { propertyRouter } from "./routes/propertyRoutes.js";

const frontendOrigin =
   process.env.CORS_ORIGIN && process.env.CORS_ORIGIN !== "*" ? process.env.CORS_ORIGIN : "http://localhost:5173";

export function createApp() {
   const app = express();

   app.set("trust proxy", 1);
   app.use((req, res, next) => {
      res.setHeader("Access-Control-Allow-Origin", frontendOrigin);
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
      res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
      res.setHeader("Vary", "Origin");
      if (req.method === "OPTIONS") {
         res.status(204).end();
         return;
      }
      next();
   });

   // better-auth reads the raw body. Parse JSON only after this handler.
   app.all("/api/auth/{*any}", toNodeHandler(auth));

   app.use(express.json({ limit: "32kb" }));

   app.get("/health", (_req, res) => {
      sendOk(res, { status: "ok" });
   });

   app.get("/api/health", (_req, res) => {
      sendOk(res, { status: "ok" });
   });

   app.use("/api", engagementRouter);
   app.use("/api", propertyRouter);

   app.use((_req, res) => {
      sendError(res, 404, "not_found", "Nenájdené.");
   });

   app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
      console.error(error);
      sendError(res, 500, "internal_error", "Niečo sa pokazilo.");
   });

   return app;
}
