ROLE: WORKER

# FIX-SOCIAL-COUNT: two host-prod social tests expect 12, get 8

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Goal

On `claude/magical-wright-yhgtbn`, `packages/host-prod` vitest fails
two tests in tests/social-ports.test.ts:

- "the clock's jobs table runs it: nothing is made before the
  payment, the first set is made after" (line ~88)
- "package 1 is four pieces a week, package 2 seven; no form, the
  smallest package of the book" (line ~119)

Both: `expected 8 to be 12`. They passed after the merge of
w-review-social-host (f96536aa0) and before the later merges of
fix-once, w-review-signup-intake, fix-rows-2 and fix-ads-guard. Find
the commit that changed the count (git bisect over those merges is
fine), find the cause, and fix it at the cause.

Rules that bind the answer:
- 4ci: with no form, the smallest package is twice a week over the
  days of the order's period; package 1 is four a week, package 2
  seven (host-prod src/social-form.ts PER_WEEK).
- If the cause is a correct change elsewhere (for example the order's
  period now has the right number of days and the test's 12 was
  wrong), change the test's expectation and say why in the report,
  with the rule it follows. If the cause is a bug, fix the code.
- No price may appear anywhere except the two social packages (4vf).

## Done when

- packages/host-prod vitest: 0 failures.
- packages/signup and packages/worker-service vitest still pass.
- tsc --noEmit clean in each package you changed; check-lines ok.
- Live proof (4kg): run the host clock over one paid order with no
  form, one with package 1 and one with package 2, and print the
  piece counts and the period days. File it in
  docs/verification/fix-social-count.txt.

## Files

In scope: whatever file holds the cause, plus
packages/host-prod/tests/social-ports.test.ts and the proof file. Out
of scope: LEDGER.md, HANDOVER.md, docs/briefs, org/.

## Branch and report

Branch `claude/fix-social-count`, from
`origin/claude/magical-wright-yhgtbn`; push there only; no pull
request. Time limit 40 minutes. Report: the cause, the commit that
brought it, files changed, test outputs.
