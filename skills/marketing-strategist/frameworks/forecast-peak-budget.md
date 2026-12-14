# Forecast with inflation and click loss; budget a peak

Verified: 2026-12-14. Every worked sum below was recomputed that day
and matches (260 and 242 bookings, AED 346, 371 and 449 a booking; the
multiples 1.43, 2.5, 5 and 2.33; the Habbat loss of AED 50,600). The
cost and conversion indexes are assumptions until the account's own
data replaces them; their method is judgment, with the people-made
numbers governed by the rules in
[decide under uncertainty](decide-under-uncertainty.md) [S19606].

Read when a forecast must survive Ramadan or a sale, when a client
asks for a cut after launch, when a year's budget is split across
peaks, or when a discount or "our cost per customer" is the argument.
Every cut-off is a working rule [judgment] until the client's own
account data replaces it. Rates and costs are dated and read that day
from the rate card or the account.

## When you need X, read from the line of Y

- A funnel forecast with dearer clicks and lost clicks: "Funnel".
- A cut requested mid-quarter: "Order of cuts into a peak".
- A year of peaks: "Seasonal budget".
- A discount: "Discount depth and pull-forward".
- "Our cost per customer is AED 85": "Marginal cost".
- A sale or Ramadan window running week by week: "Weekly rules in the
  window".

## Funnel with cost inflation and click loss

1. Split the period into the weeks with a different cost: base weeks
   at the account's cost per click; peak weeks at that cost times an
   index. No index in the pack or the account is a gap: assume 1.2 and
   1.4 as the two ends, label them assumed, re-set at day 60.
2. Clicks are spend over cost per click, week by week.
3. Lose clicks before the page: sessions are clicks times a landing
   rate (0.85 where tracking or page loads drop 15 per cent; below 0.70
   is a fault to fix, not a rate to plan on). Bookings are counted from
   the booking system, because tracking loss hides bookings but does
   not remove them.
4. Walk sessions through the funnel rates; write cost per booking per
   week, not only for the quarter.
5. Done when the output shows bookings and cost per booking for the
   base and the pessimistic end, and the one input that decides.

Worked case, Sahaab Skin Clinic: AED 90,000 over 10 weeks, cost per
click AED 2.80, 3 per cent enquire, 30 per cent book, AED 1,500 a
booking, 10 per cent of clicks lost. Flat: 260 bookings, AED 346
each. With weeks 4 to 6 at +30 per cent: 242 bookings, AED 371 each;
a peak week costs AED 449 a booking against AED 346 outside it.

## Order of cuts into a peak

A cut cannot touch spend already made. Count from the cut date.

1. Remove lines below break-even on any reading first
   ([incrementality and cuts](incrementality-and-budget-cuts.md)).
2. Compare weeks by return per dirham: conversion index over cost
   index. A peak week stays if its conversion lift is at least its cost
   premium (1.25 for a 25 per cent dearer click); otherwise it goes
   first, because it is the dearest booking.
3. With no peak conversion data, cut the weeks after the peak first and
   protect the peak; set a read at the end of the first peak week, and
   move the rest of the cut into the peak only if the lift is under the
   premium.
4. Cut at a week boundary, once. Say what the cut costs in bookings and
   restate the target in the document; never move it silently.

Worked case, same client, 20 per cent cut after week 3: AED 18,000 of
the AED 63,000 left (29 per cent of it). Cut weeks 9 and 10: about 52
bookings fewer, 242 down to 190. Protect weeks 4 to 6, read conversion
on the Sunday of week 4, and move the cut into the peak only if the
lift is under 1.3. Send the Account Manager the table.

If every week is peak (a one-month Eid push), there is no cheap tail:
compare weeks by conversion index, cut the weeks with the lowest
index, stage the cut after the first week's read, and ask whether cash
truly binds: a cut of a line above break-even loses money.

## Seasonal budget: cost index and date reserve

1. Build two indexes per month from 24 months of the account: demand
   (orders) and media cost (cost per thousand or per click) against
   the year's mean. With no account history, use a dated price book
   from the media owners ([media buying](../../uae-media-buying/SKILL.md)).
