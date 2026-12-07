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
   fits only some scenarios.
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
budget; scenarios are not all optimistic.

## Failure modes

- One scenario presented as a forecast.
- Platform ROAS used as the conversion rate. Detect: revenue in model
  exceeds the client's records.
- Ignoring that CPC rises as spend scales. Fix: add a spend-elasticity
  note; assume diminishing returns beyond 1.5 times current spend.
  [judgment]
- Forecasting retention without a cohort. Fix: label as assumed.

## Effort

One day for the first model, half a day to revise.
