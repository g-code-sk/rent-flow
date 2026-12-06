import { fromNodeHeaders } from "better-auth/node";
import type { RequestHandler } from "express";
import { auth } from "../auth.js";
import { sendError } from "./apiResponse.js";

export const unauthenticatedMessage = "Najprv sa prihláste.";

export type AuthenticatedUser = {
   id: string;
   email: string;
   name: string;
};

export const requireUser: RequestHandler = async (req, res, next) => {
   const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
   });

   if (!session?.user) {
      sendError(res, 401, "unauthenticated", unauthenticatedMessage);
      return;
   }

   const user: AuthenticatedUser = {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
   };
   res.locals.user = user;
   next();
};

export function readAuthenticatedUser(locals: { user?: AuthenticatedUser }): AuthenticatedUser {
   if (!locals.user) {
      throw new Error("Authenticated user is missing.");
   }

   return locals.user;
}
