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

# Unit: UGC payment held, not refunded; no monthly plans (4nq, 4nr)

## Part 1: 4nq UGC hold, capture, void
The client posts one open UGC request with criteria to all matching
creators. Payment is authorised (held), not captured, while the
request is open; captured when a creator accepts; voided if none
accepts by the deadline (a void is not a refund; 4no has no
exception). A creator who accepts and then stays silent 3 working
days is warned or banned (4gb) and the request reopens under the same
deadline rule. In scope: `packages/contract`, `packages/marketing`
(UGC request service and states), the payment ports, `packages/
pay-telr` and `packages/pay-stripe` adapters (check each provider's
authorise, capture and void support from its official documents and
the code; where a provider cannot hold, the request is refused on
that provider with a clear reason, never charged and refunded),
`skills/account-manager` text. Tests for each state and each
provider; planted faults.

## Part 2: 4nr no monthly plans
We sell per job and our packages only; no monthly plan,
subscription or month-to-month contract. Change every code path,
price row shape, term, pack text and page that offers or assumes a
monthly plan (4lt "a monthly plan is one order per month", the
paid-month pay gate, plan sizing per month, signup choices) to per
job and package. Prices stay as they are in `org/prices.json` (the
owner decides prices after measuring costs, 4nr): change shapes and
words, not figures. A test fails on any monthly offer in code, terms,
packs or pages (search words: monthly, per month, subscription,
month-to-month, and the Arabic forms). Map 4nq and 4nr in
`org/ledger-map/` and remove their debt rows (by text, never
reformat the file).

Live run for each part (4kg): a realistic made-up case through the
real services; no real money moves (provider sandboxes or recorded
forms only).
