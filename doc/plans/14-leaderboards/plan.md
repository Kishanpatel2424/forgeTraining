# 14 · Private-by-default leaderboards

**Outcome.** Users opt in and submit individual eligible results. Private workouts are never published by ordinary sync.

1. **Separate the public score projection.** Require a display name, an explicit opt-in and a deliberate submission per result. Publish date, display name, score, conditions and a self-reported label. Support edit, removal and leaving the board. Test refusal, idempotence and unauthorized updates.
2. **Define compatible ranking groups.** Partition by benchmark definition/version, format, variation, load, assistance, distance, cap and outcome as applicable. Use appropriate time or repetitions scoring and a stable tie-break. Test prescribed vs. scaled, mismatched conditions, capped vs. completed and equivalent units.
3. **Paginate and cache locally.** Add indexed queries, stable cursors and all-time/period filters. Display last-updated time for offline results. Invalidate affected pages after submission or removal. Test ties across page boundaries, stale caches, quota denial and refresh after reconnect.
4. **Check release behavior.** Validate display names, rate limits and ownership using two test users. Confirm deleting an account or leaving a board clears its published results. Measure usage before adding shared caching.

**Done when** only opted-in benchmark projections appear, incompatible results stay separate, and offline ranking never blocks the log.
