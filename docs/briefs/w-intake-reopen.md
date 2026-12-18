ROLE: WORKER

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch from `claude/keen-hawking-l3f8cw`; push only to the branch in
your start message. No pull request. No sub-sessions.

Lines at most 80 chars, files about 300 lines, functions about 30.
British spelling, UAE only, no compliance or regulator claims, no
client names. Exports in packages start with marketing/Marketing/
MARKETING_. Paid model calls only through `tools/lib/claude-ask.mjs`
or `tools/lib/usage.mjs`, Claude only (LEDGER 4na), no Gemini text.
Every rule you add has a test that fails when the rule breaks: plant
the fault, see it fail, remove it, see it pass, and say so in the
report. File a live run (real tool, realistic case, today) in
`lab/<your-branch-name>/` (LEDGER 4kg).

Checks: `pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`npx vitest run` in each package changed, `node --test
tools/*.test.mjs`, `npm run -s check:a`, `npm run -s gen:check` (fix:
`npm run gen`), `node tools/check-lines.mjs`.

If the brief is wrong or a needed file is out of scope, stop that
part and say so in the report. Do not ask the owner.
Report: branch and commit, what now works, checks and planted
faults, live run output path, cost, what is left.

Time limit: 6 hours.
Before reporting, run `node --test tools/reference-consumers.test.mjs`:
any new tool or export that makes or judges with a model must call
`ensureReferences` / `marketingEnsureReferences` first and be listed in
`org/reference-consumers.json` (LEDGER 4ny).

# Unit: w-intake-reopen (in-session worker; the lead commits)

## Goal
A client who has confirmed the deliverable list can still change it
before work starts, through a coded door. Today the chat refuses any
turn after confirmation ("closed", intake-chat.ts:176) and the order
has no way to take a new signed intake. Found live: the owner added a
liked site (horizonx.so) after typing "Confirmed" on mubinflow-ae-site.

## Done when
1. The intake chat has `reopen(client, reason)`. Allowed when status
   is confirmed or handed over/signed. It sets the chat back to open,
   clears the confirmation and the deliverables' confirmedAt/sha,
   marks any signed intake file as superseded (kept, never deleted),
   and records the reopening (time, reason) in the chat history.
   After reopen, `reply`/`upload` work again, the agent reads the
   list back, and the client must type the confirm word again before
   `handOver` signs a new intake. Refused (coded refusal) for an
   unknown chat or one that was never confirmed.
2. `tools/visual-flow.mjs` gets `reintake <order.json> --intake
   <signed>`: replaces the order's signed intake (and the benchmarks
   init takes from it) with the newly signed one. Allowed only while
   the order's next step is still the first step after init (nothing
   recorded beyond init); refused otherwise with a coded reason. It
   checks the new intake with the same checks init uses
   (signedIntakeProblems etc.) and keeps the old one as superseded in
   the job folder, logged in the order's history.
3. Wherever the chat's methods are exposed to the worker's driver
   (the runner/tool host that calls start/reply/upload/confirm/
   handOver), `reopen` is exposed the same way.
4. Tests for each rule with planted faults (reopen on an unconfirmed
   chat refused; reply after reopen works; handOver without a new
   confirm refused; reintake after a later step refused; old intake
   kept as superseded).

## Scope
In: packages/marketing intake-chat*.ts and their tests, the runner or
tool host file that exposes the chat, tools/visual-flow.mjs and its
lib/test files. Out: org/, skills/, LEDGER.md, HANDOVER.md, jobs/.

## Do not commit. Report to the lead in your final message.
