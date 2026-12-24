# Seasonal shape: budgets and targets across the UAE year

Verified: 2026-12-10

Use when a plan or forecast spans Ramadan, Eid, summer, National Day,
Dubai Shopping Festival or White Friday. The calendar facts live in
the [UAE market pack](../../uae-market/SKILL.md) (fixed and moving
calendar files); the cost effect is in the performance-lead pack
(seasonality and auction file); the local rules of thumb are in
[UAE angle](../uae.md). This file turns them into a budget shape.

## Method

1. Pull 12 months of daily data (spend, delivered results, cost per
   result) from the client's last year or the nearest account. Done when
   each peak week has a weekly index: week result divided by the median
   week [judgment].
2. Mark the windows with dates from the market pack; moving dates
   (Ramadan, Eid) are estimates until the moon sighting. White Friday
   and 11.11 dates are not confirmed in the pack: take them from the
   client's or the marketplace's own announcement, never assume.
3. Write the budget as a range per window, not a point
   ([plan](../playbooks/paid-media-plan.md)): low case holds this
   year's baseline, high case follows last year's index, capped by the
   signed monthly limit. Anything above the cap is prepared for
   release, not spent.
4. Set the target per window on break-even, not on last month
   ([break-even](break-even.md)): sale windows lower the margin, so
   recompute contribution with the discount before the sale starts.
5. Hold a test reserve of 10 to 15% outside peak weeks; do not test in
   the 7 days before a peak [judgment].
6. Write the stop rules per window: daily cap, refusal rate, stock.

## Windows and what a senior does

- **Ramadan** (about 8 Feb to 9 Mar 2027, estimate): schedule moves to
  after iftar and late evening; daytime service leads fall; gifting
  and food rise. Raise budgets two weeks before; reminder audiences;
  last ten days peak [UAE angle](../uae.md). Creative: Ramadan files
  of the creative-director; copy: copywriter seasonal playbook.
- **Eid**: gifting peak before; spend falls two weeks after as travel
  starts [judgment].
- **Summer** (April to September for cooling services): capacity binds,
  so a campaign must be able to slow down. Weekly budget rise of at
  most 20% with a cap tied to dispatcher capacity (Daleel build).
- **National Day** (2 and 3 December) and **Dubai Shopping Festival**
  (4 Dec 2026 to 17 Jan 2027): retail and tourism competition lifts
  Dubai auction cost [judgment]; start two weeks early at low bids to
  build audiences, then scale on delivered results.
- **White Friday and year-end sales**: demand compresses into days and
  every retailer raises bids at once. Order of work: confirm the
  discount and stock with the client, recompute break-even on sale
  contribution, build retargeting pools 14 days earlier, raise
  budgets for the days not the month, cap frequency, move cash on
  delivery orders to prepaid where the client allows, and read
  delivered orders (refusals rise in sales) [judgment].
- **After the peak**: step down within 3 days; keep the learning, not
  the budget.

## Decision points

- Index from last year is one year only: treat as a hint, widen the
  range.
- Cost per result rises 30% in a peak week but volume doubles: judge
  on marginal return, not average (performance-lead marginal returns
  file).
- Capacity or stock below the high case: cap there.

## Failure modes

- Scaling on platform return during a sale and counting orders later
  refused.
- Lowering targets to "keep volume" below break-even.
- No step-down, so the January account pays peak rates.
- Using moving dates as fixed.

## Worked example: Rimal Roastery

White Friday week. Order AED 138; sale at 20% off, goods and costs
unchanged: price AED 110.40, contribution AED 25.99 an order (138 - 27.6
= 110.4; 110.4 - 57.96 - 5.00 - 12 - 4 = 31.44, less 5.45 refusal cost
= 25.99). Break-even return = 110.40 / 25.99 = 4.25.
Normal-week target was 3.47, so the sale target is above 4.25, or the
sale loses money. The agent shows the founder this before the sale,
caps the daily budget, and reads delivered orders after 14 days.

## Peak-event bidding: watch, thresholds, rollback

Use for a 1 to 7 day Search event (a sale, National Day, White
Friday). The performance lead's peak-day command playbook covers a
signal that breaks mid-day; this is the plan that sits before it.

Before the event:
1. Seasonality adjustment, only for a short event. Google says use it
   only if you expect a major conversion-rate change, because Smart
   Bidding already manages seasonal events; it suits events of 1 to 7
   days and works less well past 14 days; it applies to Target CPA and
   Target ROAS Search, Shopping and Demand Gen campaigns [S4105].
   Size it from last year's conversion-rate index for the same window
   and enter the expected change itself, not a lower figure [S40502];
   for a new offer with no history, write the estimate and its basis.
   Done when the adjustment covers the event dates only.
2. Fix the rollback numbers in the plan: daily cap, the break-even
   return for the sale price ([break-even](break-even.md)), stock
   limit, refusal rate. Record who may stop what.
3. Freeze other changes from 7 days before (see step 5 above).

During the event, a fixed check rhythm [judgment]:
- Hourly in trading hours, UAE time: spend against the hourly share of
  the day's plan; platform results against store or CRM orders;
  impression share lost to budget; disapprovals; stock.
- Alert (a look, not a pause) at spend above 130% of the day's plan by
  mid-day, platform
  results above 1.5 times orders (a doubled tag), a rolling 3-hour
  delivered return under break-even, or any disapproval on a hero ad.
- Do not read cost per result before 30 conversions or 3 hours of
  steady data; judge on delivered orders.

Rollback ladder, one rung at a time, each logged:
1. Cap the daily budget to the plan. Budget edits move pace without
   restarting learning, unlike target edits.
2. Remove the seasonality adjustment if the conversion-rate uplift did
   not appear after the first half day, since bids then overpay [S4105].
3. Tighten the target by one step (about 10%) only on campaigns past
   learning; never mid-event on a new automated campaign.
4. Stop the campaign that tripped the stop rule (safe stop; restart is
   a release).
5. After the event: delete the adjustment if it is still on, step
   budgets down within 3 days, and read delivered orders at 14 days.

Worked case: Rimal Roastery National Day. Sale price AED 110.40,
break-even return 4.25. At 13:00 spend is 140% of plan and platform
purchases are 1.9 times orders: tag doubled. Cap budgets to plan,
no target edit, tell the performance lead, and run its peak-day
steps.
