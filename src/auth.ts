import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { prisma } from "./lib/prisma.js";
import {
   duplicateEmailMessage,
   getRegisterErrorCode,
   getSignInErrorCode,
   invalidInputMessage,
   registerSchema,
   signInSchema,
} from "./schemas/authSchemas.js";

const secret = process.env.BETTER_AUTH_SECRET;

if (!secret) {
   throw new Error("BETTER_AUTH_SECRET is not set");
}

const baseURL = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
const frontendOrigin =
   process.env.CORS_ORIGIN && process.env.CORS_ORIGIN !== "*" ? process.env.CORS_ORIGIN : "http://localhost:5173";

const localDevOrigin = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

export const auth = betterAuth({
   appName: "Ostane z nájmu",
   baseURL,
   secret,
   trustedOrigins: (request) => {
      const origins = [frontendOrigin, baseURL];
      const origin = request?.headers.get("origin");

      if (process.env.NODE_ENV !== "production" && origin && localDevOrigin.test(origin)) {
         origins.push(origin);
      }

      return origins;
   },
   database: prismaAdapter(prisma, {
      provider: "postgresql",
   }),
   emailAndPassword: {
      enabled: true,
      disableSignUp: false,
      requireEmailVerification: false,
      autoSignIn: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
   },
   user: {
      additionalFields: {
         locale: {
            type: "string",
            required: false,
            defaultValue: "sk",
            input: false,
         },
      },
   },
   advanced: {
      useSecureCookies: process.env.NODE_ENV === "production",
      defaultCookieAttributes: {
         httpOnly: true,
         sameSite: "lax",
         secure: process.env.NODE_ENV === "production",
         path: "/",
      },
   },
   hooks: {
      before: createAuthMiddleware(async (ctx) => {
         if (ctx.path !== "/sign-in/email" && ctx.path !== "/sign-up/email") {
            return;
         }

         if (ctx.path === "/sign-in/email") {
            const body = ctx.body as { email?: unknown; password?: unknown } | undefined;
            const parsed = signInSchema.safeParse({
               email: body?.email,
               password: body?.password,
            });

            if (parsed.success) {
               return;
            }

            const issue = parsed.error.issues[0];
            const field = issue?.path[0];
            throw APIError.from("BAD_REQUEST", {
               message: issue?.message ?? invalidInputMessage,
               code: getSignInErrorCode(field, field === "password" ? body?.password : body?.email),
            });
         }

         const body = ctx.body as { name?: unknown; email?: unknown; password?: unknown } | undefined;
         const parsed = registerSchema.safeParse({
            name: body?.name,
            email: body?.email,
            password: body?.password,
         });

         if (!parsed.success) {
            const issue = parsed.error.issues[0];
            const field = issue?.path[0];
            throw APIError.from("BAD_REQUEST", {
               message: issue?.message ?? "Neplatné údaje.",
               code: getRegisterErrorCode(field, field === "password" ? body?.password : field === "name" ? body?.name : body?.email),
            });
         }

         const existing = await prisma.user.findUnique({
            where: { email: parsed.data.email },
         });
         if (existing) {
            throw APIError.from("UNPROCESSABLE_ENTITY", {
               message: duplicateEmailMessage,
               code: "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL",
            });
         }
      }),
   },
});
