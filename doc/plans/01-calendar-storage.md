# 01 · Calendar storage

The first storage slice is in [PR #3](https://github.com/Kishanpatel2424/forgeTraining/pull/3). Review its migration and run the checks below before building the typed calendar.

1. **Migrate the record store.** Keep the current SQLite file and add schedule and override record types in a versioned transaction. Verify upgrade from schema v2 with a completed workout and all four original benchmark types. Open the database twice and compare the saved rows.
2. **Resolve a week.** Scope one override to a template ID and local Monday date. A week without an override uses the recurring template. An explicitly empty override remains empty. Test New Year, daylight saving, different template IDs, and adjacent weeks.
3. **Test backup compatibility.** Restore v1 JSON and round-trip v2 JSON with schedules and overrides. Reject orphan overrides and preserve all original rows after an attempted invalid restore. Confirm the same workouts produce the same CSV.

**Done when** the storage tests pass, the migration preserves the existing database, and a reviewed storage commit is available to build on. Record native upgrade and airplane-mode verification as pending until tested on both platforms.
