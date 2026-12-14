# Forge Training — Dynamic UI redesign plan

Status: proposed; documentation only. Reference: approved three-screen concept with illustrated athletes, dark navy surfaces, orange accents, split-flap reps and completion charts. Original reference uses light surfaces; support both themes. Mockup values are illustrative, never production defaults.

## Goals and boundaries
Preserve offline-first Android/iOS behavior, workout engine, history, benchmarks, JSON backup and CSV export. No personal photos, new paid services, required wearable integrations or automatic rep detection. Use original exercise illustrations with verified form. Do not replace existing data models solely for visual changes. Audit current screens, routes, state, dependencies and existing plans before implementation.

## Milestones
| ID | Scope | Dependencies | Acceptance criteria |
|---|---|---|---|
| M1 | Tokens, typography, dark/light palettes, surfaces, buttons, cards, navigation | Audit | Shared semantic tokens; contrast WCAG AA; 44pt iOS/48dp Android targets; no clipped large text |
| M2 | Reusable split-flap numeric component | M1 | Reps, rounds, timer, records; digit-level transitions 180–250ms; supports 0, 9→10, 99→100, countdown, rapid changes; static reduced-motion mode; accessible single numeric label |
| M3 | Home dashboard | M1–2 | Today's plan, start/resume, weekly progress, training split, real logged metrics; empty and offline states; optional steps/HR hidden or marked unavailable |
| M4 | Active workout | M1–2 | Exercise illustration, large rep counter, +/- and direct entry, load/unit, set progress, rest, pause/resume, next/finish; support strength, timed, AMRAP, EMOM, for-time, rounds and distance where existing engine supports them; no lost or duplicate logs |
| M5 | Completion | M4 | Actual duration, sets/reps/volume where applicable, verified PRs, optional HR chart, separate planned intensity and actual 0–10 effort; edit/save once; restrained celebration |
| M6 | Illustration system | M1 | Local optimized assets, consistent illustrated athletes, exercise-specific verified form, fallback icon/text; no personal photos; optional looping motion with pause |
| M7 | Library and planner | M1, M3 | Search/filter, weekly schedule, workout preview, equipment and movement details; preserve editing and scheduling behavior |
| M8 | Progress analytics | M1, M5 | Real history, trends, same-load comparisons, benchmarks, records, date filters; distinguish missing data from zero; accessible chart summaries |
| M9 | Profile/settings/navigation | M1, M3, M7–8 | Theme, motion, units, backup/export, existing routes; predictable back behavior and session recovery |
| M10 | QA and rollout | All | Existing tests pass; Android/iOS smoke tests, offline/relaunch, timer accuracy, accessibility and visual regression; staged release and rollback |

## Interaction specification
Flip cards use a fixed-width tabular digit layout, horizontal hinge, clipped upper/lower faces and subtle shadow. Animate only changed digits; coalesce rapid updates and settle to latest state. Never derive workout state from animation. No animation on initial hydration. Keep sign, decimal and unit labels separate. Timer uses elapsed timestamps and accumulated paused duration rather than counting animation frames; reconcile on foreground/resume and persist session checkpoints using existing storage. Manual reps are the source of truth. Haptics optional, not required. No sound by default. Avoid flashing and excessive glow. Rest completion must not silently log a set. Destructive actions require confirmation; undo accidental rep edits where feasible.

## Screen hierarchy
Home: greeting/illustrated avatar, goal ring, daily metrics, next workout, weekly adherence, bottom navigation. Active: movement and set context, illustration, flip counter, target arc, load/set/rest tiles, persistent primary action. Completion: success state, real metrics, optional performance chart, actual effort prompt, summary, save/done. Planner and progress reuse tokens and cards; settings remain practical and accessible.

## Data and reliability
Use existing selectors/adapters and domain actions; keep visual state ephemeral. Do not invent calorie, step or HR measurements. If supported, label measured versus estimated values and permissions. Validate rep/load inputs, preserve unit conversions, handle missing values and session interruption. Any necessary schema change requires migration, backup compatibility and separate review.

## Delivery sequence
PR A: audit, tokens, components and flip-card tests (M1–2). PR B: dashboard and active session (M3–4). PR C: completion and illustrations (M5–6). PR D: library, analytics and settings (M7–9). PR E: release hardening (M10). Keep each independently reviewable; retain existing routes behind a temporary feature flag if architecture permits. No merge until checks pass. Proposed estimate 4–6 weeks for one developer, subject to audit.

## Verification
Unit tests for digit formatting, transitions, timer math, state reducers and metric derivation. Integration tests for start/pause/resume/log/edit/finish, app kill/relaunch, offline backup/export and duplicate prevention. Visual snapshots for light/dark, small/large screens, empty/loading/error, large fonts and reduced motion. Device profiling: target smooth 60fps animation on representative devices; no persistent animation when backgrounded; no material startup regression against measured baseline. Validate screen-reader labels, focus order, contrast and touch targets. Document measured results and unresolved issues before rollout.

## Open decisions
Confirm exact framework and animation primitives from repository audit; choose asset format based on measured bundle size and runtime support; confirm optional health integrations already supported; validate final palette and feature flag mechanism. This plan does not implement screens or commit concept image assets.
