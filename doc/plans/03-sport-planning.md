# 03 · Plan suggestions and sport rules

Use the [Phase 2 UI architecture and review checklist](../PHASE-2-UI-ARCHITECTURE.md) when implementing the calendar, sport setup, and replan screens.

Build on the approved calendar in [plan 02](02-typed-schedule.md). Follow the [research plan](../RESEARCH-AND-IMPLEMENTATION-PLAN.md) for evidence, limitations, and sport-specific defaults.

| Change | Scope | Acceptance test |
| --- | --- | --- |
| 1. Allocate sessions | Add a pure allocator that treats confirmed commitments as fixed, uses explicit available windows, and accounts for warm-up and rest. Return a reason for each session or empty slot. Reuse existing exercise choices. | A 20-minute window cannot receive 30 minutes of work. Unknown practice duration and day-before-competition fatigue defer optional hard work. Unsupported equipment and excluded movements stay out. |
| 2. Cricket | Add batting, bowling and fielding roles and an optional workload log for deliveries, practice or match, effort and recovery. Distinguish zero from unknown. | A pace bowler and batter get different suggestions. Practice and match deliveries aggregate once. The sample Saturday match week offers a low-fatigue Friday option. |
| 3. Soccer | Add position, match minutes and fixture spacing to soccer suggestions. | A goalkeeper and wide player see different options. Fixture congestion reduces optional hard work. Minutes played affect the next-day suggestion. |
| 4. American football | Add a separate position, practice and contact-exposure profile. Clarify ambiguous “football” before choosing a program. Offer supplemental non-contact work. | Linemen and receivers receive different suggestions. A high-contact practice reduces optional work where recovery is limited. |
| 5. Marathon | Collect recent volume, longest recent run, race date and goal. Allocate easy runs, a suitable long run and strength, with lower volume near a priority race. | Missing history asks for details. Miles and kilometers normalize consistently. A missed long run does not add catch-up mileage. |
| 6. CrossFit and combined goals | Place strength, skill and conditioning according to the confirmed priority and available time. Flag incompatible priorities for review. | A short window honors the primary goal. A competition or high fatigue can remove optional conditioning. |
| 7. Replan | Preview a diff for future open sessions after a moved competition or missed workout. Save an approved revision and retain previous revisions. | Cancel and stale approval preserve the current revision. Accepted edits preserve completed workout IDs, past sessions, and the recurring schedule. |

**Done when** every sport has a tested calendar and the user can review the reason for each suggestion and approve a replan without rewriting history.
