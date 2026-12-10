# 06 · On-device speech and release checks

Use the review and safeguards in [plan 02](02-typed-schedule.md). Consult the native API sources in the [research plan](../RESEARCH-AND-IMPLEMENTATION-PLAN.md).

1. **Add platform adapters.** Check permissions, locale, recognizer support and installed offline models. Use Android’s dedicated on-device recognizer only when available. On iOS require on-device recognition when the recognizer supports it. Keep typing available at all times. Test unavailable support, denied permission, interruption, and failure without a network fallback.
2. **Connect transcripts to the review flow.** Put final transcripts in the editable input and run the same parser and safeguards. Keep partial transcripts and raw audio out of persistent storage. Test a mixed request, a misheard negation, cancellation, reopening, and no SQLite writes until explicit approval.
3. **Verify standalone devices.** Run the matrix below on physical Android and iOS devices with signed standalone builds. Record device, OS, locale, build, results and outstanding failures.

| Check | Expected result |
| --- | --- |
| Airplane mode and supported voice | A final transcript reaches review. Unsupported configurations show typing. The transcript does not approve a schedule. |
| Restart and upgrade | The approved calendar, original benchmarks, workout logs and lift history persist across relaunch, device restart and an in-place upgrade. |
| Backup and export | Restore a backup from the prior version and round-trip a current backup. CSV remains readable and raw speech drafts are absent. |
| End-to-end planning | Review a typed schedule and a dated override, then record a scaled benchmark and a linked lift. Changing a match preserves completed workouts. |

**Done when** platform outcomes are recorded, supported speech and typing share the same approval flow, and all offline persistence checks pass on both platforms. Label any unverified case.