2. Weight spend by demand over cost, capped so no month takes over
   a third of the year; a month whose cost index outruns its demand
   index gets less than its share.
3. Hold one reserve of 10 per cent for dates not announced (a moon
   date, a festival), released only on the date and a named person
   ([one forecast](one-forecast-and-reserve.md)).
4. Done when twelve months sum to the budget, the reserve has a date,
   and the cost index source is dated.

## Discount depth and pull-forward

1. Volume needed to hold contribution is m / (m - d) times baseline,
   where m is margin and d the discount, both on the original price.
   At 50 per cent margin: 15 per cent off needs 1.43 times, 30 per cent
   2.5 times, 40 per cent 5 times.
2. Subtract pull-forward: buyers who would have bought later at full
   price. Take it from the client's last sale (the dip after it); with
   none, assume 30 per cent of the lift until measured. With a share f
   of the lift pulled forward, the multiple becomes
   m (1 - f) / (m - d - f m). At m 0.5, d 0.2, f 0.3: 2.33 times,
   not 1.67.
3. Add the subsidy: baseline buyers now paying less.
4. Decide on the month and the eight weeks after it together. Habbat
   Bakery gift boxes: AED 220, contribution AED 121, 800 orders a
   month. At 30 per cent off an order earns AED 55; 1,500 orders earn
   AED 82,500 against AED 96,800, and 300 orders pulled forward cost
   AED 36,300 later: about AED 50,600 lost. Decline; offer 10 to 15
   per cent on chosen lines or a bundle, and test it.

## Marginal cost of the next customer

The method for acquisition cost under uncertainty is in
[LTV and CAC](../../measurement/ltv-and-cac-uncertainty.md); the spend
a target needs is in [spend for a target](
../../measurement/spend-for-target.md). This section adds the decision.

Average cost per customer is spend over customers. The next customer
costs the change in spend over the change in customers. At AED 30,000
for 400 customers the average is AED 75; at AED 45,000 for 520 the
average is AED 87 but the last 120 cost AED 125 each.
Compare the marginal figure with first-order contribution and payback;
stop adding spend where it passes the allowable cost. Done when the
plan names the spend level where marginal cost meets the allowable.

## Weekly rules in the window

Set before the window opens, written in the plan, never changed
mid-window without a log line.

1. Each week compare three things: spend against plan, cost per result
   against the plan band, and results against the band's low end.
2. Thresholds for pause, shift or hold are stated before the window,
   set from the noise of the account's weekly cost per result
   [judgment]: hold inside the band; shift budget to the better line
   when a line is above band for two weeks; pause when cost is above
   1.5 times the band top for one week with 30 or more conversions.
3. Who decides (a named role) and the log line: date, figures, rule
   applied, action.

Worked case (made-up, a 4-week sale for a furniture shop): plan AED
60,000, cost per order AED 120, band AED 100 to 140 (the weekly noise
is about 15 per cent). Week 2: spend AED 15,500 against 15,000, cost
AED 152, above band for the first week: hold, watch. Week 3: AED 158,
above band twice: shift AED 3,000 from the weaker line. Week 4: AED
215 (1.5 x 140 = 210) with 34 orders: pause that line. Log: "Wk 4,
Perf Lead, rule 2, paused line B". [judgment]

## Choosing

- Week-by-week funnel with a cost index: fits any window where cost per
  click moves (Ramadan, a sale, year end); a flat quarter does not
  need it.
- Cut peak weeks first: fits a window where conversion lift is under
  the cost premium; protect them where lift beats the premium.
- Seasonal index from 24 months: fits an account with history; with
  none, use a dated media price book and say so.
- Discount test: fits any promotion; refuse a discount whose needed
  volume (m / (m - d), less pull-forward) the client has never reached.
- Marginal cost: fits when spend is raised; average cost hides the
  last customers.
Why not the others: a quarter-average figure hides the dear weeks.

## Traps

- Stating the peak index as a fact; it is assumed until measured.
- Cutting after the money is spent; count from the cut date.
- Forgetting pull-forward, so a sale looks like new demand.
- A rule changed mid-window without a log line.
- Letting the person who must hit the figure set the thresholds
  [S19606].
