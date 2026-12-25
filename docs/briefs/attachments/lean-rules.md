# Lean working rules (LEDGER 4up, lead's calls 4uq)

Every brief copies this block under "Rules you need". None of these
lowers the bar of the work: checks, live proofs and reviews stay the
same; only the reading and the waste go.

1. Read the brief, then only the files the work touches. Do not read
   `HANDOVER.md` or `LEDGER.md`; for a rule id, grep
   `docs/ledger/rules-in-force.md` (one line a rule) and read only
   that entry with `node tools/pool.mjs read LEDGER.md`.
2. Search before reading: `grep -n` or `rg` for the place, then read
   that range (`sed -n a,bp`), not the whole file.
3. Never print a long output. Send test and build output to a file
   and show the summary: `... > /tmp/out.txt 2>&1; grep -E
   "^# (pass|fail)|^not ok" /tmp/out.txt | head -30`. Read a failure's
   lines only when you fix it.
4. Run the narrow test while working (`node --test tools/x.test.mjs`);
   run the full suite once, at the end, before the push.
5. Do not open generated files or their diffs (pool, registers,
   rules-in-force, built JSON); regenerate them and let the checks
   judge them. Review a diff with `git diff --stat` first.
6. Merge the base branch once, at the end, not after every lead push.
   The lead integrates; a worker does not chase the integration branch.
7. Do not re-read a file you just wrote. Do not re-run a passing check
   to look at it again.
8. Stop and report when blocked; do not loop on the same failure more
   than twice.
9. A guide or exam you edit (anything under skills/, evals/, docs/
   benchmarks/ or docs/standards/): read it whole and refresh its row in
   docs/verification/line-audit/ in the same commit (find the row by the
   file's path; form in docs/briefs/w-line-audit.md, point 4).
10. When your work replaces something, delete the old part in the same
   work (5cx): rule, code, tests, settings, guides and mentions. Say in
   your report what you deleted and what you found but may not touch.
