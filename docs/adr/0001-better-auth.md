# better-auth for accounts and sessions

Phase 0 needed register, login, and logout for a React SPA on an API that already uses Prisma and Postgres. The alternatives were a hand-rolled session cookie with a server-side store, or a JWT access token plus an HttpOnly refresh cookie. We use better-auth with its Prisma PostgreSQL adapter and email-and-password sign-up. Sessions are HttpOnly cookies, not tokens the SPA stores. Password hashing, the user, session, and account tables, and the `/api/auth` handler come from the library so we do not keep a second auth stack next to Prisma.

Google and Facebook OAuth, email verification, and password reset stay off until [Phase 5](../phase-5-nice-to-haves.md). Registration is open and is not gated by the waitlist. New users get `locale` `sk`.

`/api/auth/*` speaks better-auth's protocol (mounted via NestJS `AuthModule`). The rest of the API uses direct JSON payloads and `ErrorResponseDto` as decided in [0002-nestjs-backend.md](./0002-nestjs-backend.md).
