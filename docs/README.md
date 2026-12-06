# Ostane z nájmu - product roadmap (docs)

Documentation for building **Ostane z nájmu**: a SPA for **Slovak private landlords** who **long-term rent** residential property (typical nájom bytu / domu, not short-term platforms).

## MVP scope

| In scope (MVP)                            | Out of scope (later)                      |
| ----------------------------------------- | ----------------------------------------- |
| Private individual landlords (FO)         | Živnostník / s.r.o. portfolio tooling     |
| Long-term leases (monthly rent)           | Airbnb / Booking / short-term             |
| Calculator + saved scenarios              | Full electronic filing to Finančná správa |
| Several named properties per user         | VAT-heavy workflows                       |
| Slovak UI first                           | Bank API integrations                     |

**Tech stack:** Express, React, TypeScript, PostgreSQL (SPA + REST API).

**Trust principle:** Display **tax rule version** and **disclaimers** on every calculation and export. Rules change annually - encode them in a versioned domain module with unit tests.

## Phases (read in order)

| Phase | Doc                                                                      | Goal                                   | Status      |
| ----- | ------------------------------------------------------------------------ | -------------------------------------- | ----------- |
| 0     | [phase-0-foundation.md](./phase-0-foundation.md)                         | Repo, API, DB, auth, shared validation | In progress |
| 1     | [phase-1-calculator-mvp.md](./phase-1-calculator-mvp.md)                 | **MVP launch:** net income calculator  | In progress |
| 2     | [phase-2-properties-ledger.md](./phase-2-properties-ledger.md)           | Track income & expenses                | Not started |
| 3     | [phase-3-tax-year-close.md](./phase-3-tax-year-close.md)                 | Annual report & accountant export      | Not started |
| 4     | [phase-4-retention-monetization.md](./phase-4-retention-monetization.md) | Reminders, tiers, accountant access    | Not started |
| 5     | [phase-5-nice-to-haves.md](./phase-5-nice-to-haves.md)                   | Optional growth features               | Not started |

## Cross-cutting references

- [CODING_STANDARDS.md](../CODING_STANDARDS.md) - file naming, early return, Express 5 errors, validation
- [domain-slovak-rental.md](./domain-slovak-rental.md) - assumptions, categories, legal disclaimers
- [data-model.md](./data-model.md) - entities shared by calculator and ledger

## Definition of “MVP shipped”

**Status:** not shipped. Phase 0 and Phase 1 are in progress. Registration exists; saving a scenario, PDF export, and a production deploy do not.

Phase 0 + Phase 1 complete:

- SK-localized long-term rent calculator (actual expenses)
- Optional account: save calculator scenarios under named properties
- PDF/print export with disclaimer + rule version
- Deployed API + web

Phase 2+ are post-MVP unless you explicitly extend MVP scope.
