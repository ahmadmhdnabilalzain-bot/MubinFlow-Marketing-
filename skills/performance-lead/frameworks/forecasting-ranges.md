# Forecasting with ranges

Verified: 2026-12-14 against Hyndman and Athanasopoulos, chapter 5, and
Google's Keyword Planner forecast page [S13534][S13535].

Use this when the client asks "what will we get for this budget". Do
not forecast from platform estimates alone, and never give one number.

## Method: three cases from the client's own history

1. **Collect the funnel rates for the last 8 to 12 weeks**: cost per
   click, click-to-lead rate, lead-to-qualified rate, qualified-to-
   sale rate, average value. Done when each rate has a low, median
   and high week.
2. **Derive the band from the spread of the weekly rates.** For each
   rate take the weekly values, their mean m and sample standard
   deviation sd. Base uses m. Low uses the unfavourable end of an 80
   per cent band, m minus 1.28 sd for rates where higher is better
   (conversion rates) and m plus 1.28 sd for costs. High uses the
   other end. This is a stress band, not an 80 per cent band: it joins
   the bad end of every rate at once, so it is wider than 80 per cent
   (see "Two bands" below). With fewer than 8 weeks, multiply sd by the square
   root of 8 over the number of weeks. Multiply through the funnel.
   A band built this way is wide for a noisy account and narrow for a
   stable one, which a flat percentage cannot show.
3. **Apply adjustments** that the history does not contain: a
   seasonal index ([seasonality](seasonality-auction.md)), a
   new-channel ramp (first month at 50 to 70 per cent of steady
   state [judgment]), the conversion lag (leads that close weeks
   later are invisible in month one).
4. **State the range and the driver**: the one assumption that moves
   it most.

## Two bands: the stress band and the 80 per cent band

The method above multiplies the unfavourable end of each rate together,
which assumes every rate has its worst week at the same time. Real rates
vary independently and a month averages four weekly draws, so the
likely range is narrower. Run here (200,000 draws, Sahaab example below,
four-week campaign): cost and rate each drawn around their mean with the
weekly spread divided by the square root of 4 for the campaign average,
plus the uncertainty of the mean itself (spread over the square root of
6 weeks). The 10th to 90th percentile was 65 to 88 bookings, median 76,
against the stress band of 52 to 108.

- Quote both, labelled. "Likely (80 per cent): 65 to 88. Stress cases:
  52 and 108". The first sets expectations; the second sets the
  stop-loss and the approval threshold.
- The simulated band covers noise in weekly rates only. It does not cover
  a trend (cost per click falling every week), a ramp in the first
  month, or a landing-page change; widen for those by adding the named
  risk, not by guessing a bigger percentage [judgment].
- Interval theory the method rests on: a 80 per cent prediction interval
  is the forecast plus or minus 1.28 standard deviations and a 95 per
  cent interval 1.96, when errors are close to normal [S13534]. For a
  naive forecast the spread grows with the square root of the horizon
  [S13534], so a 12-week plan is wider than a 4-week plan from the same
  history. Do not give a quarter the precision of a month.
- Rates are skewed (they cannot go below zero): where the weekly series
  is clearly lopsided, a bootstrap of the weekly values gives an uneven
  band, which is more honest than plus or minus the same figure
  [S13534].

## Benchmarks every forecast must beat

Forecasting practice compares any method with simple ones: the mean, the
last value (naive), the same period last year (seasonal naive) and a
straight drift; if a method does not beat them it is not worth using
[S13534]. For this agency: the naive forecast is "next month equals last
month's actual"; the seasonal naive is "same month last year, adjusted by
the seasonal index". Quote the model's miss against these in the
quarterly review. A forecast that loses to "last month again" is a
decoration.

## Keep score: calibration and error

- Log every forecast with its band and the date. At month end record the
  actual and whether it fell inside the 80 per cent band. Over ten
  forecasts, about eight should land inside; five means the bands are too
  narrow, ten means too wide [judgment from the definition of an interval].
- Use a scaled error such as MASE, which compares your error with the
  naive error on the history (below 1 means better than naive) [S13534].
  Avoid percentage error for low counts: it explodes when the actual is
  near zero and assumes zero is meaningful [S13534].
- Judge a method by forecasting the next period from each earlier point
  in turn (a rolling origin), not by fit to the same data [S13534].
