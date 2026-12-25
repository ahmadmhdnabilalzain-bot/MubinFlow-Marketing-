ROLE: WORKER

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch from `claude/keen-hawking-l3f8cw`; push only to the branch in
your start message. No pull request. Time limit: 4 hours.

Read LEDGER 4lm, 4lo, 4lc, 4kg, 4fq, 4kl first. The ledger is what
the owner wants; your job is to make the code do it. Agents decide
content; code enforces order and gates. Every rule you add has a
test that fails when the rule breaks: plant the fault, record the
failure, remove it, see it pass. File proofs and a live run (real
tool, realistic case, same day) in `lab/<branch-name>/`. Paid calls
only through `tools/lib/usage.mjs`, internal job, cap given below.
Lines at most 80 chars, files about 300 lines, functions about 30.
British spelling, UAE only, no compliance or regulator claims, no
client names. Exports in packages start with marketing/Marketing/
MARKETING_.

Checks: `pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`npx vitest run` in each package changed (apps/web: add
`--exclude "tests/e2e/**"`), `node --test tools/*.test.mjs`,
`npm run -s check:a`, `npm run -s gen:check` (fix: `npm run gen`),
`node tools/check-lines.mjs`, validate-pack for any pack changed.

If the brief is wrong or a needed file is out of scope, stop that
part and say so in the report. Do not ask the owner.
Report: branch and commit, what now works, tests and planted
faults, live run output path, cost, what is left.


# w-price-truth: no price is ever cost times a multiplier (LEDGER 4ml)

The owner cancelled cost x5 (4ch) and cost x20 (4gr) long ago; the
code still carries them. Prices are only: the owner's fixed AED table
(`MARKETING_FIXED_PRICES` in
`packages/engine/src/marketing/proposal-price.ts`, 4hj, 4ho, 4hq and
later), and outside talent at their price plus 20% (4hp). Cost is
still worked out, to show the margin and flag a cost above half the
price (4hj, 4ho), never to set a price.

## Goals

1. Remove `MARKETING_PROPOSAL_MULTIPLIER` and every path where a price
   is cost times a number: the proposal fallback for items not in the
   table, the operator/settings `multiplier`
   (`packages/marketing/src/marketing/services/billing*.ts`,
   `toolhost-prices.ts`, `plan-sizing.ts`, `meter-types.ts`,
   `packages/host-prod/src/operator.ts`, `packages/engine/src/
   marketing/{plan-size,cost-parts,service-rules,expectation}.ts`,
   the contracts in `packages/contract/src/marketing-product-*.ts`).
   An item not in the table and not outside talent is refused with
   "no price: the owner sets it" (code `no-price`); nothing guesses.
   Keep cost fields and the margin flag. Grep `multiplier`; files
   where the word means something else (studio fonts, edit grade)
   stay as they are.
2. `marketingChangeOrderPrice` in
   `packages/engine/src/marketing/proposal-change.ts`: the change
   order (4ea) price is open, owner's. It takes the price in fils from
   the caller (refuse missing or 0) and still reports cost and margin.
   Worker w-adjust-guide owns `job-change-order.ts`; do not edit it.
3. Words: every pack, agent, playbook, template and org file that tells
   an agent to price by "x5", "times five" or "x 20" is rewritten to
   the fixed table and 4hp. Example files in packs that show such a
   sum are corrected. Leave LEDGER.md as history.
4. A guard test (map it in `org/ledger-map/` under 4ml): fails if code
   in packages/*/src or tools exports a price multiplier or computes a
   price from cost times a constant, and if packs/agents/org text says
   price is cost times a number. Plant each, see it fail, remove it.
5. Live proof, same day: the real project manager and account manager
   quote one realistic case (a salon: website plus logo plus social
   package 1) end to end through the coded flow; the quote shows the
   fixed prices, cost and margin, and no multiplier. File it under
   `lab/w-price-truth/`. Budget USD 1.

## Out of scope

The fixed prices themselves (owner's), the change-order UI, Gemini
model choice.
