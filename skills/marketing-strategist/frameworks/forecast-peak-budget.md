# Forecast with inflation and click loss; budget a peak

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

Worked case, Tharwa Clinics: AED 120,000 over 13 weeks, cost per click
AED 3.40, 4 per cent to enquiry, 22 per cent to booking, AED 2,100 a
booking. Flat, with 15 per cent click loss: 35,294 clicks, 30,000
sessions, 264 bookings, AED 455 each. With weeks 6 to 10 at +25 per
cent: 243.7 bookings, AED 492 each; a Ramadan week costs AED 568 a
booking against AED 455 outside it.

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

Worked case, same client, 25 per cent cut at week 6: AED 30,000 of the
AED 73,846 left (41 per cent of it). Cut weeks 11 to 13 (AED 27,692)
and AED 2,308 of Ramadan: about 65 bookings fewer, 243.7 down to 178.7.
Decision: send the Account Manager the table, protect weeks 6 to 10,
and read conversion on Sunday of week 6.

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
   none, assume 30 per cent of the lift until measured.
3. Add the subsidy: baseline buyers now paying less.
4. Decide on the month and the eight weeks after it together. A
   gift shop at AED 400 order value, AED 200 contribution, 1,000 orders:
   at 40 per cent off an order earns AED 40, so 2,200 orders earn
   AED 88,000 against AED 200,000; with 420 orders pulled forward the
   offer loses about AED 196,000. Decline; offer 10 to 15 per cent on
   chosen lines or a bundle, and test it.

## Marginal cost of the next customer

The method for acquisition cost under uncertainty is in
[LTV and CAC](../../measurement/ltv-and-cac-uncertainty.md); the spend
a target needs is in [spend for a target](
../../measurement/spend-for-target.md). This section adds the decision.

Average cost per customer is spend over customers. The next customer
costs the change in spend over the change in customers. At AED 50,000
for 588 customers the average is AED 85; at AED 80,000 for 800 the
average is AED 100 but the last 212 cost AED 141 each. Compare the
marginal figure with first-order contribution and payback; stop adding
spend where it passes the allowable cost. Done when the plan names
the spend level where marginal cost meets the allowable.