- Platform forecasts: Keyword Planner's forecast refreshes daily from the
  last 7 to 10 days, adjusted for seasonality, and depends on your bid,
  budget and ad quality; its page recommends planning weekly when markets
  move [S13535]. Treat it as one input to the base, never the band.

## New client with no history

Use the client's own numbers where they exist (call volume, the CRM,
last year's store data) and sector ranges from the shared industry
pack. With no weekly series at all, fall back to a flat band of plus
and minus 40 per cent of the base [judgment], say it is wide because
history is missing, and replace it with the derived band after four
weeks of data.

## Worked example: Sahaab Skin Clinic

Budget AED 25,000, target at most AED 260 per booked consultation.
Six weekly series (AED and per cent): cost per click 8.1, 7.4, 6.9,
6.6, 6.8, 6.2 (m 7.00, sd 0.67); click-to-booking rate 1.6, 2.0, 2.2,
2.4, 2.1, 2.5 (m 2.13, sd 0.32). With 6 weeks, sd is scaled by
the square root of 8 / 6 = 1.15: cost sd 0.77, rate sd 0.37.

- Base: 7.00 / 0.0213 = AED 329 per booking; 25,000 / 329 = 76.
- Low: cost 7.00 + 1.28 x 0.77 = 7.99; rate 2.13 - 1.28 x 0.37 =
  1.66 per cent; 7.99 / 0.0166 = AED 481; 25,000 / 481 = 52.
- High: cost 7.00 - 0.99 = 6.01; rate 2.13 + 0.47 = 2.60 per cent;
  6.01 / 0.0260 = AED 231; 25,000 / 231 = 108.

Reading: the base case misses the AED 260 ceiling (329). To reach it
the booking rate must rise to 2.7 per cent (7.00 / 260 = 0.0269) or
cost per click fall to AED 5.54 (0.0213 x 260). Say so: the plan
depends on the landing page and call tracking work, not on the media
alone.

## What to tell the client

"Between about 52 and 108 booked consultations, most likely about
76. The spread is mostly the booking rate, which we improve in weeks 2 to 4."
Add the early signals that tell you which case you are in (cost per
click and booking rate in weeks 1 and 2).

## Rules

- Forecast in AED and counts, with the range, and revise it each week
  in the `optimisation-plan`.
- Never forecast beyond the allowable CPA to flatter a target.
- A client's growth targets (reach, visits) are the engine's projection,
  a range with its basis; never write one by hand, never guarantee it.
- If the base case misses the client goal, say so first and list the
  levers: budget, offer, conversion rate, sales follow-up speed.
- Do not extrapolate a spend step linearly; use the marginal view
  ([marginal returns](marginal-returns.md)).

## When to depart

- Fewer than six weekly points or a changed offer: use the flat band of
  plus or minus 40 per cent and say it is a placeholder.
- A large step in budget (more than doubling): the history does not cover
  that range; use the marginal view and add the risk of falling returns.
- A launch with a known date effect (Eid week): split the series; do not
  average across it.

## Choosing

- Retainer client with 12 weeks of stable history and a monthly plan.
  Fits: the 80 per cent simulated band plus the stress cases. Does not
  fit: a flat percentage (hides the stable account's real narrowness).
  Near alternative: the stress band alone: simple, but too wide to commit
  to.
- Launch with three weeks of data and a board waiting. Fits: the stress
  band, stated as such, with the one driver and the week-2 check. Does
  not fit: a simulated band on three points (false precision). Near
  alternative: sector ranges from the industry pack: less specific.
- Client asking for a number for one product line in a long-cycle sale.
  Fits: separate ranges for leads and for later sales, with the lag
  stated. Does not fit: one funnel multiplied through. Near alternative:
  forecast leads only and track the sale lag.
- Platform estimate quoted by a rep. Fits: as an input checked against
  your own history. Does not fit: as the client forecast. Near
  alternative: the rep's estimate beside your base, with the gap named.

## Failure modes

- Quoting the high case because the client wants to hear it.
- Calling the stress band "80 per cent".
- Never scoring past forecasts, so the bands never improve.
- Ignoring show-up rates and refusals (cash on delivery, no-shows);
  forecast to the outcome the business is paid for.
- Using a 7-day window early in a month for a product with a 30-day
  sales cycle.
