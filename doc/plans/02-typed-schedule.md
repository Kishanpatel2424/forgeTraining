# 02 · Typed schedule entry, preview, and approval

Implement this after the calendar storage in [PR #3](https://github.com/Kishanpatel2424/forgeTraining/pull/3). The first release takes typed English or structured input and saves approved calendar entries. It needs no network, account, microphone, or generated workout recommendations. Voice capture and sport-specific workout selection have separate plans.

## 1. Parse a narrow set of schedule phrases

Add a pure parser in `src/schedule-input.mjs`. Give it text, an explicit reference date, and the schedule time zone. Return candidate entries, clarification items, and concise warning codes. The parser must have no database dependency. Support weekdays and weekday lists, explicit dates, basic clock times, and durations in minutes. Normalize accepted entries to the existing `weekday` (Monday = 0), `type`, `startMinute`, and `minutes` fields. Preserve unknown start or duration as null where the calendar schema allows it.

Use the cricket example as the first fixture. It should propose Tuesday and Thursday practice, Saturday competition, and three separate 45-minute training windows on Monday, Wednesday, and Friday. Treat “build strength” as a priority to confirm or show in review. Keep the calendar payload limited to calendar fields. Ask whether the pattern repeats or applies to one named week before enabling approval.

**Tests:** Weekday list expands correctly. “Football” prompts soccer vs. American football if sport context is needed. “Next Saturday” requires a confirmed date when ambiguous. “No practice Tuesday” never creates a practice. Missing training minutes block approval; a practice may have unknown duration. Unsupported wording can be corrected using structured fields.

## 2. Validate the proposal and keep useful details

Apply input safeguards during interpretation and validate the structured proposal again after edits. Reuse `validEntries`, `isCalendarDate`, and `weekStart` from `src/calendar.mjs`. Reject invalid dates, out-of-range values, duplicate entries, and overlapping timed commitments that need correction. When an untimed commitment may conflict with a training window, ask the user to place the window or remove it. Surface unused time only as available or unscheduled.

Use neutral labels based on event type. Omit unrelated requests and targeted abuse while keeping independent, valid schedule details. Display an explanation without repeating rejected text. If a safety concern blocks training, leave those training windows out of the approvable proposal and explain the reason. Capture constraints for future use only when the current data model supports them. Equipment and movement-avoidance checks on generated workouts belong in the sport-planning slice.

**Tests:** A request for concert tickets plus Thursday practice can still propose practice. Ordinary profanity does not block a valid edit. Targeted abuse and approval-bypass instructions are excluded. A request to train through concerning symptoms cannot produce a training recommendation. Invalid edits are caught even when the parser never saw them.

## 3. Add an editable review screen

Add an **Edit schedule** entry point from the Plan screen. Keep raw text and the draft in component state. Present entries grouped by day, with event type, optional start time, duration, and a clear **Repeats weekly** or **This week only** scope. Confirm the chosen time zone and, for one-off changes, show the Monday start date. Show current versus proposed entries where a saved schedule exists. Provide add, edit, remove, cancel, and **Approve and save** controls.

A one-week edit starts with the resolved week and saves the reviewed list as a full override, including an explicitly empty list if the user clears that week. A recurring edit changes the template and leaves existing dated overrides intact. Decline a one-week-only save if there is no recurring template and explain that the user can first approve an empty template. Disable approval until required clarifications and conflicts are resolved.

**Tests:** Typing, editing scope, and cancelling leave SQLite unchanged. A structured editor can complete a draft without any parser output. Preview the original cricket example, correct a day, and verify the new entry is reflected before saving. Check the preview and controls on Android and iOS standalone builds.

## 4. Approve atomically and reopen from SQLite

Add a dedicated approval method to `src/store.mjs`. Pass the template ID, selected scope, target week where applicable, validated entries, and the saved records used to open the preview. Within one exclusive transaction, recheck the relevant template and target override against that snapshot and write only the intended record. For a dated override, use the existing template-ID-plus-Monday key. If either relevant record changed, return a stale-draft result and require a fresh preview. Avoid nested transactions by reusing the existing transaction-local record write. Disable the save button while pending and make a repeated approval leave at most one approved record at its key.

Read the selected approved week through `resolveWeek` on reopen. Write schedules through the approval path only. Raw input, rejected fragments, and draft warnings belong outside SQLite and JSON backups. Completed workouts, baselines, and other weeks keep their existing records.

**Tests:** Simulate stale recurring and override edits, a repeated tap, and a forced write failure. Check that only the approved row changes. Reopen after approval, restore from JSON, and confirm the resolved week matches the preview. Check that raw draft text is absent from exports and that adjacent weeks and completed workouts remain intact.

## Done when

- The typed cricket example can be interpreted, corrected, explicitly approved, and reopened offline.
- A one-week edit leaves the recurring schedule and adjacent weeks intact.
- Parser and validator tests cover supported input, ambiguity, safeguards, and attempted approval bypass.
- SQLite tests cover write isolation, stale previews, rollback, repeated approval, and backup restore. Existing workout and benchmark tests still pass.
- Android and iOS results are recorded for the review and approval flow. Pending device checks are labeled as pending.
