# NestJS backend with standard REST DTOs

## Context

The initial backend was built with Express 5, hand-rolled middleware (rate limiting, validation, error handling, response envelopes), and `node:test`. As the domain grows across phases, we want a structured, batteries-included framework (closer to Laravel's developer experience) that follows industry-standard NestJS patterns.

## Decision

We migrated `src/` and `test/` in-place from Express 5 to **NestJS** (`@nestjs/platform-express`, `@nestjs/cli`, CommonJS):

- **Feature modules**: `PrismaModule` (global), `AuthModule` (wrapping Better Auth behind `AuthGuard` and `@CurrentUser()`), `PropertiesModule` (`PropertiesController`, `ScenariosController`), `EngagementModule`, and `HealthModule`.
- **Batteries included**: `@nestjs/config` (validated with `class-validator`), `@nestjs/throttler` (replacing custom rate limiting), and `@nestjs/swagger` (OpenAPI UI at `/api/docs`).
- **Validation & API contract**: Switched backend DTOs from Zod to `class-validator` + `class-transformer` with a global `ValidationPipe`. Endpoints return direct typed `*ResponseDto` JSON payloads (`200`/`201`) or `204 No Content` for void actions, and a global `HttpExceptionFilter` normalizes errors to `{ statusCode, code, message, details? }`.
- **Testing**: Replaced `node:test` with Jest (`@swc/jest`), `@nestjs/testing`, and `supertest`.

## Alternatives considered

1. **Keep Express 5** and add more structure manually — rejected because it keeps boilerplate plumbing (DI, throttling, OpenAPI, validation pipes) manual.
2. **Keep Zod and `{ ok, data }` envelope in NestJS** — rejected in favor of standard NestJS conventions (`class-validator` DTOs, direct JSON payloads, Swagger integration), updating `frontend/src/lib/api.ts` and moving client-side Zod schemas to `frontend/src/schemas/`.
3. **Replace Better Auth with `@nestjs/passport` + `@nestjs/jwt`** — rejected because Better Auth already handles password hashing, cookie sessions, and future Phase 5 OAuth/reset without reimplementing auth.

## Consequences

- `frontend/src/lib/api.ts` was updated to consume direct JSON payloads, `204 No Content`, and `{ statusCode, code, message, details? }` errors.
- Client-side form Zod schemas now live in `frontend/src/schemas/` so the backend has no Zod dependency.
- All new backend features follow NestJS module/controller/service/DTO conventions documented in [CODING_STANDARDS.md](../../CODING_STANDARDS.md).
