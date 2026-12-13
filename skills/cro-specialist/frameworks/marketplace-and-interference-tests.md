# Marketplace tests: interference, switchbacks and clusters

Verified: 2026-12-11 (method sources S119, S120).

Use when the people in the two arms share something scarce: provider
hours, stock, delivery slots, appointment slots, a ranking that moves
demand from one listing to another. Do not use it for a page whose
visitors never affect each other; that is an ordinary test
([test statistics](test-statistics.md)).

## The problem: arms are not independent

A user-level 50/50 split assumes one person's arm has no effect on
another person's result. In a booking marketplace it does. Shown
"fastest first", variant users book the fastest providers; those
providers are then full for control users, who fall back on slower or
dearer ones. The control arm is hurt by the variant.

- The measured gap is the difference between two groups competing for
  the same supply, not the gain from switching everyone. When supply
  is the limit, the gap can be large while the total of completed
  jobs does not move: the variant only wins the race.
- The tool's p-values treat each session as independent. With
  interference they are wrong in both directions, and no sample size
  fixes it. Randomisation at the user is the fault, not the sample.
- Signs of interference: a provider's bookings from the variant rise
  while the same provider's bookings from control fall; busy providers
  reject more requests in the variant; total completed jobs per day
  are flat while the split shows a lift.

Interference is the thing to name first in any marketplace plan. The
literature on switchback designs [S120] lists Airbnb, DoorDash, Lyft
and Uber among the platforms that meet it.

## Choose the randomisation unit

Randomise at the level where the spillover stays inside one unit.

- User split (unit: person): use when no scarce supply is shared;
  biased if it is.
- Cluster split (unit: zone, city, shop): markets are separate and
  supply stays local; few units, low power.
- Switchback (unit: zone and time window): supply is shared by users
  in one place and the effect fades within a window; costs carry-over
  and few windows.
- Provider split (unit: provider): the change is on the supply side;
  demand spills across arms.

A switchback sequentially gives the same unit a random arm, measures
the response and repeats; alternating arms on one unit lets the same
unit act as its own comparison [S120]. This agency's default for a
service marketplace in a handful of zones is the zone-window
switchback.

First check the units are separate: the share of providers who serve
two or more zones, and the share of customers who search in two. If
more than about 10% of providers cross zones [judgment], merge those
zones into one cluster, or switch the whole city in windows.

## Window length and washout

A window is the stretch of time one zone stays on one arm.

1. Find the lag between the action and its effect on supply. For a
   service with a median 26 hours between booking and job, a booking
   made at 22:00 uses provider hours the next day and the day after.
2. The window must be longer than that lag, and long enough for
   effects to settle: at least twice the median lag, so 48 hours for
   a 26-hour lag [judgment].
3. Washout: the first part of each window still carries the previous
   arm's bookings. Drop or down-weight searches made in the first 24
   hours of each window when the arm changed. State which, before
   launch.
4. Choose by arithmetic. Windows of 48 hours with the first 24 dropped
   keep half the time. Windows of 72 hours with the first 24 dropped
   keep two thirds, with fewer windows. The number of windows, not
   the number of bookings, sets the power, so more short windows
   usually beat fewer long ones unless carry-over is strong.
5. Check carry-over after the run: compare a window's first day with
   its second day within each arm. A large gap in the opposite
   direction to the arm means the washout was too short.

## Randomise in blocks

- Pair adjacent windows in a zone and flip a coin for the order, so
  each zone gets both arms every four days.
- Stagger the pairs across zones, so the whole city is not on one
  arm at once and a city-wide event hits both arms.
- Balance the calendar: each arm must have the same count of
  weekdays, Fridays and weekend days (plus or minus one). Draw again
  if the draw fails the check. Record the seed and the schedule
  before launch.
- No start inside Ramadan, the last week before Eid, or a sale
  period unless the test is about that period; the regime changes
  demand and supply together.

## Sample arithmetic: units, not bookings

With 9 zones, 28 days and 48-hour windows there are 9 x 14 = 126
zone-windows, 63 per arm. That is the sample, not the 1,100 bookings
a day. Bookings are many measurements of few independent units.

Power with an assumption written down:

- Minimum detectable relative change = (1.96 + 0.8416) x s x
  sqrt(2 / n), where s is the relative spread of the metric between
  zone-windows (after removing the zone mean and the weekday pattern)
  and n is windows per arm.
- Estimate s from the last 8 weeks: cut the metric into the same
  windows, take the spread across zone-windows.
- Worked case: s = 12%, n = 63: 2.8016 x 0.12 x sqrt(2/63) = 6.0%.
  With a pre-period covariate that has correlation 0.7, the spread
  falls to 12% x 0.71 = 8.6% and the change detectable to 4.3% (see
  variance reduction below). With s = 15%, 7.5% falls to 5.3%.
- If the change worth detecting is below the figure, lengthen the run
  or add zones; do not shrink the windows below the lag.

Five days give two windows per zone, 18 in all: only an exposure and
balance check and a guardrail read. State that to the product manager
as a limit of arithmetic, not of effort.

## Variance reduction

Use the pre-period of the same unit as a covariate (CUPED [S119]).
Rules and the arithmetic are in
[test statistics](test-statistics.md); here the covariate is the
metric for the same zone, same weekday, in the 4 to 8 weeks before
the start. It cuts variance by 1 minus the squared correlation, so a
correlation of 0.7 halves the variance.

## Analyse at the unit you randomised

1. One row per zone-window: arm, zone, date, metric, pre-period
   covariate, washout flag.
2. Compare arm means at the zone-window level, with zone effects in
   the model and the pre-period adjustment.
3. With 9 zones, cluster-robust standard errors are unreliable (few
   clusters) [judgment]. Make the primary interval a randomisation
   test: re-draw the schedule 10,000 times from the same scheme,
   recompute the difference each time, and take the share at least as
   large as the observed one as the p-value. Invert it, or bootstrap
   zone-windows in blocks, for the interval. Report cluster-robust
   figures beside it.
4. Read the interval, not the p-value. Plan the roll-out on its low
   end.
5. Never analyse at the session or the booking: that restores the
   false independence.

## Metrics and guardrails for a service marketplace

- One decision metric: completed (not cancelled) bookings per 100
  searches, read with total completed jobs per zone-day so a
  re-shuffle between arms cannot look like growth.
- Guardrails with a harm threshold each (defaults, to be set with the
  client): customer cancellation rate up 1 point; provider rejection
  rate up 2 points; the share of earnings going to the top tenth of
  providers up 3 points; time to confirm worse by 10%; average rating
  down 0.05; support contacts per 100 jobs up 10%.
- Early stop for harm only, at the stricter 99% interval, and logged.

## Who decides

A change that moves provider income affects people outside the page.
The client's authorised user releases it, the performance-lead is
told before launch, and a harm stop is never delayed. The agent does
not edit the live ranking; the web-developer builds the schedule and
the marketing-analyst checks assignment counts.

## A user-level test is only a lead

Where the product team already ran one, its click and view results
tell you what people clicked. They say nothing about the effect of
rolling out. Treat them as hypotheses for the switchback.

## Failure modes

- A tool that "does the stats" on a user split with shared supply.
- Windows shorter than the booking-to-job lag.
- Counting bookings as the sample size.
- Every zone on one arm on the same day.
- A verdict inside a week.

## Worked case

[Switchback plan: Bayt Fix](../examples/switchback-plan-bayt-fix.md).
