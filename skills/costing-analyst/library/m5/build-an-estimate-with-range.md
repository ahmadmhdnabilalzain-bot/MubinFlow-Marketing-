# Playbook: build an estimate with a class and a range

Verified: 2026-12-14

## When to use, and when not

Use when an inquiry or a package ask needs a figure before every
count is known, and for any sheet with two or more uncertain lines.
Do not use for a signed price on a fully counted, fully quoted sheet:
that is [estimate a package](../../playbooks/estimate-a-package.md).

## Brief to hand-in

Brief: the ask (posts, films, languages, months), what is known.
Hand-in: one page: class, counted sheet, cost range, open
assumptions, validity.

## Steps

1. Class the ask ([classes](estimate-classes.md)). Class 5 or 4 stops
   at step 3 and the reply is a cost range, never a price.
2. Pull 3 or more rows from the store
   ([analogy](analogy-and-parametric.md)); median unit rate x the
   driver; low and high from the extreme rows.
3. Count the sheet from the rate card
   ([method](../../frameworks/method-and-formula.md)): runs, retries,
   generation lines, each with its date and source. Check the
   store figure against it; a gap above 15% is queried.
4. Give each uncertain line low, likely, high
   ([simulation](cost-simulation.md)); group linked lines.
5. Apply by reading `scripts/cost-simulate.mjs sheet.json`; keep the P50 and
   P80.
6. Rebuild the cost with `rebuildSheet` and compare it with the
   spreadsheet ([model craft](model-craft-and-documents.md)).
7. Set the P80 beside the counted total; if it is more than 20%
   above (the variance flag line, [judgment]), find the wide line and
   re-count it. No price or margin is worked (4qq, 4qy).
8. Apply the [calibration](estimate-calibration.md) factor for any
   service with 3 months of actuals.
9. Write validity and lapse
   ([validity](quote-validity-and-new-orders.md)); list every
   `[unverified]` rate and any foreign-vendor VAT treatment
   ([VAT](fx-and-foreign-vendor-vat.md)).
10. No price on the sheet, no contingency line, no discount
    ([price rule](../../frameworks/price-rule.md)).

## Quality gate

- Class and range stated; the high side wider than the low.
- Every rate dated; no row older than 30 days.
- The script and the spreadsheet agree to the fils.
- Assumptions listed, validity dated.
- A reader sees what is a range and what is a count.

## Choosing

- Range with class: fits an inquiry and a new service. A counted
  sheet alone: fits a repeat package with 3 months of actuals.
- Near alternative: three tiers at three prices. Not chosen: pricing
  is parked ([ladder](pricing-strategy-methods.md)).
