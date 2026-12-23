ROLE: WORKER

# W-AUDIT-ROUND2: independent review of joined work, then what is open

Read `docs/briefs/attachments/lean-rules.md` first and follow it. Your
unit, its paths and its list of open items are in the message that
started you. Do the work yourself, start no sub-sessions, skip any
plugin set-up prompt. Never read `HANDOVER.md` or `LEDGER.md`.

## Part 1: review, cold

The audit workers' branches are joined in the base branch and you wrote
none of it. Fetch the commit before the join, then read the difference
for your paths, with the whole function around each change:

    git fetch origin 774f6d362dd82c7a8b63c249601f8efdcbc27dcc
    git diff 774f6d362..HEAD -- <your paths>

Look for: a fix that breaks another path; a refusal that now stops
honest work; a retry that repeats a write, a send or a charge; a note
left behind that blocks a later honest try; a test that passes without
testing its claim; a changed test that hides a fault. For each bug: a
failing test first (named `review-<area>`), then the fix at its cause.

## Part 2: the open items

The decisions are made. Build each item with a test that fails first.
When an item turns out to be wrong, say so with the evidence and leave
it. Items marked "read" are files nobody has read yet: read them whole,
line by line, and mend what is wrong the same way.

## Rules that hold

- UAE only. No client sees our cost or a price made from it. No spend
  cap stops a run; every paid call is logged.
- Nothing goes live, nothing is posted or sent, nobody real is
  contacted, and no paid call is made: use stand-ins and scripted
  answers.
- Lines at most 80 characters, files about 300, functions about 30,
  British spelling. No claim of compliance or certification.
- The repository is public: no client name, address, phone number or
  secret in any file, and no list of weaknesses in a pushed file or a
  commit message. Weaknesses go in your last message only.
- Never skip, loosen or delete a test to get green. Never delete a
  folder. Put scratch work in fresh folders.
- After a contract change run `npm run gen` at the root.

## Checks and proof

All tests of every package you touched (`npx vitest run`), `tsc
--noEmit` in each, the tests of every tools file you touched
(`node --import tsx --test <file>`), `node tools/check-lines.mjs`. Run
a timed-out test again alone before calling it red. A live run of the
real code for the largest items, its output in
`docs/verification/round2-<unit>.txt`: what was proven, not what was
weak. Tests may write to `org/monitor/line-caps.json` and
`lab/door-ab/gated.json`: restore both, never commit them.

## Report

Branch `claude/w-round2-<unit>`, based on
`claude/dazzling-meitner-68qe52`: push there only, no pull request.
Commit and push after each finished item. Time limit 120 minutes. Your
last message is the report: bugs found in part 1 (file, line, test),
each item of part 2 done or not and why, files read and not read, test
counts before and after, what is left.
