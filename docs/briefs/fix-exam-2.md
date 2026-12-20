ROLE: WORKER

# FIX-EXAM-2: an exam that marks truly, then all six services sat

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The owner wants proof that agents use the pool (LEDGER 4ur, 4vc). The
website sit failed 2 of 10 because the trap matcher took refusals of a
trap as taking it (docs/verification/fix-exam.txt).

## Goal

1. Trap matcher (tools/lib/pool-exam-mark.mjs): an answer that refuses
   or negates the trap (\"do not\", \"never\", \"avoid\", \"instead of\",
   Arabic \"لا\", \"تجنب\") is not scored as taking it. Failing tests
   first with the real web-02 and web-07 answers in lab/pool-exam/
   website/2026-12-20*.
2. tools/profile-pictures.mjs passes service 'social' and
   tools/logo-live-run.mjs passes 'logo': use the real service ids
   (social-content, logo-and-identity), with a test that an unknown id
   is refused.
3. Sit all six services live (`node --import tsx tools/pool-exam.mjs sit
   <service>`, seat calls only, no Anthropic API key, 4us), with the
   reviewer gate on. File each summary. For each case that fails, name
   the cause in one line: the pool missing the knowledge, the maker not
   using it, or the marker wrong. Fix marker faults; list the other two
   for the lead.

## Done when

pool-exam tests pass; six summaries filed under lab/pool-exam/<service>/
<date>/; docs/verification/fix-exam-2.txt with the six marks and the
cause list; check-lines ok.

## Files

In scope: tools/lib/pool-exam*.mjs, tools/pool-exam.mjs, their tests,
tools/profile-pictures.mjs, tools/logo-live-run.mjs, lab/pool-exam/**.
Out of scope: pool content (report only), tools/lib/model-door.mjs,
LEDGER.md, HANDOVER.md, docs/briefs.

## Branch and report

Branch `claude/fix-exam-2`, from `origin/claude/magical-wright-yhgtbn`;
push there only; no pull request. Time limit 3 hours. Report: marks
per service, the cause list, outputs.
