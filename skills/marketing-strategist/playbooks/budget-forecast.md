# Playbook: budget and forecast model

Verified: 2026-12-14 (Google Ads help pages on impression share, Quality
Score and Keyword Planner read that day [S15702][S15703][S13532]).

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
4b. **Three cases and a ranked table.** Low, base, high with a
   ranked table; never a base and a naive case only.
   1. Each input gets a pessimistic and an optimistic end, with its
      basis (account history, tool range, benchmark). A cost input's
      pessimistic end is the higher number.
   2. Three cases: all pessimistic, base, all optimistic.
   3. Move one input at a time to each end; rank by the swing in the
      main output. See
      [Sensitivity](../frameworks/decide-under-uncertainty.md).
   4. Name the top two inputs to test first, and any input that
      flips the decision.
   5. Say which case the budget survives: the cases whose output
      meets the target.
   Run it: `node scripts/sensitivity.mjs model.json` (formula,
   inputs, target; prints the cases, the ranked swings and what
   survives). Done when the three cases and the ranked table sit
   side by side and the top two inputs are named. Low, base, high
   answers "how sure are we": the range and the input that decides
   it. Worked case:
   [Tamr Meal Box](../examples/forecast-gates-tamr-meal-box.md).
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
6c. **Ceiling from life value.** When life value comes in two
   versions (net of returns or not, an early or a later cohort),
   work the ceiling for each.
   1. Ceiling = life contribution per customer over the target ratio,
      once per version. Cap at the lower of the two until a cohort
      read settles which holds.
   2. State today's cost, the gap to the cap, payback in months
      (cost per customer over monthly contribution) and the action.
   3. In a cut or a pause, show first-order return and life-value
      return side by side against break-even: a line below it on the
      first order may clear it over life
      ([cuts](../frameworks/incrementality-and-budget-cuts.md)).
   Done when both ceilings, the cap, the gap, payback and the action
   are written, and any cut shows both returns. [judgment]
7. **Find the binding constraint.** Is it budget, capacity, conversion or
   creative? State it with the number. Done when the plan names what,
   if relaxed, lifts results most.
8. **Set decision triggers.** Write the numbers at which spend rises,
   holds or stops (for example scale if cost per customer is below target
   for two consecutive weeks with 30 or more conversions). Done when the
   triggers are in the roadmap.
9. **Release by gate.** A seasonal budget is set on the plan and
   the seasonality index, never on an announcement or a rival's
   move. Hold part (a reserve, 15 to 25 per cent [judgment]) and
   release it by gate. Each gate has four fields: signal,
   threshold, date and owner. Add weekly bands per metric: green,
   amber, red, set from about twice the weekly standard error (see
   [seasonality](../frameworks/seasonality-planning.md)), with the
   action for each. Done when every gate and band is in the
   roadmap with its owner and an action.
10. **Effective date against the peak calendar.** A change shows up
   after a lag. Read the lag from the client's own series (the last
   change of this line and how many days passed before the metric
   moved); effect date = start + lag. List gifting, festival and
   sale dates after it (Ramadan, Eid, the sale peaks; dates are
   estimates until announced, [uae-market](../../uae-market/SKILL.md)).
   Move the start so the effect never lands on a peak. Where a
   feeder line shrinks, the pool of the line it feeds shrinks after
   the lag: write the rule that sets that line's budget and
   frequency cap from the pool
   ([dependency chain](../frameworks/incrementality-and-budget-cuts.md)).
   Done when each change shows start, lag, effect date and the
   nearest peak, and none lands on one.

## Pricing the search part: what the platform numbers mean

- Keyword Planner gives searches and bid ranges, and its forecast
  depends on your bid, budget, ad quality and landing page: it is a
  price check, not a promise [S13532].
- Impression share is impressions over eligible impressions, estimated
  from your targeting, approvals and quality; it counts auctions where
  you were competitive, not every auction [S15702]. Use it to size
  headroom: a campaign at 40 per cent share has room to grow only if
  the cost per customer at the margin still fits the allowable CPA
  ([marginal returns](
  ../../performance-lead/frameworks/marginal-returns.md)).
- A dash for impression share or Quality Score means low traffic or a
  new keyword, and data can take 24 to 48 hours to fill [S15702]. Do not
  read it as zero.
- Search partners are left out of impression share data [S15702].
- Quality Score (1 to 10, keyword level) is a diagnostic, not a
  performance target and not an auction input; it is built from expected
  click-through rate, ad relevance and landing page experience, each
  compared with other advertisers on the same searches over 90 days
  [S15703]. Never put "raise Quality Score" in a forecast as a lever;
  put the landing page and ad fixes that move its parts.

## Choosing

- Account with 6+ months of history: cost per click, click rate and
  conversion from the account; ranges from the last two quarters.
  Does not fit: a tool estimate, which ignores the account's quality.
- New account, search-led: Keyword Planner bid ranges, the pessimistic
  end at the top-of-page high bid; flag every rate as untested.
  Near alternative: a two-week costed test before the budget is final.
- Local service with a capacity cap: forecast to capacity, not to
  demand, and say where the cap binds.
- Peak season: the seasonal index on volume and a higher cost per click
  in the peak weeks; see [peak budget](../frameworks/forecast-peak-budget.md).
- No conversion history at all: forecast to qualified leads only, not
  revenue, and say that revenue is an assumption.

## More traps

- A forecast built on impression share of 100 per cent as the target.
- One cost per click for the whole year; auctions move with season.
- Margin and VAT bases mixed in one column (see
  [unit economics](../../performance-lead/frameworks/unit-economics.md)).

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
Three cases and a ranked table are present; every reserve has a gate
and every change an effect date clear of the peaks.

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
