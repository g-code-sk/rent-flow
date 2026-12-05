# 01: User registration end-to-end and better-auth setup

**What to build:** A Visitor can open the registration page (`/registracia`), enter a display name (with a Slovak hint that it does not have to be their full name and can be a nickname), email, and password (minimum 8 characters including at least 1 special character), and submit the form. On success, a new User is persisted in Postgres with `locale` defaulting to `"sk"`, an `HttpOnly` session cookie is set, and the newly signed-in User is redirected to `/`. Validation and duplicate-email errors are shown in Slovak on the field they belong to (name, email, or password). Errors that are not tied to one field stay on the form. Also record the architectural decision to use `better-auth` and update the product roadmap with deferred auth features (Google/Facebook OAuth, email verification, password reset).

**Blocked by:** None (can start immediately)

**Status:** done

- [x] `better-auth` is configured with the Prisma PostgreSQL adapter, `HttpOnly` cookie sessions, and CORS credentials support for the frontend origin
- [x] `User` records default `locale` to `"sk"` and open self-registration is enabled (not gated by the waitlist)
- [x] Passwords shorter than 8 characters or missing a special character are rejected with Slovak validation messages on both frontend and backend
- [x] `/registracia` renders a Slovak registration form with name (including the nickname hint), email, and password fields, and redirects to `/` upon successful registration
- [x] Duplicate email and field validation errors display in Slovak on the matching input. Errors that are not tied to one field stay on the form. The code, Slovak message, and field live in one catalog in `src/schemas/authSchemas.ts`; the page looks the field up instead of matching code strings.
- [x] An ADR documents choosing `better-auth` and the roadmap docs list Google/Facebook OAuth, email verification, and password reset as deferred future work
