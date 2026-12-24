ROLE: WORKER

# W-REVIEW: independent bug hunt on merged code (LEDGER 4vd)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

The owner: "We're aiming for 0 bugs. Everything has to be tested.
Nothing just get merged like that." You review code someone else wrote.
Your scope (which packages and files) is named in the message that
started you. You did not write it: read it cold.

Do:
1. Read every source file in scope and its tests. Look for real bugs:
   wrong logic, unhandled errors, races, a money or budget limit that
   can be passed, a paused thing that can go live, a client seeing a
   price (4ro) or another client's data, idempotency holes, a retry
   that repeats a write, time and month maths, Arabic and English text
   paths, a test that passes without testing its claim.
2. For each bug: write a failing test that shows it (in the package's
   tests folder, a new file named review-<area>.test.ts), then fix the
   code at its cause so the test passes. Keep each fix minimal.
3. Not bugs (style, naming, file size) go in the report only.
4. Live proof (4kg): re-run each package's existing scripted-door or
   journey proof after the fixes; append outputs to
   docs/verification/review-<scope id>.txt with the bug list.

Rulings that hold: 4fq UAE only; 4ro no prices; 4uo replies and ads
only in the ads service; 4lh nothing goes live before phase 4; 4sm
model steps are recorded stand-ins in tests.

Checks: vitest in every touched package (all files, not only yours),
tsc --noEmit in each, node tools/check-lines.mjs. Not the whole npm run
check.

Branch `claude/w-review-<scope id>`, based on the branch named in the
message that started you; push there only; no pull request. Time
limit 60 minutes. Report by send_message to the lead: each bug (file,
line, what breaks, the test that shows it), the fix, test counts before
and after, and the non-bug notes.
