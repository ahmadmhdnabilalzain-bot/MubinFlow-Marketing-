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
