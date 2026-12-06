# 05: Preserve Visitor draft across auth and resume Save

**What to build:** When a `Visitor` (signed out) fills out the calculator and clicks **"Uložiť scenár"**, they are directed to sign up or sign in while their 1-hour local draft (`ostaneznajmu.calculator.draft`) is preserved. Upon completing authentication and returning to the calculator as a `User`, their preserved inputs remain loaded and the Save dialog opens automatically so they can finish saving right away.

**Blocked by:** 01: Save a new Scenario under a new or existing Property

**Status:** ready-for-agent

- [ ] Clicking "Uložiť scenár" while signed out preserves the current calculator draft and routes the `Visitor` through sign-in / sign-up with a return intent to save
- [ ] After signing in or signing up, the `User` is returned to the calculator with their preserved draft inputs intact
- [ ] The Save dialog opens automatically on return and clears the pending save intent once opened/dismissed so refreshing does not re-trigger it
- [ ] Automated tests cover the Visitor save-intent redirect, draft preservation, and auto-opening the Save dialog after authentication
