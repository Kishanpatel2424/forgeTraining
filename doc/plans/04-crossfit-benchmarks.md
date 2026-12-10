# 04 · CrossFit benchmark library

1. **Ship a static, versioned catalog.** Add Cindy and Fran with official source links, movements, scoring, and labeled scales. Validate catalog fixtures for exact rep schemes, cap when prescribed, and unit conversions.
2. **Persist one attempt at a time.** Add a recording form and SQLite migration for attempt snapshots of movements, standards, loads, assistance and cap. Test prescribe-versus-scale labels, saved attempt reopening, and backup restoration. Editing the catalog must leave earlier attempts intact.
3. **Compare matching conditions.** Match on definition version, movements, scheme, load, assistance, standard and cap. Test a direct match, a changed cap and an assistance change. Treat capped for-time scores differently from completed finish times.
4. **Offer an assessment slot.** Reuse the planner’s time and recovery constraints to propose an occasional benchmark. Test that a priority event or high fatigue drops an optional hard assessment, and regular strength work remains in the plan.

**Done when** a user can log two equivalent Cindy attempts and one scaled attempt, see only equivalent scores ranked together, and recover all attempts from backup.
