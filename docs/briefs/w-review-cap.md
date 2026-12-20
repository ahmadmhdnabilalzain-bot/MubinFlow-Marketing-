ROLE: WORKER

# W-REVIEW-CAP: independent review of merged capability units

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
You review code you did not write. Your kickoff message names the
units and their files (see each unit's docs/verification/<unit>.txt
and its section in docs/plan/cap-map/). For each unit:

1. Read the code and its tests. Look for correctness bugs, unhandled
   input (empty, huge, Arabic, right-to-left), resource leaks (WebGL
   contexts, browser pages, temp files), and tests that pass trivially.
2. For each bug: write a test that fails, fix it, see it pass.
3. Re-run the unit's live proof script (no paid call: if it needs fal
   or a model step, say so and skip it) and compare with the filed
   numbers.
4. Run the whole package's tests and tsc for each package touched.

Do not judge visuals (4tr). Do not change what a unit does beyond a
bug fix. Scope: the named units' files and tests,
docs/verification/review-<name>.txt. Not LEDGER.md, HANDOVER.md,
org/rival-gaps.

Merge origin/claude/magical-wright-yhgtbn first. Branch
`claude/w-review-<name>` as your kickoff says; push there only; no
pull request; no sub-sessions. Time limit 120 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: bugs found with
test and fix, live proof comparison, package counts.
