# Learning curves and volume effects on unit cost

Verified: 2026-12-14

When does the tenth output cost less than the first? Wright found
that each doubling of total output cut labour time per unit by
about 20% in aircraft building [S10407]. The effect needs people
or process that learn, and a fixed cost that spreads.

## Where it applies, where it does not

| Cost line | Falls with volume? | Why |
| --- | --- | --- |
| API per token, per second, per image | No | metered, same rate each call |
| Retries and rejects | Yes, over months | prompts and checks improve |
| Setup: kit, prompt pack, references | Yes | fixed, spread over posts |
| Print runs | Yes, by quantity | [print](../g5/print-runs-and-wastage.md) |
| Plan credits | Yes, higher tier | [prices](generation-pricing-per-vendor.md) |

The agent never discounts a metered rate for volume unless the
vendor's page shows a tier. What falls is the repeat and reject
rate, and the setup share.

## The formula

Cost of unit n = first-unit cost x n^(log2 r), where r is the rate:
an 80% curve means each doubling leaves 80% of the previous unit
cost. `unitCost(first, rate, n)` in `scripts/cost-simulate.mjs` runs
it; its test shows an 80% curve gives 80 at the second unit and 64
at the fourth.

## Rule, start, depart, trap

- Rule: apply a curve only to the labour-like part (retries,
  edits), not to metered calls.
- Start: 90% for a repeated format with a locked prompt pack
  [judgment]; the bias log supplies the real rate
  ([calibration](estimate-calibration.md)).
- Depart: reset after a model change.
- Trap: pricing period 6 at period-6 cost for a six-period package: the
  early months cost more. Price the average, or the client pays the
  learning in the first months and the agency loses them.

## Worked

First reel costs 4 text-and-edit runs at USD 0.90 a run = USD 3.60
of reject-prone work. At a 90% curve the 8th reel costs 3.60 x
8^(log2 0.9) = USD 2.62. Average over 8 reels: about USD 2.96, so
the package is priced from USD 2.96, not 3.60 or 2.62.

## Choosing

- Fits: a repeated format over 3 or more months. Does not fit: one-
  off pieces or a changing model mix.
- Near alternative: flat unit cost. Right for the first quote of a
  new service; replace it once the log shows a rate.
