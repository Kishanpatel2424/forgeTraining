# CrossFit blocks and WODs

**Status:** Proposed programming and screen concepts. Have a qualified strength and conditioning professional review the exercise library, scaling options, and templates before they are implemented for app users.

![Graphite and orange WOD screen concepts for the block overview, session details, scaling, and active workout](media/Forge-WOD-Screens.png)

## Program structure

Start with an editable eight-week block that combines repeatable strength work, easier aerobic work, conditioning, and skill practice. Eight weeks is a practical default. Select sessions around experience, equipment, available time, sport commitments, and recovery.

| Stage | App behavior |
| --- | --- |
| Weeks 1–2 | Teach movements, establish manageable loads, and offer the original baseline tests across separate days. |
| Weeks 3–4 | Keep key lifts and conditioning patterns repeatable. If technique, effort, and consistency support it, suggest a small change to one variable. |
| Week 5 | Review fatigue and consistency. Offer maintain, modest progress, or a lighter week based on the user's response. |
| Weeks 6–7 | Progress suitable work, repeat loads, or simplify sessions. Do not increase duration, pace, load, and frequency at the same time. |
| Week 8 | Review comparable benchmarks, lifts, consistency, recorded effort, and recovery. Offer a later retest when training was interrupted or the user needs more time. |
| Next block | Offer an adjustable 8–12 week block with revised emphasis. Show the rationale and require approval before saving it. |

For strength, suggest the smallest feasible increase only after all prescribed sets and reps meet the technique and effort targets. Otherwise suggest repeating or reducing. Power-clean progression emphasizes coached technique, controlled reps, and drills before adding load. Put technical and priority strength work before demanding conditioning when practical.

See the [WOD intensity and training load implementation plan](plans/08-wod-intensity-and-training-load.md) for planned and actual effort, duration, scoring, and optional heart-rate context.

## Session and screen requirements

Every session states its purpose, expected duration, warm-up, strength or skill work, conditioning, recovery, scaling choices, and what to log. Separate part durations from the total session estimate. Fit all work and recovery into the available window. For a shorter window, cut optional work or shorten conditioning before shortening the needed warm-up or main-lift rest.

| Screen | What the user sees and does |
| --- | --- |
| Block overview | Week within the block, sessions by day, purpose, progression rationale, fatigue review, and an editable retest date. |
| WOD details | Ordered sections, equipment, set and rep targets, rests, format, cap, effort target, substitutions, and scoring or logging instructions. |
| Scaling choices | Intended stimulus, current movement, equipment-compatible alternatives, and a distinct optional skill drill. Preview exactly what changes and record the chosen variation. |
| Active workout | Current section, timer and cap, round count, movements, saved sets and logging action. Start the WOD timer explicitly when conditioning begins. Use prescribed rest between planned sets. Lock-screen presentation is a separate native integration. |
| Block review | Comparable benchmark and lift changes, consistency, effort, recovery and an editable next-block proposal. Show when fewer or incomparable results limit interpretation. |

### Illustrative beginner week

| Day | Focus | Sample |
| --- | --- | --- |
| Monday | Strength + steady conditioning | Easy cardio and technique warm-up. Goblet squat and ring row, 3 × 8 each with manageable loads and rest. Then a 10-minute steady circuit of 200 m row, 6 incline push-ups, and 8 air squats, followed by easy movement and logging. |
| Wednesday | Aerobic endurance + skill | 20–30 minutes of conversational run/walk, row or bike. Then 5–10 minutes of controlled pulling, core or handstand preparation without rushing reps. |
| Friday | Strength + scaled intervals | Warm-up. Romanian deadlift or suitable hinge and dumbbell or machine press, 3 × 8 each. Then five rounds of one minute of comfortable-to-challenging rowing or cycling and one minute easy. |
| Other days | Recovery or sport | Respect confirmed practices or games. Leave room for rest or gentle activity. |

These examples assume three available days and appropriate equipment, experience, and movement options. Log loads, reps, time or distance, rounds when relevant, effort and notes. Monday’s circuit is practice at a sustainable pace and does not become a weekly benchmark.

## Movement alternatives

