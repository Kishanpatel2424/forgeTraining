# 09 · WOD and metcon records

**Outcome.** One workout can retain separate metcon and full-session effort. The overview shows the workout purpose, timing, actual sections and what to log.

1. **Add a compatible record shape.** Define independent `metcon` and `session` effort entries with their own nullable rating, confirmed elapsed seconds and capture timestamp. Store planned ranges separately as prescription snapshots. Read legacy `wod` effort as metcon and legacy `session` as full-session effort. Extend backup validation when new fields appear. Do not use the cap or target as elapsed duration. Test old backups, both scopes on one workout, zero versus skipped ratings, and rejected malformed input.
2. **Update the overview.** Use existing theme and layout primitives for the whole WOD title, estimated duration, equipment and the sections actually present: warm-up, strength, skill, endurance, metcon and recovery. Show section goals, targets and scaling where supplied. Test a strength-only example and a mixed session on narrow screens and all themes.
3. **Prompt and compare.** Offer metcon effort when that block ends and full-session effort when the workout finishes. Let users skip or edit either rating independently. Use same-scope elapsed time for arbitrary-unit load. Preserve outcome, cap, movements and scaling in score review. Test 600 seconds at 8 = 80 AU, 2,400 seconds at 5 = 200 AU, a cap reached early, and mismatched conditions.

**Done when** a saved workout survives restart and restore with both scores and scopes intact, and no number is invented for a missing rating or duration.
