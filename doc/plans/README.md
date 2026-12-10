# Small implementation plans

Each numbered item is an independently reviewable change with a defined test. Land each item with its tests before taking on dependent work. Keep existing SQLite data, benchmark flows, workout logging, and backup behavior covered by `npm test`. Use Android and iOS standalone builds for device checks.

| Plan | Proposed changes | Prerequisite |
| --- | --- | --- |
| [01 · Calendar storage](01-calendar-storage.md) | Approved schedules, dated overrides, and backup | Current native app |
| [02 · Typed schedule and safeguards](02-typed-schedule.md) | Parse, validate, review, approve | Calendar storage |
| [03 · Plan suggestions and sport rules](03-sport-planning.md) | Fit sessions into windows and offer sport-specific changes | Approved typed calendar |
| [04 · CrossFit benchmarks](04-crossfit-benchmarks.md) | Definitions, attempts, and comparable scores | Current workout and storage flows |
| [05 · Lift programs](05-lift-programs.md) | Technique-gated progression and recurring lift sessions | Calendar storage and plan suggestions |
| [06 · On-device speech and release checks](06-speech-and-release.md) | Native voice capture and end-to-end verification | Typed schedule and safeguards |

Read the [research and implementation plan](../RESEARCH-AND-IMPLEMENTATION-PLAN.md) before changing programming rules.
