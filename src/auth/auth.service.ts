import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { fromNodeHeaders } from 'better-auth/node';
import type { IncomingHttpHeaders } from 'node:http';
import { EnvironmentVariables } from '../config/env.validation';
import { PrismaService } from '../prisma/prisma.service';
import { AUTH_MESSAGES, AuthenticatedUser } from './auth.constants';
import { validateRegisterPayload, validateSignInPayload } from './auth-validation';

const LOCAL_DEV_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

function createBetterAuthInstance(
  prisma: PrismaService,
  configService: ConfigService<EnvironmentVariables, true>,
) {
  const secret = configService.get('BETTER_AUTH_SECRET', { infer: true });
  const baseURL = configService.get('BETTER_AUTH_URL', { infer: true });
  const corsOrigin = configService.get('CORS_ORIGIN', { infer: true });
  const nodeEnv = configService.get('NODE_ENV', { infer: true });
  const frontendOrigin = corsOrigin && corsOrigin !== '*' ? corsOrigin : 'http://localhost:5173';
  const isProd = nodeEnv === 'production';

  return betterAuth({
    appName: 'Ostane z nájmu',
    baseURL,
    secret,
    trustedOrigins: (request) => {
      const origins = [frontendOrigin, baseURL];
      const origin = request?.headers.get('origin');

      if (!isProd && origin && LOCAL_DEV_ORIGIN.test(origin)) {
        origins.push(origin);
      }

      return origins;
    },
    database: prismaAdapter(prisma, {
      provider: 'postgresql',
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
          type: 'string',
          required: false,
          defaultValue: 'sk',
          input: false,
        },
      },
    },
    advanced: {
      useSecureCookies: isProd,
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: 'lax',
        secure: isProd,
        path: '/',
      },
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== '/sign-in/email' && ctx.path !== '/sign-up/email') {
          return;
        }

        if (ctx.path === '/sign-in/email') {
          const result = validateSignInPayload(ctx.body as { email?: unknown; password?: unknown } | undefined);
          if (!result.ok) {
            throw APIError.from('BAD_REQUEST', {
              message: result.message,
              code: result.code,
            });
          }
          return;
        }

        const result = validateRegisterPayload(
          ctx.body as { name?: unknown; email?: unknown; password?: unknown } | undefined,
        );
        if (!result.ok) {
          throw APIError.from('BAD_REQUEST', {
            message: result.message,
            code: result.code,
          });
        }

        const existing = await prisma.user.findUnique({
          where: { email: result.data.email },
        });
        if (existing) {
          throw APIError.from('UNPROCESSABLE_ENTITY', {
            message: AUTH_MESSAGES.duplicateEmail,
            code: 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL',
          });
        }
      }),
    },
  });
}

@Injectable()
export class AuthService {
  readonly auth: ReturnType<typeof createBetterAuthInstance>;

  constructor(
    prisma: PrismaService,
    configService: ConfigService<EnvironmentVariables, true>,
  ) {
    this.auth = createBetterAuthInstance(prisma, configService);
  }

  async getSessionUser(headers: IncomingHttpHeaders): Promise<AuthenticatedUser | null> {
    const session = await this.auth.api.getSession({
      headers: fromNodeHeaders(headers),
    });

    if (!session?.user) {
      return null;
    }

    return {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
    };
  }
}
