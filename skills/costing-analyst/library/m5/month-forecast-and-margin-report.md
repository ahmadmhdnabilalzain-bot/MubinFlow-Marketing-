# Playbook: forecast the month, flag the odd run, report the margin

Verified: 2026-12-14

## When to use, and when not

Use at day 10 and day 20 of each month and at close. Do not use to
change a price: the report goes to the Managing Director; the owner
decides ([price rule](../../frameworks/price-rule.md)).

## Brief to hand-in

Brief: the month, the clients, the sheets (with their card dates),
the run log, the vendor bills. Hand-in: the one-page margin bridge,
the forecast table, the flag list.

## Steps

1. Put actuals on one basis: USD then AED, same month and client,
   shared lines at their share
   ([split](../../frameworks/variance-split.md)).
2. Forecast per client with the phased method
   ([forecast](forecast-and-anomalies.md)); mark amber above 1.10 at
   day 10, red above 1.20 at day 20.
3. Run `flagAnomalies` on each client's day-cost series and on each
   kind of run; mark planned one-offs first.
4. Triage each flag: cause, route stopped or sheet re-counted,
   owner.
5. At close, split the month: volume, yield, rate, usage, mix, one-
   offs ([standard costing](standard-costing-and-mix.md)).
6. Build the bridge ([bridge](margin-bridge-and-dashboards.md)); the
   parts sum to the actual minus the sheet cost.
7. Update the [bias log](estimate-calibration.md) and the
   [price-change log](ai-model-pricing-rules.md); list rates that
   moved 10% or more.
8. Report: what changed, what it means, what is next, and which
   decision is the owner's.

## Quality gate

- Parts add to the total variance to the fil.
- Each flag has a cause and an owner, or says "cause unknown".
- No explanation is a word; each is a part and a driver.
- Margin figure states its cost basis (actual, USD at 3.6725).

## Choosing

- Day-10 and day-20 forecast: fits any month with a phased plan.
  Close-only reporting: fits a one-off package.
- Near alternative: a weekly forecast. Fits a film-heavy month; the
  cost is more reading, so use it only when a client is amber.
