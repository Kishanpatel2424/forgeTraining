# Forge Training app brief

Build a one-handed, offline-first native workout planner and tracker for Android and iOS using the shared React Native codebase. The existing first version remains the starting point. Review the separate [research and implementation plan](RESEARCH-AND-IMPLEMENTATION-PLAN.md) before developing the schedule and sport features.

## Existing requirements

- Keep profile, benchmarks, plans, workouts, and measurements in SQLite. Reuse the same database after relaunches, restarts, and app updates. Initialize once and apply versioned migrations. Core operation requires no account or server. Provide JSON backup and restore and readable workout CSV. Explain that uninstalling, clearing storage, or losing the phone can erase unbacked data.
- Onboarding asks about goals, experience, equipment, workout frequency and duration, units, and movements to avoid or modify. Let users enter or skip a one-mile run, a 1,000-meter row, controlled pull-ups, and controlled push-ups across separate days. Accept known results and accessible variations. Store date, result, distance, variation and setup, and notes. Directly compare only matching conditions. Use manageable logged lifting sets to build strength baselines.
- Provide an editable weekly plan for strength, muscle gain, scaled circuits, AMRAPs, EMOMs, and recovery. Include warm-up, exercise targets, effort, rest, and purpose. Permit substitutions, skipping, and overrides. Suggest small load increases after all prescribed sets reach the rep target with acceptable form and intended effort. Hold or reduce after repeated misses or high fatigue. Do not require maximal testing or default to failure.
- Save individual sets immediately. Log external load, reps, RIR, variations, notes, time, distance, rounds, and intervals. Allow editing past workouts. Chart fixed-load reps, fixed-rep load, volume load, consistency, records, and eligible estimated one-rep max. Explain the load–reps tradeoff and limits of volume load and estimates.
- Retain the research and nutrition section. Explain that challenging sets of 8 and 25 squats can both support muscle growth, while heavier work is more specific to maximal strength and lighter work can emphasize endurance. Explain study limits. Offer an optional protein estimate around 1.6 g/kg/day on average, metric and imperial units, food examples and sample meals, and general guidance on calories, carbohydrates, fats, hydration, sleep, and individualized dietary needs.
- Keep Android and iOS build, installation, restart, backup/restore, and airplane-mode instructions with the project.

## Schedule-aware planning

Accept typed or spoken descriptions of practices, matches, available training windows, desired priorities, and rest. Show the interpretation as a draft, ask about ambiguity, and let users correct or approve it before committing any changes. Clearly state whether voice input is on-device and offer typing where unavailable.

Keep a recurring schedule and separate one-week overrides. Generate proposals from sport, role, training history, equipment, recovery, and available time. Provide a rationale for each session. A missed session or rescheduled match triggers an optional replan of the remaining week. Require review before applying it and preserve completed workouts. Restore approved plans from SQLite on reopening.

Example input: “I have cricket practice Tuesday and Thursday, a match Saturday, and 45 minutes to train Monday, Wednesday, and Friday. I want to build strength without being exhausted for the match.”

Filter unsafe or irrelevant suggestions and treat abusive or misheard speech as input to review. Preserve usable schedule details where possible, ask for clarification on uncertain changes, and never commit from a transcript alone. See the safeguards and tests in the research plan.

## Sport and lift programs

- Allow combinations of cricket, soccer, American football, marathon running, CrossFit, muscle gain, and general strength. Ask which sport the user means by “football.” Capture experience, schedule, competition dates and priority, role, and current training volume.
- Cricket accounts for batting, bowling, fielding, and matches. Record bowling workload and recovery notes. Soccer and American football use distinct position-aware options for strength, acceleration, conditioning, and recovery.
- Marathon planning asks for recent mileage or duration, recent longest run, race date and goal. Include suitable easy runs, long runs, and strength. Replan missed work without automatic mileage catch-up.
- CrossFit programming combines strength, skill practice, and conditioning. Schedule occasional assessments around recovery. Include recognizable benchmarks with official descriptions, movements, formats, score rules, purpose, and scaled options. Preserve each prescribed definition and snapshot every attempt’s actual movements, reps, loads, assistance, ranges or standards, and cap. Compare attempts directly only when scoring conditions match.
- A lift-specific program such as power clean can recur independently or within a sport plan. Track prescriptions, technique, effort, and completions. Allow users to edit progression rules, repeat, reduce, or override the load. Offer introductory drills and alternatives and encourage qualified coaching for technical lifts.

## CrossFit programming and WOD screens

Use an editable eight-week starting block with repeatable strength work, aerobic work, skill practice, scaled conditioning, and review. Specify each session’s purpose, duration, parts, scoring, and movement options. See the [CrossFit block and WOD specification](CROSSFIT-WOD-PROGRAMMING.md) for research, screen concepts, and acceptance checks.

## Acceptance

1. Speak or type a schedule, review it, correct it, and save it.
2. Change a single week while retaining the recurring schedule and workout history.
3. Select a sport and receive a plan fitted to availability, role, competition dates, and recovery.
4. Save and compare a benchmark, including prescribed and scaled conditions.
5. Follow and update a recurring power-clean program.
6. Relaunch the app without losing schedules, plans, workouts, benchmarks, or lift history.
7. Review the separate research and implementation plan before developing these features.
8. Re-run the original database persistence, backup restore, Android and iOS, and offline acceptance checks.
