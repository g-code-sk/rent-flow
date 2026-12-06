# 02: Browse and load saved Scenarios grouped by Property

**What to build:** A signed-in `User` can open a compact "Moje scenáre" panel or drawer directly on the Calculator page, see all of their `Properties` with each `Property`'s saved `Scenarios` listed underneath (showing only scenario name and date — no summary numbers or comparison view), and click any `Scenario` to load its saved inputs back into the calculator, immediately recomputing cashflow and tax outputs.

**Blocked by:** 01: Save a new Scenario under a new or existing Property

**Status:** ready-for-agent

- [ ] Authenticated API returns the signed-in `User`'s `Properties` with their `Scenarios` (and individual `Scenario` snapshot data), scoped strictly to the `User`
- [ ] Calculator page provides a "Moje scenáre" panel/drawer displaying `Properties` and their `Scenarios` with names and dates (no cached summary figures or comparison table)
- [ ] Clicking a saved `Scenario` loads its `formValues`, `formYearlyCounts`, and `activeExpenseIds` into the calculator and recomputes all outputs
- [ ] Loading a `Scenario` marks it as the active loaded scenario in the calculator UI
- [ ] Empty state is handled cleanly when a `User` has no saved `Properties` or `Scenarios` yet
- [ ] Automated tests verify listing, ownership isolation, and loading a saved snapshot back into calculator state
