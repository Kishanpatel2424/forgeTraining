# 08 · WOD intensity and estimated training load

**Status:** Proposed for review. This plan extends [CrossFit programming](../CROSSFIT-WOD-PROGRAMMING.md), [benchmark comparisons](04-crossfit-benchmarks.md), and [workout timers](07-lock-screen-workout-timers.md). Use the [UI architecture and review checklist](../PHASE-2-UI-ARCHITECTURE.md) for new screens.

## What the app displays

| Measure | Where it appears | Meaning |
| --- | --- | --- |
| Planned effort | Workout overview and conditioning block | An intended 0–10 range for the WOD or full session. Record the range and scope with the prescription at workout start. |
| Actual effort | After a WOD or at full-session finish, then in history and Progress | The user's 0–10 answer to “Overall, how hard did this workout feel?” Show the scope alongside the answer: **WOD only** or **Full session**. A missing answer stays blank. |
| Duration and estimated load | Completed-session summary and same-scope history | Show duration separately. Calculate minutes × session RPE only when measured or confirmed duration covers the same scope. Label the result as an estimate in arbitrary units (AU). |
| Score and strength effort | Completed workout, benchmark history, and strength sets | Show results alongside RPE. Keep per-set reps in reserve (RIR) separate from overall WOD or session effort. |
| Optional heart rate | Conditioning details | Timestamped context from a compatible wearer-approved source. Missing heart-rate data does not prevent saving or change reported effort. |

Planned and actual values appear side by side only when they cover the same scope. Daily Activity can show both a separate self-rated daily effort and logged session effort. Neither value substitutes for the other.

### Consistent 0–10 scale

| Rating | Label | Example |
| --- | --- | --- |
| 0–2 | Very easy | Recovery movement |
| 3–4 | Easy to moderate | Comfortable, sustainable effort |
| 5–6 | Moderate to challenging | Working steadily with effort left |
| 7–8 | Hard | Breathing heavily and focused on maintaining pace |
| 9 | Very hard | Close to the hardest sustainable effort |
| 10 | Maximal | Hardest effort the user felt they could give |

Include **Skip** and treat 0 as valid. Offer the first prompt shortly after the applicable block ends. If users opt in to a reminder, offer a consistent delay such as 20 minutes after completion, within the requested 15–30 minute window. Save the timestamp and prompt timing so changes in collection practice can be understood later. Changing the rating does not change the score or planned target.

## Implementation slices

### 1. Persist target, duration, and actual effort

Reuse existing workout IDs and save separate fields for target range and scope, optional actual rating and scope, prompt or submission timestamps, and elapsed duration by scope. Preserve the prescribed target when a generated plan is edited later. Existing workouts without intensity data must still open. Validate on write and restore.

Record elapsed seconds for the specific portion performed. WOD duration starts when the conditioning block starts and ends when it ends or is stopped. Full-session duration includes normal scheduled rest, using the same start and end convention across sessions. Provide a confirmation or manual entry when a timer was missing or interrupted, and keep the duration source. Planned time caps, countdown presets, and elapsed duration are distinct values.

Use a pure calculation on validated matching scopes. Keep fractional minutes for the calculation and round only for display. A 10-minute WOD rated 8 yields **80 AU**. A 40-minute full session rated 5 yields **200 AU**. The WOD has higher reported effort while the full session has greater estimated load. AU does not measure calories, muscle growth, injury risk, or workout quality.

**Tests:** Missing rating differs from 0. Missing or differently scoped duration produces no AU. The two examples produce 80 and 200. Stopping before a cap uses actual duration. Old backups restore and new fields survive a backup round trip.

### 2. Add overview, end-of-workout prompt, and completion messages

Use the existing workout overview and log components. Display planned effort before training. After the WOD, show **WOD only** on the prompt. If collecting full-session effort instead, show **Full session**. Use the shared UI controls and theme. Keep numeric values and text labels alongside any chart.

Save only on explicit confirmation. Offer **Skip**, allow a later edit, and avoid duplicate ratings for the same workout and scope. If a reminder is enabled, tie it to the workout ID and scope. Cancel it when the user saves, dismisses, or deletes the relevant draft. Notifications remain optional and require platform support. Avoid including private workout details on the lock screen by default.

