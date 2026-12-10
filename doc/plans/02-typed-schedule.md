# 02 · Typed schedule and safeguards

1. **Parse weekdays and commitments.** Add a pure parser in `src/schedule-input.mjs` for the cricket example, training windows, and one-off dates. Return candidate events and unresolved fields. Test day lists, missing minutes, collisions, negation, and ambiguous “football” or “next Saturday.”
2. **Filter input and proposals.** Add deterministic safeguards with focused clarifications. Classify an unsafe request separately from an unrelated request or ordinary profanity. Preserve independent, valid details. Validate both parsed and manually edited proposals against available time, equipment and avoid-list constraints. Test mixed input, reported concerning symptoms, targeted abuse in a title, misheard negation, and text that tries to bypass approval. Verify that rejected text is absent from backups.
3. **Add editable review in the plan screen.** Allow corrections and explicit approval. Read the approved snapshot when reopening. Test cancel, repeated save, failure during approval, and stale revision rejection. Verify no SQLite writes occur during typing, parsing, or review.

**Done when** the cricket example can be corrected and approved, and unsafe, irrelevant or uncertain input never writes an unreviewed schedule.
