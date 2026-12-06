# 01: Save a new Scenario under a new or existing Property

**What to build:** A signed-in `User` can save their current calculator inputs as a named `Scenario` attached to a `Property` — either picking an existing `Property` (defaulting to their most recently used one) or creating a new `Property` inline in the Save dialog. The `Property` name input includes a placeholder (`"napr. Bratislava – Ružinov"`) and a 1-line hint (*"Mesto, mestská časť alebo vlastný názov bytu"*), and the `Scenario` name is pre-filled with `"Základný scenár"` plus a short hint. Saving persists both `Property` (`id`, `userId`, `name`, unique `(userId, name)`) and `Scenario` (`id`, `propertyId`, `name`, `snapshot` JSON containing `schemaVersion`, `formValues`, `formYearlyCounts`, and `activeExpenseIds` — no UI toggles or cached outputs) via authenticated endpoints, and project docs are updated to reflect `Property.name` and multi-property support.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] `Property` and `Scenario` models exist with `Scenario.propertyId` required, `onDelete: Cascade` from `Property` to `Scenario` (and `User` to `Property`), and unique `(userId, name)` on `Property`
- [x] Authenticated API endpoints allow listing a `User`'s properties and creating a `Scenario` under a new or existing `Property`, rejecting unauthenticated requests and cross-user access
- [x] Duplicate `Property` names for the same `User` are rejected with a clear validation error
- [x] `Scenario.snapshot` stores only `schemaVersion` and calculator input fields (`formValues`, `formYearlyCounts`, `activeExpenseIds`), validated on write
- [x] Signed-in `User` can open the Save dialog from the calculator, pick or create a `Property`, edit the pre-filled `Scenario` name, and save successfully with feedback
- [x] Domain/product docs reflect `Property.name` and multi-property support
- [x] Automated tests cover validation, ownership/auth checks, and saving to new and existing properties
