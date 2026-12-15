# Dynamic UI validation
Pending execution on Android and iOS. Do not treat this checklist as passed.
- Verify split-flap 09→10, 99→100, 01:00→00:59, rapid input, background/resume and reduced motion; no stale half digits.
- Verify manual entry and save/edit/finish, timer persistence, offline restart, backup/export.
- Verify history search by title/date/exercise and all status filters, including empty results.
- Verify every navigation tab and existing settings, baseline, sport and planner routes.
- Verify sketch fallback for unsupported exercises; sketches are decorative, not instruction.
- Check light/dark themes, large fonts, screen reader, touch targets and animation performance on physical devices.
- Run existing unit tests and native build checks before merge.

## Additional coverage
- Weekly goal counts distinct completed days within Monday–Sunday, including year boundaries.
- Completion summary separates loaded volume from conditioning time; never presents logged conditioning time as elapsed session duration.
- Verify template start, equipment restrictions, search, empty state and all built-in sketches.
- Verify collapsed metadata can be edited and saved without losing entries.
- Tests added in dashboard-metrics.test.mjs and workout-library.test.mjs; execution pending.
