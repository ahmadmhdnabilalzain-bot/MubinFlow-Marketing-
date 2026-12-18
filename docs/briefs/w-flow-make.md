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

# Unit: w-flow-make (full worker session)

## Goal
A file order (`tools/visual-flow.mjs`) can have its agent products
made by the agents themselves, through a coded command. Found live on
mubinflow-ae-site: `council --preflight` refuses "no business read",
"client-brief is not signed off", "assessment-website is not signed
off", and no coded path makes those for a file order. The flow only
records; the agents run only through packages/runner createRunner
against a product store, and nothing carries their output into
jobs/<order>/order.json. Hand-writing them or a one-off lab driver is
a side door (LEDGER 4lc) and is not acceptable.

## Done when
1. `node tools/visual-flow.mjs make <order.json> <artifact>
   [--job-number <n>]` runs the producing role's agent for that
   artifact (role from org/lifecycle/*.json and the roster) via
   packages/runner `createRunner`, with a product store kept on disk
   in the order's job folder (not in memory), fed the order's signed
   intake and the order's earlier records and docs. At least:
   business read (LEDGER 4jz), client-brief, assessment-website: the
   three the council preflight needs. Any other agent-made artifact
   that the lifecycle lists before council-record works the same way
   or is refused with a coded reason naming it.
2. The output is filed through the same record path `step` uses
   (record + doc, history entry, usage metered under the order's job
   number through tools/lib/usage.mjs). The business read lands
   where `init --read` puts it, allowed only when the order has none.
3. Artifacts that need the client's approval (client-brief:
   clientApproval always) are filed as awaiting sign-off. The client's
   sign-off is recorded only from a typed confirm word, the same
   rule as the intake confirm (org/intake confirmWords), with a
   coded refusal otherwise; reuse the existing `step` sign-off record
   if it fits, or add `signoff <order> <artifact> --typed <word>`.
   Never self-signed by an agent or the operator.
4. Model calls go through the existing doors only (Claude only, 4na;
   assertJudgingOpen / ensureReferences where the role makes or judges
   visuals, 4ny, and listed in org/reference-consumers.json if so).
5. `council --preflight` then passes for an order where these were
   made and signed, and still refuses when any is missing.
6. Tests with planted faults for each rule (make refused for an
   unknown artifact; read refused when one exists; sign-off refused
   without the typed word; preflight refuses a missing product).
7. Live run: a realistic fictional UAE order in
   `lab/w-flow-make/` (not mubinflow-ae-site), make all three,
   sign off the brief with the typed word, preflight passes. File the
   output and the cost.

## Scope and overlap
`tools/visual-flow.mjs` is at 300 lines and another unit is adding a
`reintake` command to it now. Put your code in new files
(e.g. tools/lib/visual-flow-make.mjs and its test) and add only the
dispatch line(s) to visual-flow.mjs. Merge `origin/claude/keen-hawking-
l3f8cw` before your final checks and resolve any conflict there.
In: tools/visual-flow.mjs (dispatch only), new tools/lib files and
tests, packages/runner only if a small export is missing (say so).
Out: org/lifecycle content, skills/, LEDGER.md, HANDOVER.md, jobs/.
Time limit: 4 hours. Report on finishing and on any block.
