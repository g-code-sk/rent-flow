# 03: Update loaded Scenario and Save as new

**What to build:** When a signed-in `User` has loaded an existing `Scenario` into the calculator and modifies inputs, clicking **"Uložiť"** updates that loaded `Scenario`'s snapshot in place, while **"Uložiť ako nový scenár"** opens the Save dialog to create a separate `Scenario` under the same or a different `Property` (switching the active loaded scenario to the newly created one).

**Blocked by:** 02: Browse and load saved Scenarios grouped by Property

**Status:** ready-for-agent

- [ ] Authenticated API supports updating an existing `Scenario`'s `snapshot` (and `name`), verifying `User` ownership via the parent `Property`
- [ ] When a `Scenario` is loaded, the calculator clearly offers **"Uložiť"** (updates the loaded `Scenario` in place) and **"Uložiť ako nový scenár"** (opens the Save dialog to create a new `Scenario` on the same or a different `Property`)
- [ ] Saving as new switches the calculator's active loaded scenario to the newly created `Scenario`
- [ ] Unsaved changes state is cleared after either save action succeeds
- [ ] Automated tests cover updating an existing `Scenario`, cross-user update rejection, and saving as a new `Scenario` on a different `Property`
