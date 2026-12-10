# 05 · Recurring lift programs

Use the technical-lift coaching guidance and limitations in the [research plan](../RESEARCH-AND-IMPLEMENTATION-PLAN.md). Begin with power clean and a light technique option.

1. **Implement the load decision.** Use a pure function that receives the prescription, completed work, technique ratings, effort and the selected increment. Return increase, repeat or reduce with a reason. A missing technique or effort rating cannot justify increasing load. Test all sets complete, a partial workout, mixed technique, excess effort and overrides.
2. **Store programs and prescriptions.** Add versioned records for movement, recurrence, rules and load. Snapshot the prescription when a session starts so edits do not change prior work. Test database reopen, rule edits, backup compatibility and a restore rollback.
3. **Log a linked lift.** Reuse the existing set logger for weight, reps and effort. Capture technique notes and keep an introductory drill or suitable alternative available. Test one completed lift with notes and one technical session with a substitute.
4. **Schedule it.** After calendar allocation is available, offer the program standalone or as a block in a sport week. Explain its placement. If a match displaces it, preview a move or omission. Test a standalone week, a combined week, a collision, and preservation of completed lifts.

**Done when** a power-clean program recurs, links to actual logged work, and produces an editable next-load suggestion based on recorded technique and effort.