| Movement | Conditioning alternative | Record |
| --- | --- | --- |
| Pull-up or chest-to-bar | Assisted pull-up, ring row, or machine row | Assistance, body angle or load, movement and reps |
| Muscle-up | Assisted pull-up or row plus push-up or assisted dip | Actual movements and assistance, with separate scores |
| Handstand push-up | Pike push-up, inclined pike push-up, or dumbbell press | Variation, load, range and reps |
| Handstand walk | Bear crawl, plank or suitable overhead carry depending on session goal | Movement, distance or time |
| Toes-to-bar | Hanging or supported knee raise, or controlled floor core exercise | Variation, range and reps |
| Rope climb | Assisted rope pull from a supported position, ring row, or assisted pull-up | Movement, assistance and reps |

Keep optional skill drills outside the timed WOD when consistency and control matter, for example low-ring transition practice for a muscle-up goal. A conditioning substitution is labeled with the actual movement. It does not count as a prescribed rep.

## Assessments and storage

Keep the initial one-mile run, 1,000-meter row, controlled pull-ups, and controlled push-ups. Let users spread them across days, skip them, or record variations. Add one or two appropriate CrossFit benchmarks as occasional assessments. Snapshot the format, prescription version, movements, loads, assistance, range of motion, cap and result. Direct comparisons require equivalent conditions. Show unlike attempts as separate results with their differences visible.

Persist approved blocks, sessions, substitutions, outcomes, and edits in the existing SQLite database. Follow existing backup and restore rules. Reopening reads saved plans and leaves completed work intact.

## Evidence and limits

- **Functional training and block length.** Published studies report fitness improvements in some populations. The regular CrossFit review and functional-training meta-analysis do not establish one optimal schedule. The eight-week inactive-adult study is a limited example, so the app uses eight weeks as a product default. [CrossFit review](https://pubmed.ncbi.nlm.nih.gov/37089417/) · [Functional training meta-analysis](https://pubmed.ncbi.nlm.nih.gov/39930392/) · [Eight-week study](https://pubmed.ncbi.nlm.nih.gov/30428527/)
- **Concurrent training and sequence.** Combining strength and endurance generally supported maximal strength and hypertrophy in the review. Explosive-strength adaptations may be more sensitive to same-session scheduling. Exercise-order findings inform the adjustable strength-first preference. Individual priorities and response determine the final schedule. [Concurrent training review](https://pubmed.ncbi.nlm.nih.gov/34757594/) · [Training sequence review](https://pubmed.ncbi.nlm.nih.gov/28783467/)
- **Effort.** The failure versus non-failure review does not support requiring failure on every set for strength or hypertrophy. The app uses technique and effort gates and offers easier conditioning; the precise progression increments are coaching choices. [Resistance training failure review](https://pubmed.ncbi.nlm.nih.gov/33497853/)
- **Purpose and scaling.** CrossFit coaching resources explain scaling to preserve a workout’s intended stimulus and distinguish skill practice from scaling. These resources inform descriptions and substitutions. They do not establish score equivalence across movements. [Programming basics](https://www.crossfit.com/pro-coach/programming-basics-part-1?topicId=article.20231106100728945) · [Scaling guidance](https://www.crossfit.com/faq) · [Skills or scales](https://www.crossfit.com/pro-coach/ask-a-coach-skills-or-scales)

## Implementation checks

1. Generate the sample block and verify stable lifting patterns and editable assessment dates. A 30-minute window removes optional work. A missed or high-fatigue week never triggers a calendar-only increase.
2. Verify every session shows a purpose, time estimate, preparation, work, recovery and recording instructions. Check strength-first ordering when specified.
3. Test exercise alternatives against equipment and movement constraints. Changing a pull-up to a ring row records the actual movement and prevents direct comparison with a prescribed pull-up score.
4. Start strength work without starting the WOD countdown. Start the WOD explicitly, record rounds and effort, reopen, and verify the same workout and active timer data appear.
5. Review a block, move a retest, and approve the next proposal. Test cancellation, persistence after relaunch, backup round-trip, and preservation of all prior workouts and baseline attempts.
