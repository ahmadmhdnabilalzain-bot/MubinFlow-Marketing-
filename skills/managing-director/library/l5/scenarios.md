# Scenario planning and stress tests for the agency

Verified: 2026-12-14

Read before the annual plan, when one client is over 30 percent of
billings, when a platform or model change is announced, or when the
bank asks "what if". Scenarios change how leaders think about the
outside world before they choose a strategy; they are not forecasts
[S9414]. Critics note the method is subjective, so tie each scenario
to numbers and a trigger [S9414].

## Rule

Choose 4 to 6 downside cases that would hurt, run each through the
cash and margin model, name the early sign (the trigger) that tells you
it has started, and pre-agree one response per case. Test against a
floor: cash must stay above 1.5 months of fixed cost and model cost
[judgment; set by the managing director in the risk budget].

## The standard cases

1. Loss of the largest client (month 4).
2. Loss of the top two in a quarter.
3. A model or tool price rise of 40 percent from month 2 (also
   covers a vendor switch; see
   [AI agency pricing](../../frameworks/ai-agency-pricing.md)).
4. The payment service holds or delays payouts across the book.
5. A platform change that cuts a service's value (a channel's
   reach drops, an ad format closes). Use the platform's own notice
   as the trigger.
6. A key person leaves
   ([org design](../../playbooks/org-design-and-succession.md)).
7. A regulatory change that adds cost (read the official UAE
   source of the day; the agency's adviser confirms).

## Method (a half day)

1. List the drivers the agency cannot control: client budgets,
   platform rules, model prices, rules, rivals ([rival watch](rival-watch.md)).
2. Pick the 4 to 6 cases above that fit this agency.
3. For each: the trigger, the size, the month it starts.
4. Run the model. Pack script: `scripts/scenario-stress.mjs` takes
   cash, clients' monthly billing, fixed cost, variable share, model
   cost and the cases. It prints the lowest cash, the month cash
   runs out, and whether it falls under the floor. It models receipts
   and costs, not tax, VAT or media pass-through: put those in the
   [13-week cash model](../g12/cash-model.md) when a case is serious.
5. For each case below the floor: one response with a date. For
   example: "if client A gives notice, freeze the two open hires the
   same day, ask three others for early renewal, draw on an
   overdraft the owner has opened" [judgment].
6. Decide the early warning: a monthly line in the
   [agency scorecard](../../templates/agency-scorecard.md) showing
   top-client share and unconfirmed payments.
7. Revisit twice a year, and when a trigger fires.

## Reading results

- A case that never breaches the floor: no action; do not
  over-insure.
- A case that breaches after month 9: watch the trigger.
- Breach inside month 6: act now (cut concentration, raise cash
  reserve, cut cost).
- One case with no response: not finished.

See [the example](l5-example-scenarios.md).

## Traps

- Forecasts disguised as scenarios ("the likely case").
- Scenarios with no numbers.
- Equal-sized cases; the point is where the agency breaks first.
- Responses that rely on the same cash, e.g. the overdraft used
  in three cases at once.
- Running it once and never reopening.

## Choosing

Fits: concentration risk, funding or hiring choices, bank or investor
questions. Does not fit: choosing a niche (use the
[strategy test](strategy-test.md)); a live crisis (use the
[risk register](../../frameworks/risk-register.md) and continuity
actions). Near alternative: one "worst case" figure. Why not: one case
hides which cause breaks the agency first and which response works.
Near alternative: Monte Carlo simulation. Why not: it needs
distributions the agency does not have; five named cases with
triggers are enough and can be explained to a bank.
