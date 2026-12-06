# Coding standards

Conventions for the NestJS API and React app. Read during code review; follow when implementing. Product and roadmap docs live under `docs/`.

## File names

Tabs only show the basename. Suffix the **role** of the file so feature files are unambiguous:

| Role                    | Pattern          | Example                   |
| ----------------------- | ---------------- | ------------------------- |
| NestJS module           | `*.module.ts`    | `properties.module.ts`    |
| HTTP controller         | `*.controller.ts`| `properties.controller.ts`|
| Business logic / Prisma | `*.service.ts`   | `scenarios.service.ts`    |
| Request / response DTO  | `*.dto.ts`       | `save-scenario.dto.ts`    |
| Guard / Filter          | `*.guard.ts` / `*.filter.ts` | `auth.guard.ts`, `http-exception.filter.ts` |
| Unit / e2e tests        | `*.spec.ts` / `*.e2e-spec.ts` | `properties.controller.spec.ts` |
| React component         | `Component.tsx`  | `SaveScenarioButton.tsx`  |

One exported React component per file. Name the file after that component (`SaveScenarioButton.tsx` exports `SaveScenarioButton`).

## Function names

Pure helpers and use-cases that **derive, look up, build, or transform** data should start with a verb prefix, not a bare noun phrase:

| Prefix        | Use for |
| ------------- | ------- |
| `get`         | Lookups and simple derivation (`getAuthErrorMessage`, `getRegisterErrorCode`, `getFieldErrorMessage`) |
| `calculate`   | Numeric or aggregated results (`calculateSummary`, `calculateMonthlyAmount`) |
| `create` / `build` | Constructing objects or initial state (`createEmptyCalculatorForm`) |
| `parse` / `format` | String or value conversion (`parseAmount`, `formatEur`) |
| `load` / `save` / `clear` | Persistence of drafts or local state |

Keep existing exceptions: React hooks `use*`, event handlers `on*` / `handle*`, and NestJS decorators (`CurrentUser`).

## Closed string sets

Do not repeat a mode, status, or other closed set as a bare string. Define one `as const` object and derive the type from it. Compare and assign through the object.

```ts
const PROPERTY_MODE = {
   existing: 'existing',
   new: 'new',
} as const

type PropertyMode = (typeof PROPERTY_MODE)[keyof typeof PROPERTY_MODE]
```

## Control flow (early return)

Prefer **early return** over nested `if` / `else` when branches do different work (validation failures, auth errors, not-found, empty state).

- Run **guards first** and `return` or throw an `AppException`.
- After guards, keep a **short happy path** at the bottom.
- Do not stack `if (ok) { if (ok) { ... } }` when each failure can handle its own branch.

## HTTP responses & errors (NestJS)

- **Success responses**: Controllers return typed `*ResponseDto` objects directly (`200` / `201`), or `void` with `@HttpCode(HttpStatus.NO_CONTENT)` (`204`) for void actions/deletes.
- **Validation**: Request DTOs use `class-validator` + `class-transformer` via the global `ValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`).
- **Errors**: Throw `AppException(statusCode, code, message, details?)` for expected domain errors (e.g. `401`, `404`, `409`). The global `HttpExceptionFilter` normalizes all errors to `ErrorResponseDto` (`{ statusCode, code, message, details? }`) and logs unexpected 500s without leaking Prisma codes or stack traces.
- **Swagger**: OpenAPI docs are generated automatically by the `@nestjs/swagger` CLI plugin (`nest-cli.json`) and served at `/api/docs` — keep controllers and DTOs free of documentation-only `@Api*` decorators.

## NestJS vs Laravel

| Laravel                     | Here                                                          |
| --------------------------- | ------------------------------------------------------------- |
| `artisan make:...`          | `npx nest g module/controller/service`                        |
| Form Request                | DTO class (`class-validator` + `class-transformer`) + `ValidationPipe` |
| Middleware / Auth           | `AuthGuard` + `@CurrentUser()` (`AuthModule` + Better Auth)   |
| `Model::firstOrCreate`      | Prisma `upsert` with `update: {}`                             |
| `Handler` + `APP_DEBUG`     | `HttpExceptionFilter` + `AppException` (`ErrorResponseDto`)   |
| `JsonResource`              | Typed `*ResponseDto` classes                                  |
