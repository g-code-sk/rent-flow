# Phase 0 - Foundation

**Status:** In progress  
**Depends on:** -  
**Blocks:** All other phases

## Goal

A boring, maintainable full-stack baseline so feature work in Phase 1 is mostly product logic, not plumbing.

## Outcomes

- [x] Repository layout: API at repo root (`src/`), frontend in `frontend/`
- [ ] Shared code in `packages/shared` (not used)
- [x] TypeScript in the API (`strict`) and the frontend
- [ ] TypeScript `strict` in the frontend, and a shared package
- [x] PostgreSQL running locally (no Docker; see root README)
- [ ] Docker Compose
- [x] Migrations tool chosen and first migration (waitlist and feedback)
- [x] Users table
- [x] Express app: health check, error handler, consistent error shape
- [ ] Request logging
- [x] React SPA: Vite, router, layout shell, Slovak UI
- [x] Zod schemas on the API (engagement)
- [x] Shared Zod schemas for auth
- [ ] CI: install, lint, typecheck, test (empty or smoke)
- [x] Env documented (`.env.example`)

## Suggested structure

```text
Ostane z nájmu/   Express + TS (backend root)
  src/
  frontend/         React + Vite + TS (later)
  packages/
    shared/         Zod schemas, types, tax rules (optional)
  docs/
  docker-compose.yml
```

## Auth (MVP choice)

Decided: [better-auth](./adr/0001-better-auth.md) with the Prisma adapter, email and password, and an `HttpOnly` session cookie. Not a hand-rolled session table and not JWT.

Open registration is not gated by the waitlist. `locale` defaults to `sk`.

Deferred (see [Phase 5](./phase-5-nice-to-haves.md)):

- Google and Facebook OAuth
- Email verification
- Password reset

Still to build on top of this choice:

- Login / logout pages and header session state
- `GET /api/auth/get-session` for SPA bootstrap (better-auth), not a separate `GET /api/me`

## Database

- PostgreSQL 16+
- ORM/query layer: Prisma or Drizzle (either is fine coming from Eloquent)
- Never put tax rules only in UI - seed or migrate `TaxExpenseCategory` when Phase 1 starts

## Web app conventions

- React Router for routes
- TanStack Query for server state
- Form library: React Hook Form + Zod resolver (matches Laravel Form Request mental model)
- Feature folders: `features/auth`, later `features/calculator`

## API conventions

- JSON REST under `/api`
- Validation middleware using shared Zod schemas
- Consistent error shape: `{ error: { code, message, details? } }`
- CORS configured for dev; same-site cookie in prod if using cookies

## Laravel → Node/React cheat sheet

| Laravel          | Ostane z nájmu                  |
| ---------------- | ------------------------------- |
| `routes/web.php` | React Router                    |
| `routes/api.php` | Express `routes/`               |
| Form Request     | Zod + middleware                |
| Service class    | `services/` plain TS modules    |
| Eloquent         | Prisma/Drizzle                  |
| `.env`           | `apps/api/.env` + Vite `VITE_*` |

## Tasks checklist

1. Init monorepo (pnpm workspaces or npm workspaces)
2. Docker Compose: postgres + optional adminer
3. API: health, auth skeleton, user migration
4. Web: login/register pages (minimal styling)
5. Shared package wired into both apps
6. README root: how to run dev stack

## Exit criteria

Developer can run `docker compose up`, migrate DB, start api + web, register a user, see authenticated shell page.

## Not in Phase 0

- Tax engine implementation
- Calculator UI
- Payments / billing
- Production deploy (document target host in Phase 1 if needed)
