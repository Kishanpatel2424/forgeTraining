# 03 · Plan suggestions and sport rules

1. **Allocate bounded sessions.** Add a pure session allocator that reuses `src/training.mjs` exercise choices. Fixed events and user time windows constrain each suggestion. Include a visible reason. Test warm-up and rest time against a 20-minute budget, unknown event duration, high fatigue, and a day-before-match conflict.
2. **Add cricket and bowling logs.** Capture batting, bowling and fielding roles, deliveries or unknown workload, session type and recovery notes. Test that practice and match deliveries apply once and that a batter and pace bowler receive different suggestions for the same week.
3. **Add soccer and American football separately.** Disambiguate football during setup. Add position and match minutes for soccer and position and contact exposure for American football. Use the respective research-plan rules. Test one fixture for each sport and a congested week that reduces optional hard work.
4. **Add marathon suggestions.** Use recent volume, most recent long run, race date, and goal. Include easy work, an appropriate longer session, and strength within time windows. Test missing history, kilometer and mile equivalence, a short runway, and a missed long run. Never insert extra mileage as automatic catch-up.
5. **Add CrossFit and combined goal priorities.** Place strength and skill before optional conditioning when the user prioritizes them. Test equipment substitution, priority conflicts, and reduced conditioning near a competition.
6. **Replan the remaining week.** Show a diff after a missed session or a moved match. Apply only future changes with approval. Test that the recurring schedule, original revisions and completed workout IDs survive.

**Done when** every sport has a fixture that fits available days and competition dates, and the user can review a replan without changing completed history.
