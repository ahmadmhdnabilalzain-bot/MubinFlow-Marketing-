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

# Unit: payment and margin by order (LEDGER 4lt, 4lo, 4la)

## Done when
1. An order id on every sale: signup order (packages/signup order.ts,
   pay.ts, invoice.ts) and agency orders; a monthly plan is one order
   per month. Contract type `MarketingOrderId` if none exists.
2. Pay gate by order: `packages/engine/src/marketing/pay-gate.ts`
   gains an order verdict (`orderPaid`); website-build's `needsPaid`
   (from w-order-wiring, now on the base) reads the job's order.
   Keep the monthly path working for monthly plans by mapping a month
   to its order. Tests: build refused when that order is unpaid, runs
   when paid; another order's payment does not count.
3. Cost lines carry the order: cost entries (MarketingCostEntry) and
   the metered gateway records (tools/lib/usage.mjs usage.jsonl per
   job, 4la) carry the order id; a job belongs to one order.
4. Margin by order: extend `agency-margin.ts` with per-order rows:
   price, each cost line by kind (models, pictures, video, voice,
   hosting, other), total cost, margin and per cent; costs with no
   order listed as unassigned. A report the operator page can show
   (apps/web operator area: one small page or section listing orders
   with margin), and a CLI `tools/order-margin.mjs <order>`.
5. Tests with planted faults; live run: a website order walked from
   pick to paid to build with the real metered usage file of an
   internal job, then its margin printed. No paid call needed.

## Out of scope
runner, intake chat, council, site-deploy, lifecycle needs.
