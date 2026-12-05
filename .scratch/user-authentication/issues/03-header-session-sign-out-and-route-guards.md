# 03: Header session state, sign-out, and auth route guards

**What to build:** The application hydrates the current session on load so the header reflects whether the person is a Visitor or a signed-in User. A Visitor sees a `"Prihlásiť sa"` link to `/prihlasenie`. A signed-in User sees their display name (never their email address) and an `"Odhlásiť sa"` action; clicking it ends their server-side session, clears the cookie, and redirects them to `/` as a Visitor. If an already signed-in User navigates to `/prihlasenie` or `/registracia`, they are redirected to `/`.

**Blocked by:** 01: User registration end-to-end and better-auth setup, 02: User sign-in

**Status:** ready-for-agent

- [ ] App startup fetches the active session and keeps auth state synchronized across sign-in, registration, and sign-out
- [ ] Header displays `"Prihlásiť sa"` for a Visitor and the User's `name` (never `email`) plus `"Odhlásiť sa"` for a signed-in User
- [ ] Clicking `"Odhlásiť sa"` invalidates the session on the backend, updates the UI to Visitor state, and redirects to `/`
- [ ] Visiting `/prihlasenie` or `/registracia` while already signed in redirects to `/`
