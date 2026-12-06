# 04: Rename and delete Scenarios and Properties

**What to build:** From the "Moje scenáre" panel on the Calculator page, a signed-in `User` can rename or delete any `Scenario`, and rename or delete any `Property`. Deleting a `Property` that still has `Scenarios` shows an explicit confirmation warning with the count of `Scenarios` that will be removed (e.g., *"Odstrániť nehnuteľnosť aj s X scenármi?"*) before cascade-deleting them. If the currently loaded `Scenario` is deleted, the calculator clears its active-scenario link while keeping the current form values intact.

**Blocked by:** 02: Browse and load saved Scenarios grouped by Property

**Status:** ready-for-agent

- [ ] Authenticated API supports renaming and deleting a `Scenario`, and renaming and cascade-deleting a `Property`, scoped strictly to the owning `User`
- [ ] Renaming a `Property` enforces unique `(userId, name)` and surfaces a clear error on conflict
- [ ] "Moje scenáre" panel provides rename and delete actions for both `Scenarios` and `Properties`
- [ ] Deleting a `Property` with 1 or more `Scenarios` requires explicit confirmation showing how many `Scenarios` will be deleted
- [ ] Deleting the currently loaded `Scenario` (directly or via its `Property`) detaches the active scenario state without wiping the user's current calculator inputs
- [ ] Automated tests cover rename conflicts, cascade delete, ownership checks, and active-scenario cleanup
