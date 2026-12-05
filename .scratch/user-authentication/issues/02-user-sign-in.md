# 02: User sign-in

**What to build:** A Visitor with an existing User identity can open the sign-in page (`/prihlasenie`), enter their email and password, and sign in. On success, an `HttpOnly` session cookie is set and the signed-in User is redirected to `/`. Invalid credentials or validation errors are shown in Slovak, and the page links to `/registracia` for Visitors who do not yet have a User identity.

**Blocked by:** 01: User registration end-to-end and better-auth setup

**Status:** ready-for-agent

- [ ] `/prihlasenie` renders a Slovak sign-in form with email and password fields and a link to `/registracia`
- [ ] Submitting valid credentials sets the `HttpOnly` session cookie and redirects the User to `/`
- [ ] Submitting invalid credentials or malformed input displays a Slovak error message without leaking whether the email exists
