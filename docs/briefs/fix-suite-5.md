ROLE: WORKER

# FIX-SUITE-5: the last suite failures before PR #66 merges

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

PR #66 (integration to main) merges only when the whole suite and
the PR check pass (4bb, 4vx). FIX-SUITE-4 stopped at its limit on
branch `claude/fix-suite-3` (tip 06594b0d, report
docs/verification/fix-suite-4.txt). Three items are left.

## Goal

1. tsc: 10 errors in packages/marketing tests concept-pick.test.ts and
   concept-pick-bank.test.ts: the test doubles do not match
   CatalogueSource / PickQuery. Fix the doubles to the real types (do
   not loosen the types); the tests keep their assertions.
2. rules-u03 (4t): 61 packs without a graded run against 60 allowed.
   Lead's ruling: a generated pack that no agent step reads as an
   agent's own pack (skills/web-blocks, built by gen:web-blocks) is
   exempt the way judge-standards is (4ok); exempt it by name in the
   rule's code with a test that a hand-written agent pack is still
   counted. If web-blocks IS read as an agent's own pack, stop and
   report instead.
3. done-gate over org/acceptance: 104 problems (no "filed:" line, open
   gaps on done units, missing live files). For each record: if the
   unit's evidence exists, refile it in the current format (re-run its
   named checks where they are cheap, under a minute each; cite the
   existing output file otherwise); if the live file is missing and
   cannot be found in git history, set the record's status to
   "reopened" with the reason, never "done". Never invent evidence.
4. Then run the full set once, to the end: `node --test
   tools/*.test.mjs`, `npm run typecheck`, check-lines, check-org,
   contract vitest, engine and marketing vitest, apps/web vitest.
   Machine installs the earlier worker needed (pysubs2, opencv,
   hunspell, espeak-ng, studio assets) are environment, not code:
   install them first.

No assertion is weakened, skipped or deleted. Do not touch
jobs/mubinflow-ae-site/**, tools/lib/make-concept*, concept-*,
visual-flow*, gate-rules*, artifact_* (other workers own them).

## Branch and report

Branch `claude/fix-suite-3` (continue it; fetch first). Push there
only; no pull request. Push at least every 30 minutes. Time limit 2
hours. Report: docs/verification/fix-suite-5.txt (each item: cause,
fix, test; final counts per suite; anything left and why), then
send_message to the lead session `session_01VEtrwk35GCShxK7z6Jiygu`.
