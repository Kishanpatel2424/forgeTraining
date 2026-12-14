# 18 · Review and save dated workouts

Open More → AI planner. Check pasted JSON, inspect every section and choose available substitutions. Edit other targets in the JSON and check again. Cancel to keep editing or confirm the dates to save. Open the same screen on a scheduled day to start the workout. Removing the plan leaves workout history intact.

Approval rechecks the current profile, schedule, overrides and logged dates inside an exclusive transaction. A collision rolls back the entire import. Dated plans coexist with weekly templates. Schema 8 adds the dated-plan record kind. Backup format 9 is emitted only when dated plans exist. Export a pre-upgrade backup before testing. Previous builds cannot open the new schema. For rollback use a compatible forward build or restore the pre-upgrade backup on an isolated install.

Verify cancellation, conflicting dates, profile changes, interrupted writes, reopen, restore and starting today's workout offline. Test Android and iOS clipboard round trips with a synthetic prompt. No API service is required.
