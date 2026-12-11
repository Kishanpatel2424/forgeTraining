# Implementation plans

Use one reviewable change per numbered step or table row. Each plan identifies its dependencies and tests. Run the existing app tests alongside the new tests. Record native checks separately on signed standalone builds.

| Plan | Main outcome | Depends on |
| --- | --- | --- |
| [01 · Calendar storage](01-calendar-storage.md) | Recurring schedule, dated overrides and compatible backups | Existing native app |
| [02 · Typed schedule](02-typed-schedule.md) | Parse, safeguard, edit, preview and approve | 01 |
| [03 · Sport planning](03-sport-planning.md) | Time-bounded suggestions, sport rules and replanning | 02 |
| [04 · CrossFit benchmarks](04-crossfit-benchmarks.md) | Versioned catalog, logged attempts and comparisons | Existing logger and storage. Assessment placement uses 03. |
| [05 · Lift programs](05-lift-programs.md) | Recurring lifts and technique-gated progression | Existing logger and 01. Placement uses 03. |
| [06 · Speech and release checks](06-speech-and-release.md) | On-device speech and standalone device verification | 02 for speech. All feature plans for release verification. |
| [08 · WOD intensity and training load](08-wod-intensity-and-training-load.md) | Planned vs. actual effort, same-scope load, and reviewed adjustments | Existing logger and benchmark comparisons. Heart rate is optional. |
| [09 · WOD and metcon records](09-wod-metcon-records/plan.md) | Separate effort and duration and clarify the workout overview | Phase 8 |
| [10 · Sport and CrossFit programs](10-training-programs/plan.md) | Research, sport profiles, program blocks, and approved replanning | Approved calendar and 09 for new WOD records |
| [11 · Local reminders](11-local-reminders/plan.md) | Timing, quiet hours, optional personality and permission handling | Existing timers and 09 for scoped completion copy |
| [12 · Offline sync core](12-offline-sync-core/plan.md) | Account-isolated outbox, retry, and conflict handling with a fake server | Existing SQLite and backups |
| [13 · Optional hosted accounts](13-hosted-accounts/plan.md) | Auth, record isolation and support for optional remote sync | 12 and an authorized test environment |
| [14 · Private-by-default leaderboards](14-leaderboards/plan.md) | Explicit submission, compatible score groups, cached ranking pages | 13 and benchmark comparison rules |
| [15 · Verification and release](15-verification-and-release/plan.md) | Native device evidence, rollback and release approvals | Start the device matrix early. Release depends on the promised feature set. |

Read the [research and implementation plan](../RESEARCH-AND-IMPLEMENTATION-PLAN.md) before changing programming rules.

For CrossFit block structure, WOD screens, scaling, and progression checks, see the [CrossFit block and WOD specification](../CROSSFIT-WOD-PROGRAMMING.md).
