# Coding standards

Conventions for the Express API and React app. Read during code review; follow when implementing. Product and roadmap docs live under `docs/`.

## File names

Tabs only show the basename. Suffix the **role** of the file so `engagement.ts` in two folders is not ambiguous:

| Role                    | Pattern       | Example                |
| ----------------------- | ------------- | ---------------------- |
| HTTP routes             | `*Routes.ts`  | `engagementRoutes.ts`  |
| Zod bodies              | `*Schemas.ts` | `engagementSchemas.ts` |
| Persistence / use-cases | `*Service.ts` | `waitlistService.ts`   |
| React component         | `Component.tsx` | `SaveScenarioButton.tsx` |

Keep names like `rateLimit.ts`, `validate.ts`, `honeypot.ts` when the name already is the role. Shared JSON envelope helpers live in `apiResponse.ts`.

One exported React component per file. Name the file after that component (`SaveScenarioButton.tsx` exports `SaveScenarioButton`). A second component, such as a dialog the button opens, gets its own file.

## Function names

Pure helpers and use-cases that **derive, look up, build, or transform** data should start with a verb prefix, not a bare noun phrase:

| Prefix        | Use for |
| ------------- | ------- |
| `get`         | Lookups and simple derivation (`getAuthErrorMessage`, `getRegisterErrorCode`, `getFieldErrorMessage`) |
| `calculate`   | Numeric or aggregated results (`calculateSummary`, `calculateMonthlyAmount`) |
| `create` / `build` | Constructing objects or initial state (`createApp`, `createEmptyCalculatorForm`) |
| `parse` / `format` | String or value conversion (`parseAmount`, `formatEur`) |
| `load` / `save` / `clear` | Persistence of drafts or local state |

Avoid names like `messageForAuthError` or `registerErrorCode` (noun-first, no verb): prefer `getAuthErrorMessage`, `getRegisterErrorCode`.

Keep existing exceptions: React hooks `use*`, event handlers `on*` / `handle*`, middleware and factories named for their role (`validate`, `rateLimit`, `sendOk`).

## Closed string sets

Do not repeat a mode, status, or other closed set as a bare string. Define one `as const` object and derive the type from it. Compare and assign through the object.

```ts
const PROPERTY_MODE = {
   existing: 'existing',
   new: 'new',
} as const

type PropertyMode = (typeof PROPERTY_MODE)[keyof typeof PROPERTY_MODE]

const [mode, setMode] = useState<PropertyMode>(PROPERTY_MODE.new)
```

A string that appears once (a label, a route path, a placeholder) can stay inline. When the same value is a branch in more than one place, name it.

## Control flow (early return)

Prefer **early return** over nested `if` / `else` when branches do different work (validation failures, auth errors, not-found, empty state).

- Run **guards first** and `return` (or `return next(...)` only where Express middleware needs it).
- After guards, keep a **short happy path** at the bottom, or exit right after success when the rest of the function is error handling (e.g. `if (!result.error) { navigate('/'); return }` then map field errors).
- Do not stack `if (ok) { if (ok) { ... } }` when each failure can return on its own.

```ts
// prefer
if (!parsed.success) return

if (!result.error) {
   navigate('/', { replace: true })
   return
}

const message = getAuthErrorMessage(code, result.error.message)
if (code === 'INVALID_EMAIL') {
   form.setServerErrors({ email: message })
   return
}
setError(message)
```

Early return is for **expected branches** inside a function. It does not replace the global Express error middleware for unexpected throws (see API errors below).

## JSON envelope

Every JSON response is `ApiResponse<T>` from `src/http/apiResponse.ts`. HTTP status stays on the response; the body does not repeat it.

```ts
{ ok: true, data: T }           // sendOk(res, data, status?)
{ ok: false, error: { code, message, details? } }  // sendError(...)
```

Waitlist/feedback/honeypot: `201` and `data: null`. Health: `200` and `data: { status: "ok" }`. `OPTIONS` stays `204` with no body.

## API errors (Express 5)

This is not Laravel. Express does not map Prisma/SQL exceptions to HTTP status codes. Mapping lives in code we write.

**Routes:** do not wrap `await` in `try/catch` only to call `next(error)`. Express 5 forwards a rejected async handler to the 4-arg error middleware in `src/app.ts`.

```ts
// yes
await createFeedback({ body, email })
sendOk(res, null, 201)

// no - same as Express 5 already does
try {
   await createFeedback({ body, email })
   sendOk(res, null, 201)
} catch (error) {
   next(error)
}
```

**Services:** catch only when a thrown error is a **domain outcome**, not a 500. Prefer not throwing for expected cases: waitlist uses `upsert` (Laravel `firstOrCreate`) so a duplicate email is not an exception.

**Global handler** (`src/app.ts`): log the real error, respond with `sendError(..., "internal_error", ...)`. Do not send Prisma codes, SQL, or stacks in production responses.

**Validation:** Zod via `validate()` middleware (400 + field `details`). Not the global handler.

If a Prisma code should become 404/409 for clients, map it in the global handler (or a small helper it calls), not in every route.

## HTTP vs Laravel

| Laravel                     | Here                                                   |
| --------------------------- | ------------------------------------------------------ |
| Form Request                | `src/http/validate.ts` + schema                        |
| `Model::firstOrCreate`      | Prisma `upsert` with `update: {}`                      |
| `Handler` + `APP_DEBUG`     | `app.ts` error middleware; public body always stripped |
| `JsonResource` / `{ data }` | `sendOk` / `sendError` (`ApiResponse<T>`)              |