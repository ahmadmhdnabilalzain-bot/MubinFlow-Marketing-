ROLE: WORKER

# FIX-ONCE: one key, one plan, in every connector ledger (LEDGER 4vd)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

Goal. A review of connect-snapchat and connect-linkedin found this bug
in their `once` (ledger.ts): while a call runs under a key, any later
call with the same key gets the running call's answer without its plan
being compared. Two different plans under one key at once: the second
caller is told its plan was made and gets the first plan's result. The
fix there (now merged; read it first) keeps the running call's shape in
a WeakMap and answers a different shape with idempotency-conflict.
See packages/connect-snapchat/src/ledger.ts and its test
packages/connect-snapchat/tests/review-ads-write.test.ts.

In scope (only these files and their tests):
- packages/connect-{crm,email,whatsapp}/src/once.ts and ledger.ts
- packages/connect-{gbp,meta,threads,youtube,pinterest,tiktok,x}/src/
  ledger.ts
For each: read it; if the bug is there, write a failing test first
(tests/review-once.test.ts in that package), then fix at the cause the
same way. If a package does not have the bug, say so and why.

Out of scope: ads-write.ts files (another unit), connect-snapchat and
connect-linkedin (done), any shared new package (no new dependency).

Done when: every listed ledger either has the fix with a failing-first
test, or a stated reason it is safe; vitest passes in every touched
package (all files); tsc --noEmit is clean in each; node
tools/check-lines.mjs is ok. Live proof (4kg): for each fixed package,
run its existing scripted-door proof plus one run of two plans at once
under one key; append the outputs to docs/verification/fix-once.txt.

Branch `claude/fix-once`, based on `claude/magical-wright-yhgtbn`;
push there only; no pull request. Time limit 60 minutes. Report by
send_message to the lead: per package, bug or not, test name, test
counts before and after.
