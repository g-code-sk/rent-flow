# Data model (sketch)

Calculator and ledger share one model so Phase 1 does not get thrown away in Phase 2.

## Entities

### User

- id, name, email
- locale (default `sk`)
- created_at, updated_at
- password hash lives on the linked credential account, not on the user row

Identity, sessions, and accounts are owned by [better-auth](./adr/0001-better-auth.md). Google/Facebook sign-in, email verification, and password reset are not part of this model yet.

### Property

A User can keep more than one Property. Phase 1 stores the name used to group saved Scenarios. Address and default lease hints stay Phase 2.

- id, user_id, name
- name is unique per user (`user_id`, `name`), for example “Bratislava – Ružinov”
- created_at, updated_at (`updated_at` moves forward when a Scenario is saved, so the most recently used Property is first)
- address optional later
- default lease hints later: monthly_rent, currency (EUR)

### TaxProfile

- property_id (or user-level if one property)
- tax_year
- method: `FLAT` | `ACTUAL`
- rule_version: string (e.g. `sk-rental-2025.1`)

### Scenario (Phase 1 - saved calculator state)

- id, property_id (required), name
- deleting a Property deletes its Scenarios
- snapshot JSON, validated on write, contains only:
  - `schemaVersion`
  - `formValues` (includes `rentMonthly` and expense inputs)
  - `formYearlyCounts`
  - `activeExpenseIds`
- snapshot does not store UI toggles or cached calculator outputs
- created_at, updated_at

### IncomeLine

- id, property_id
- date, amount, currency
- period_start, period_end optional
- type: `RENT` (extend later)
- note
- source: `CALCULATOR` | `LEDGER`

### ExpenseLine

- id, property_id
- date, amount, currency
- category_id (FK to TaxExpenseCategory)
- deductibility: `YES` | `NO` | `PARTIAL`
- note
- attachment_id optional (Phase 2)
- source: `CALCULATOR` | `LEDGER`

### TaxExpenseCategory

- id, code (stable), label_sk, label_en optional
- deductible_actual: boolean
- sort_order
- rule_version (categories can differ by year)

### Attachment (Phase 2)

- id, user_id, storage_key, filename, mime, uploaded_at

## Computation (no DB - services)

```text
computeCashflow(lines, assumptions) → monthly + annual cash net
computeTaxableIncome(taxProfile, lines, rules) → taxable base, estimated tax, net after tax
projectYearToDate(lines, asOfDate) → YTD + run-rate forecast
```

All `rules` loaded by `rule_version` + `tax_year`.

## API shape (REST, indicative)

- `POST /api/auth/sign-up/email` (better-auth). Sign-in, sign-out, and the current session use the same `/api/auth` handler. See [ADR 0001](./adr/0001-better-auth.md).
- `GET /api/properties` — signed-in User’s Properties, most recently used first, each with its Scenarios (name, created date, and input snapshot)
- `POST /api/scenarios` — save a Scenario under a new `propertyName` or an existing `propertyId`
- Later: update and delete for a saved Scenario
- `POST /api/calculate` (stateless OK for anonymous; optional save if authed)
- Phase 2: `GET/POST /api/properties/:id/income`, `.../expenses`
- Phase 3: `GET /api/properties/:id/reports/:year`
