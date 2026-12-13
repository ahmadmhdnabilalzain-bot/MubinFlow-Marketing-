# Playbook: budget and forecast model

Feeds `marketing-strategy`; the Performance Lead's
`budget-allocation` builds on it.

## Trigger

Targets are set; before the channel plan is final; each quarterly reset.

## Inputs

Artifacts consumed: `client-brief`, `measurement-plan` v1,
`research-dossier`. The Performance Lead's `budget-allocation` follows
this forecast.

Revenue or booking target, average value, margin, baseline funnel rates,
benchmark ranges, capacity, seasonality index.

## Steps

1. **Start from the target.** Convert it to customers needed per month:
   target revenue divided by average first-order value (add repeat
   revenue separately). Done when the customer count is stated per month
   and per channel group.
2. **Walk the funnel backwards.** Customers needed, divided by close or
   booking rate, gives qualified leads; divided by lead qualification
   rate gives leads; divided by landing-page conversion gives visits;
   divided by click-through rate gives impressions. Use a spreadsheet
   with one column per stage and one row per scenario. Done when every
   rate has a source and a grade.
3. **Price the funnel.** Multiply visits by cost per click and
   impressions by CPM from the best available source (account history,
   then tool estimates, then benchmark with a wide range). Done when
   the model outputs spend per month and cost per customer.
4. **Run three scenarios.** Pessimistic, base, optimistic: move the
   least certain rates (landing conversion, CPC, close rate) by the
   ranges in the sources, not all together. Done when the output shows
   spend, customers and cost per customer for each, and the budget
   fits only some scenarios. One cell selects the scenario and every
   output recomputes from it; no output is typed over.
4b. **Rank the sensitivities.** Move each input by the same share
   (10 per cent) and rank by effect on the main output; see
   [Sensitivity](../frameworks/decide-under-uncertainty.md). Done when
   the table names the top two inputs to test first. Low, base, high
   answers "how sure are we": the range and the input that decides it.
5. **Apply seasonality.** Multiply by the monthly index
   ([seasonality](../frameworks/seasonality-planning.md)) so spend follows
   demand and capacity. Done when the monthly plan sums to the budget.
6. **Compute payback on contribution.** Use the definitions and worked
   examples in the [measurement](../../measurement/SKILL.md) pack (its
   unit economics file): contribution per order is revenue less every
   cost that moves with the order, break-even return on ad spend is
   order value over contribution, and CAC payback in months is
   cost per customer over monthly contribution per customer. Gross
   margin is not used for break-even, target cost or payback. Done when
   break-even, target cost and payback appear next to each scenario.
6b. **End unit economics with a decision.** Give the ceiling cost per
   customer (contribution per customer over the target ratio), the gap
   to today's cost, the monthly cash effect of continuing at that gap
   (gap x customers a month), and the action: cap, fix, stop or test.
   Worked (made-up): a subscription box earns AED 62 contribution per
   customer a month, target ratio 3 to 1 over a 6-month life of
   AED 372; ceiling = 372 / 3 = AED 124. Today's cost AED 170: gap
   AED 46; at 400 customers a month, AED 18,400 a month of cash
   over the ceiling. Action: cap bids at AED 124 and test the
   cheapest channel first. Done when ceiling, gap, cash and action
   are written. [judgment]
7. **Find the binding constraint.** Is it budget, capacity, conversion or
   creative? State it with the number. Done when the plan names what,
   if relaxed, lifts results most.
8. **Set decision triggers.** Write the numbers at which spend rises,
   holds or stops (for example scale if cost per customer is below target
   for two consecutive weeks with 30 or more conversions). Done when the
   triggers are in the roadmap.

## Decision points

- A figure the client brief marks "Not known:" is no value, never 0
  and never a placeholder: do not compute with it, carry the "Not
  known:" and who is asked into your own document, and say what the
  work does meanwhile.
- Model needs rates you have no data for: use a range from the closest
  benchmark and call the first 60 days a calibration window; do not
  present a single number. [judgment]
- Base scenario misses the goal: report the gap and the cost to close it
  rather than stretching rates.
- High cash-on-delivery or no-show share: model orders net of
  refusals and no-shows, not gross orders.
- Marketing efficiency ratio (revenue over all marketing spend) is the
  client's measure: model it, and also contribution after cost of goods
  sold; ratio alone hides margin.

## Quality gate

A reader can change one input and see the output change; no cell
holds a pasted number without a source note; the totals match the
budget; scenarios are not all optimistic. One cell selects the
scenario; the file states how to recompute in two minutes (change
the cell, read the output tab); a ranked sensitivity table is on a
tab; flat or long-format files carry formulas as live formulas or
name the script that makes them. A calendar effect (a peak, Ramadan)
appears as a stated shift with its size, never hidden in a rate.

## Failure modes

- Model with no scenario cell or no ranked sensitivity table.

- One scenario presented as a forecast.
- Platform ROAS used as the conversion rate. Detect: revenue in model
  exceeds the client's records.
- Ignoring that CPC rises as spend scales. Fix: add a spend-elasticity
  note; assume diminishing returns beyond 1.5 times current spend.
  [judgment]
- Forecasting retention without a cohort. Fix: label as assumed.

## Effort

One day for the first model, half a day to revise.
