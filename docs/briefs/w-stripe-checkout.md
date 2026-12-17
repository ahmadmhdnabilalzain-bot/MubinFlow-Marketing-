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


# w-stripe-checkout: bills in the trade licence name, AED only

Read also LEDGER 4mf, 4j (no VAT line), 4lt (payment by order) and
lab/lead-stripe-sandbox/README.md (a real sandbox payment the lead
ran: checkout made, paid with the test card, the real event parsed by
`eventOf`).

## Goal

In packages/pay-stripe/src/index.ts, `sessionForm` and the adapter:

1. Ask Stripe for an invoice for every paid order:
   `invoice_creation[enabled]=true`, and on that invoice a custom
   field and footer naming the seller exactly "quotesdone
   technologies", Dubai DET licence 1633275, with MubinFlow as the
   product. Values live in one constant set (seller name, licence),
   not scattered; no tax line (4j).
2. Line names start "MubinFlow - " and then the service name.
3. `adaptive_pricing[enabled]=false`: the client pays in AED, so the
   order's margin is known in AED (4lt).
4. `payment_intent_data[statement_descriptor_suffix]=MUBINFLOW`.
5. The order id stays in `client_reference_id` and in metadata; add
   `metadata[order]` as well as `metadata[period]` and have `eventOf`
   prefer `order` (keep `period` working for events already made).
6. After a paid event, keep the Stripe invoice id and its hosted URL
   on the sign-up order so the client job page and the operator can
   open the invoice. Find where the paid event is applied
   (packages/signup) and add it there.

Field names: check each against Stripe's API reference (the
checkout sessions create page) and cite the page in the file header,
as the file already does.

## Tests

Form-level tests for each field; `eventOf` with `order` and with only
`period`; the invoice id kept on the order. A planted fault for each
of 1-6, recorded in lab/w-stripe-checkout/faults.txt.

## Live run

You have no Stripe key in this container, and none will be given.
Write `lab/w-stripe-checkout/form.txt`: the exact form `sessionForm`
produces for a realistic website order (AED 1,500, one line). The
lead sends it to Stripe's sandbox, pays it and feeds the event back
through `eventOf`; say in the report that this step is the lead's.

## Out of scope

The webhook route, apps/web pages other than showing the invoice
link, the council, the chart, domain-connect.

Budget: no paid model calls needed. Branch: claude/w-stripe-checkout.
