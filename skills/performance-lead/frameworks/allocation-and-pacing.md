# Allocation methods and pacing arithmetic

Use this to choose how a month's media is split and to keep spend on
plan through the month. Verified: 2026-12-06 for platform limits.

## Allocation methods, in order of preference

1. **Marginal-return allocation.** Fund each channel up to the point
   where its marginal CPA reaches the allowable CPA, strongest first
   ([marginal returns](marginal-returns.md)). Needs at least two
   months of channel data.
2. **Role-based allocation (default for new clients).** Assign each
   channel a role (capture, create, convert, retain) and a share:
   - 55 to 70 per cent to demand capture (search, shopping, maps),
   - 20 to 35 per cent to demand creation (social, video),
   - 10 to 15 per cent to a test budget,
   - the rest to retention work funded elsewhere.
   These ranges are starting points [judgment]; move them with data.
3. **Percentage of target revenue.** Set media as a share of target
   revenue (for example 15 per cent). Use only as a sanity cap, never
   as the method: it spends more when sales are strong whether or not
   ads helped.
4. **Parity with competitors.** Reject as a method; share of voice is
   evidence for a surge plan at most.

Always hold a **test budget of 10 to 15 per cent** [judgment] and a
**reserve of 5 per cent** moved only by the Performance Lead for a
proven winner or a seasonal burst.

## Pacing arithmetic

For a month with D days, a media budget B and a pacing target by day t:

- Planned daily spend = B / D. For a 30-day month with AED 35,000:
  AED 1,166.67 a day.
- Allow a shaped curve: weekend and evening weights, Ramadan evening
  weights, payday weeks ([seasonality](seasonality-auction.md)).
- Pacing check = actual spend to date / planned spend to date. Act at
  below 0.85 or above 1.10 [judgment].

## Allocation across every channel

Verified: 2026-12-10. When the plan goes beyond search and social, split
by role first ([channel roles](channel-roles.md)), then by curve
([response curves](marginal-returns.md)).

1. Fund capture lines up to their ceiling, strongest marginal return
   first. Marketplace and retail-media search is capture at the shelf.
2. Fund creation (social, connected TV, audio; out-of-home is advice only, 4vi;
   creators not until talent signs up) as a block: the 20 to 35 per cent range
   above, inside which no single route takes more than half unless a lift or geo
   test backs it [judgment].
3. Treat each route with no click evidence (out-of-home, audio, grocer
   and delivery-app media, creators) as a test line of 10 to 15 per cent
   of its block, with a pass line written before the flight
   ([marketplace test rules](../../ecommerce/SKILL.md)).
4. Flights are lumpy: out-of-home, radio and television are bought by
   the flight, not the day. Pace them by flight dates, and read the
   pacing ratio on delivery (plays or spots) as well as spend
   ([screens and proof of play](../../uae-media-buying/SKILL.md)).
5. Done when every route has a role, a share, a test or ceiling note,
   and the date its evidence is read.

Minimum commitments set the smallest step: a network with a fixed
fee cannot be trimmed by 15 per cent, so decide in or out
[judgment].

## Platform behaviour that changes the sums

- Google Ads: on a given day a campaign can spend up to twice its
  average daily budget, and a month is capped at 30.4 times the
  average daily budget [S1]. A day at AED 2,333 against a AED 1,167
  budget is normal, not a fault. Count on the monthly cap, not the
  daily number.
- Meta: with a daily budget, spend can run up to 75 per cent over on
  a good day, and no more than 175 per cent of it on any day; for a
  Sunday-to-Saturday week the cap is 7 times the daily budget [S2].
  In a partial week (an end date, a start
  mid-week or a budget change mid-week) the limit is the daily budget
  times the days left plus up to 25 per cent of one daily budget [S2].
- Months are not 30.4 days: a 28-day month is planned at 28 times the
  daily budget, but Google's monthly cap is 30.4 times it [S1], so
  Google can overshoot a short month. Plan for the real calendar and
  watch the pacing ratio.

## Mid-month adjustment procedure

1. Compute pacing ratio per channel on the 7th, 14th, 21st and 25th.
   Done when each ratio is in the log.
2. If under-pacing, find the cause in order: budget limited by
   bids or targets (raise target CPA slowly), audience too small,
   disapprovals, tracking outage, creative fatigue. Do not just raise
   budgets.
3. If over-pacing, check the day curve and anomalies
   ([risk controls](risk-controls.md)). Cut only when marginal CPA is
   above allowable.
4. Re-forecast month-end spend and result, with a range, and send it
   in the weekly `optimisation-plan`.

## Worked example: Daleel Home Care

Budget AED 18,000, 30 days, planned AED 600 a day. By day 14 spend is AED 6,300,
planned AED 8,400: ratio 0.75. Diagnosis: the single campaign is limited by a
AED 30 target CPA that the auction no longer clears in peak season. Action:
raise target CPA to AED 38 in two steps of at most 15 per cent, one per week;
forecast month-end AED 15,700 to 17,300, not the full AED 18,000, and tell the
account manager the unspent AED 700 to 2,300 is returned to the reserve.

## Failure modes

- Front-loading to "bank" results; the month then starves and the
  best days (month-end payday) go unfunded.
- Shared budgets that let one campaign eat the others; set per
  campaign caps when roles differ.
- Counting agency fees as media when comparing with the client's
  approved figure.
