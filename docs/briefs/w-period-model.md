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

# Unit: w-period-model (no monthly plans, in the data model)

## Why
LEDGER 4nr: the owner sells no monthly plans; a plan is a period the
client chooses, not a month. w-pay-hold-monthly removed the offer
surfaces and the order gate fallback; its debt row in
`org/ledger-debt.json` (id 4nr) lists what is left.

## Goal and done-when
1. The sign-up order (`packages/signup/src/flow.ts`) is keyed by a
   period (start, end, length in days), not by month.
2. The orchestrator month gate and plan sizing
   (`packages/marketing/src/marketing/services/pay-month.ts` and its
   callers) work on that period; rename away from "month" where the
   name carries the rule.
3. Costing and the sales pack text say period, not month (grep the
   packs under `skills/` for "per month", "monthly", "a month";
   leave only uses that are not about our plan, e.g. a client metric).
4. A test fails if a plan, order or price row is keyed by month again,
   with a planted fault. Update the 4nr map row to enforced and remove
   its debt row only if all of this holds.
Live run: sign-up to paid order to plan sizing on the in-memory
provider with a 45-day period; file the output.

## Out of scope
Prices (owner), payment providers.

Branch: `claude/w-period-model`.
