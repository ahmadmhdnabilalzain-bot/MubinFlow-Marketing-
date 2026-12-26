# Trend forecasting: decay curves, peak timing and diffusion

Verified: 2026-12-14

Read when a client asks "how long will it last" or "when is the
peak", and before a plan commits money more than a week out. Unit L9
(T2).

Decision rule: forecast a window, never a date; give a start, a
latest useful day and the signal that would end the ride early, with
a "no forecast" answer when the series is too short.

## What can be forecast

- A fixed event (a festival, a match): the peak is set by the
  calendar; forecast the shape around it from last year's same event
  (event-moments in the culture map).
- A feed trend after its peak: decay is usually smoother than the
  rise; forecast the fall [judgment].
- A rise: do not extrapolate; most rises stall [S9807].
- A macro-shift over years: scenarios, not curves
  ([horizon-scanning](horizon-scanning.md)).

## Decay and half-life

Exponential decay means the quantity falls by the same fraction in
each equal step; the half-life is the time to fall by half, and the
mean lifetime is about 1.44 half-lives [S9809].

Method:
1. Take the daily counts from the peak day onward, at least 5 days.
2. Take the logarithm of each; fit a straight line by least squares;
   the slope is the decay constant.
3. Half-life = 0.693 divided by the slope magnitude, in days.
4. Useful life for a brand = days until the series reaches the
   level of the client's own median post.
5. Write the window and the checks: three more days of data, a
   re-fit, and the date of the review.

Starting point: a half-life under 3 days means skip unless the
asset exists; 3 to 10 days means ride fast. [judgment]
When to depart: a series with a late second wave (a celebrity use);
fit only the segment after the second peak. Trap: fitting from a
spike day that is a one-off, which makes the half-life look short.
Trap: fitting a series with a weekend cycle without comparing the
same weekdays.

## Diffusion and the tipping point

Adopter groups: innovators, early adopters, early majority, late
majority, laggards [S9807]. The chasm sits between early adopters and
the early majority; many things stall there [S9807][S12904]. A critical mass
is the point after which spread sustains itself [S9807].

The Bass model splits adopters into innovators and imitators, with a
coefficient of innovation p and of imitation q; their sizes set how
fast and when adoption peaks [S9808]. Read it for shape, not for a
number: a high q relative to p means a late, sharp peak driven by
copying; a high p means an early, flat one [S9808] [judgment].

A working tipping-point test for a feed trend [judgment]:
1. Copies come from accounts that do not follow the origin.
2. A second field uses it (a bank or retailer after creators).
3. Copies keep engagement above the account's own median.
All three: crossed the chasm; ride in the next days. Only one:
early; watch. None after 14 days: it stalled.

Starting point: score the three tests on the day and again 3 days
later. When to depart: a niche subculture where "the early majority"
is a hundred accounts; use the first test only. Trap: reading brand
use as the crossing; brands copy creators and can arrive before the
mass does.

## Peak timing

Estimate the peak from the rise, not the level: the day the daily
increase first falls is the best sign that the peak is days away
[judgment]. Write it as "peak probably in 2 to 4 days; review
tomorrow". Gulf timing: check uae.md for the working week and the hour pattern
before a date is promised; do not assume a peak hour [judgment].

## Smoothing and backtest, read 2026-12-14 [S12903]

- Single exponential smoothing weights recent points more with one
  factor between 0 and 1; a high factor follows the series, a low one
  smooths it [S12903]. Good for a flat level, bad for a rise or fall.
- Double smoothing (Holt) adds a trend factor, so it can follow a
  steady slope; triple smoothing (Holt-Winters) adds a seasonal part
  and needs at least two full cycles of data [S12903].
- Rule: use Holt-Winters only for a series with two or more cycles
  (two Ramadans, two years of weekly data). For anything shorter use
  the decay fit above; a fitted seasonal part on one cycle is a guess.
- Backtest before trusting: hide the last 3 to 5 points, forecast
  them, compare. If a plain "same as last week" guess does as well,
  report the plain guess [judgment].
- Trap: smoothing hides a one-day break; read the raw series beside it.

## Own run

Using the script's series on 2026-12-14 (invented counts: 900, 640,
450, 330, 230): the log slope gives a half-life near 2 days, so the
ride is "skip unless made already". Not run: any model fitted to
real UAE data; there was none to use.

## Choosing

- Decay fit: fits a trend past its peak with 5 or more days; does not
  fit a rise or a fixed event. Near alternative: last year's same
  event, which is right for events, wrong for feed trends.
- Diffusion test: fits "has it crossed over"; does not fit a one-week
  fad. Near alternative: the stage list in trend-life, which is looser
  but quicker.
- Scenarios: fit year-long plans; do not fit a ride decision. Near
  alternative: a decay window, which is the right size for a ride.
- Holt-Winters: fits weekly series with two cycles or more; does not
  fit a new trend. Near alternative: last year's same weeks, simpler
  and checkable by a person.
- No forecast: fits any series under 5 post-peak days; it is an
  answer, and the report says so.