Completion copy uses the actual rating when available. A 5/10 can say “Solid work. You finished with something left in the tank.” Only say it matched the plan if the same-scope target supports that. An 8/10 can acknowledge the demanding session. If the user skips, use a neutral message such as “Workout complete. Nice work showing up.”

**Tests:** The WOD and full-session prompts display distinct labels. 0, 5, 8, 9, 10 and skip retain their meaning after reopen. An unrecorded rating produces neutral copy. Optional reminder tests cover permission denied, duplicate prevention, cancel and offline relaunch.

### 3. Keep scores comparable and RIR separate

Extend the WOD result snapshot to record the scoring format, actual time, rounds and reps or distance, movement variations, loads, substitutions and assistance, cap, completion state (finished, stopped early, or at cap), and notes for technique, rest and how the session felt. Reuse the existing CrossFit benchmark comparison rules wherever applicable.

Show results next to recorded effort only for the correct scope. Compare directly when the definition, format, movements, loads, assistance, cap and outcome type match. Keep faster times at higher reported effort visible without automatically calling the change an improvement. For strength sets, optionally ask “How many more good reps do you think you could have done?” Keep RIR out of session-load math and do not require testing to failure.

**Tests:** Matching attempts compare time and RPE together. A different cap, scale, or completion state prevents direct comparison. An incomplete result still saves. A strength set with 2 RIR retains its original meaning and is never converted to 2/10 effort.

### 4. Suggest changes through the existing review flow

For a same-scope actual rating above the planned range, show a single-session coaching note. Example: a WOD planned at 6–7 and rated 9 can offer more rest or a lower load or shorter duration next time. When the user repeatedly reports above-target effort under comparable conditions, offer a reviewable lighter session. Treat repetition thresholds as configurable planner defaults, document the chosen rule, and show its reason in review. Apply edits only after approval. Do not infer intensity from score, heart rate alone, or missing fields.

**Tests:** One high rating does not change a scheduled workout. Repeated comparable ratings can create an editable proposal. Unrated or differently scoped attempts do not trigger it. Cancel and stale approval preserve the current plan and completed workouts.

### 5. Add optional conditioning heart rate later

Add an opt-in adapter for a verified compatible provider. Store the source, timestamps, and only the workout-scoped readings or summary the user authorized. If showing estimated zones, label their calculation method and missing or incomplete coverage. Let users revoke access and keep manual logging available. Use heart rate as context for conditioning rather than a substitute for self-reported effort or a measure of difficulty for short strength sets.

For steady aerobic sessions, the talk test can be an optional cue. Talking comfortably but being unable to sing generally suggests moderate effort. Needing a breath after only a few words can suggest vigorous effort. Present it as a cue for sustained aerobic work, with limited value in stop-and-start workouts.

**Tests:** Handle an unavailable provider, denied permission, gaps in samples, and revocation. Verify that an imported or missing heart-rate summary does not change planned intensity, reported RPE, or estimated load. Record Android and iOS outcomes separately.

## Evidence and limits

- [Session RPE validity and timing research](https://pubmed.ncbi.nlm.nih.gov/30160557/) studied adolescent distance runners. It informs a consistent collection approach. It does not establish an optimal prompt delay or precise validity across every CrossFit workout.
- [Foster's training-load research](https://pubmed.ncbi.nlm.nih.gov/8693756/) motivates tracking a lightweight duration × effort metric. Forge uses it as a within-person trend and keeps the duration scope explicit.
- [Review of predicting reps to task failure](https://pubmed.ncbi.nlm.nih.gov/34542869/) supports treating RIR as an estimate. Prediction accuracy varies with the set and exercise context.
- [CDC physical activity intensity guidance](https://www.cdc.gov/physical-activity-basics/measuring/index.html) describes the talk test for aerobic effort. The app does not convert that cue into a WOD score or medical assessment.

**Done when** the user can see a planned target, save or skip a scoped actual rating, reopen the result, and compare relevant attempts. Estimated load appears only for matching duration and scope. Suggested plan changes require approval. Wearable integration and native reminder verification can ship as separate slices.
