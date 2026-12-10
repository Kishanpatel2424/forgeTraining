# 04 · CrossFit benchmark library

Start with the benchmark descriptions and limitations in the [research plan](../RESEARCH-AND-IMPLEMENTATION-PLAN.md). Keep this library separate from the original run, row, pull-up and push-up baseline.

1. **Add the catalog.** Create immutable, versioned definitions for Cindy and Fran, with official links, prescribed movements, rep scheme, time or time cap, and scoring. Offer labeled scaled variants. Test the published rep schemes, fixed Cindy duration, unit conversion, and distinct variant labels.
2. **Record attempts.** Add an entry flow from the library and a versioned record type. Snapshot the definition version, score, date, cap, actual movements, reps, loads, assistance and standards. Require the score fields expected by the benchmark format. Test reopening and JSON round-trip. Editing a later catalog version leaves prior attempts intact.
3. **Compare equivalent conditions.** Normalize loads without rounding away meaningful differences. Compare using definition, cap, movements, reps, load, assistance and movement standard. Display unlike attempts side by side with differences called out. For capped for-time attempts, show work at the cap separately from finish time. Test same-conditions Cindy, changed assistance or cap, and completed versus capped Fran.
4. **Offer an occasional assessment.** After the allocator in [plan 03](03-sport-planning.md) is available, offer a reviewable benchmark slot. Test that a priority event or high fatigue can remove the optional assessment while ordinary strength remains.

**Done when** users can log, reopen and restore two equivalent Cindy attempts and one scaled attempt, with direct score comparisons limited to equivalent conditions.

The [CrossFit block and WOD specification](../CROSSFIT-WOD-PROGRAMMING.md) defines how benchmark attempts fit alongside regular conditioning, recorded scaling, and block review.
