# 10 · Sport and CrossFit programs

**Outcome.** The app can propose suitable programs around a real schedule and explain changes before the user approves them.

1. **Update research and fixtures.** For soccer, American football, marathon and CrossFit, record source, studied population, findings, limits, product rule, coaching assumption and test. Reuse the existing cricket research. Submit movement templates for qualified coaching review before public release.
2. **Add soccer and American football in separate PRs.** Store separate position profiles, recent workload and practices. Reuse approved calendar windows. Fixtures cover a goalkeeper and wide player, a lineman and receiver, and weeks with congested fixtures or contact exposure. Ambiguous football prompts a choice.
3. **Add marathon planning.** Collect recent running volume, longest recent run, experience and race date. Fit easy running, longer sessions and suitable strength into available windows. Test absent history, miles and kilometers, a moved race and a missed long run with no automatic catch-up.
4. **Add editable CrossFit blocks and combined goals.** Use eight weeks as an editable starting point. Keep lifting templates repeatable, distinguish skill from timed scaling, and use occasional comparable benchmarks. Preserve exact substitutions. Test a 30-minute window, an interrupted block and competing sport or strength priorities.
5. **Add a replan preview.** Show added, moved and omitted future sessions after a missed workout or moved competition. Apply an approved revision atomically. Test cancel, concurrent edits, completed workout preservation and unchanged recurrence.

**Done when** each sport has a passing calendar fixture, the user can approve a future-only change, and reference and coaching-review status are recorded.
