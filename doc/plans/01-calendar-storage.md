# 01 · Calendar storage

1. **Add recurring schedules.** Extend the versioned migrations and validation in `src/store.mjs` to store an approved weekly template and time zone. Do not change the plan screen. Add a SQLite fixture that upgrades the current schema while preserving an existing workout and all four benchmark types. Reopen twice and assert that the schedule does not duplicate.
2. **Add dated overrides.** Store an override by local week-start date and template ID. Add a pure resolver that applies an override only to its selected week. Test an override, its preceding and following weeks, a year boundary, and a daylight-saving transition.
3. **Round-trip schedule records.** Extend the backup handling in `src/store.mjs` and the existing settings flow. Restore a previous-version backup and a new backup with overrides. An invalid record must roll back the entire restore. CSV continues to export workout records.

**Done when** the current version’s SQLite fixture migrates on the first open, overrides stay week-specific, and old and new backups restore successfully.
