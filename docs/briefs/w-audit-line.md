ROLE: WORKER

# W-AUDIT-LINE: read a scope line by line, mend what is broken

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

Goal: the owner asked for a line by line audit of the whole repository,
then the fixes. You own one scope, named in the message that started
you. The scopes do not overlap: change files inside yours only.

## Read

Every source file of the scope, whole, and its tests. Keep a tally of
files read against files in scope; report both numbers. Never claim a
file you did not read. Generated files are skipped, and named as such.

## Look for

1. Wrong logic, unhandled errors and rejections, races, retries that
   repeat a write or a payment, idempotency holes, broken resume.
2. One client seeing another client's data, a price shown to a client
   (4ro), something going live that is paused, a missing sign-in or
   role check, unsafe paths, injected HTML, SQL or shell, a fetch of an
   address a client typed, secrets in logs, unverified webhooks.
3. Time zones (Asia/Dubai), month maths, money and rounding, Arabic and
   English paths, limits that make no sense (4za: take them out).
4. A test that passes without testing its claim, dead code, a stub or
   placeholder in a real path, a rule in the text with no code.
5. Upgrades worth making: only those with a clear gain for the owner's
   customers, speed, cost or safety. Report them; do not build them.

## Do

- For each bug: a failing test first, then the smallest fix at its
  cause, then the test passes. Put tests beside the scope's own, in a
  file named `audit-<area>.test.*`.
- Do not refactor for taste. Do not weaken, skip or delete a test.
- A test that is out of date with a rule in force is brought to the
  rule, and the report says which rule.
- A fault outside your scope: report it, do not touch it.
- Lines at most 80 characters; new files under 300 lines.
- UAE only (4fq). No claim of compliance anywhere. British spelling.
- No paid call, no deploy, no message to a real person, no change to
  live services. Model steps are recorded stand-ins in tests.
- Never delete a folder; use fresh ones.

The repository is public. Never write a weakness into a pushed file, a
commit message or a test name: commit messages say what now holds
("Check the owner of a file before it is read"), not how it was open.

## Prove

Run the touched packages' whole test suites, `tsc --noEmit` in each,
and `node tools/check-lines.mjs`. For tools, run the touched tests with
`node --import tsx --test`. Then one live scenario of the scope with
the real code (4kg), its output added to
`docs/verification/audit-<scope id>.txt` (what ran and passed only).

## Finish

Commit and push early and often to the branch you were given, and to no
other. Open no pull request. Start no sub-session. Time limit: about
90 minutes; if the scope is not finished, push and say what is unread.

End with the report as your last message, as plain text (do not use a
message tool, it waits for a permission nobody gives):
- files read / files in scope, and anything unread;
- each bug: severity (critical, high, medium, low), file:line, what
  goes wrong and for whom, the fix, the test;
- faults outside the scope; upgrades, by impact;
- test counts before and after, typecheck, lines, live proof.
