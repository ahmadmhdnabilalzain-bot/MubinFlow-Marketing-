# Forecasting with ranges

Use this when the client asks "what will we get for this budget". Do
not forecast from platform estimates alone, and never give one number.

## Method: three cases from the client's own history

1. **Collect the funnel rates for the last 8 to 12 weeks**: cost per
   click, click-to-lead rate, lead-to-qualified rate, qualified-to-
   sale rate, average value. Done when each rate has a low, median
   and high week.
2. **Build three cases.** Low uses the worst quartile rates, base the
   medians, high the best quartile. Multiply through the funnel.
3. **Apply adjustments** that the history does not contain: a
   seasonal index ([seasonality](seasonality-auction.md)), a
   new-channel ramp (first month at 50 to 70 per cent of steady
   state [judgment]), the conversion lag (leads that close weeks
   later are invisible in month one).
4. **State the range and the driver**: the one assumption that moves
   it most.

## New client with no history

Use the client's own numbers where they exist (call volume, the CRM,
last year's store data) and sector ranges from the shared industry
pack. Widen the range: low and high at plus and minus 40 per cent of
the base [judgment], and say it is wide because history is missing.

## Worked example: Sahaab Skin Clinic

Budget AED 25,000, target at most AED 260 per booked consultation.
History (8 weeks), by case: cost per click AED 6.80 base, 8.10 low,
5.90 high; click-to-booking rate 2.2 per cent base, 1.6 low, 3.0 high.

- Base: AED 6.80 / 0.022 = AED 309 per booking; 25,000 / 309 =
  81 bookings.
- Low: 8.10 / 0.016 = AED 506; 25,000 / 506 = 49.
- High: 5.90 / 0.030 = AED 197; 25,000 / 197 = 127.

Reading: the base case misses the AED 260 ceiling (309). To reach it
the booking rate must rise to 2.6 per cent
(6.80 / 260 = 0.0262) or cost per click fall to AED 5.72
(0.022 x 260). Say so: the plan depends on the landing page and call
tracking work, not on the media alone.

## What to tell the client

"Between 49 and 127 booked consultations, most likely about 80. The
spread is mostly the booking rate, which we improve in weeks 2 to 4."
Add the early signals that tell you which case you are in (cost per
click and booking rate in weeks 1 and 2).

## Rules

- Forecast in AED and counts, with the range, and revise it each week
  in the `optimisation-plan`.
- Never forecast beyond the allowable CPA to flatter a target.
- If the base case misses the client goal, say so first and list the
  levers: budget, offer, conversion rate, sales follow-up speed.
- Do not extrapolate a spend step linearly; use the marginal view
  ([marginal returns](marginal-returns.md)).

## Failure modes

- Quoting the high case because the client wants to hear it.
- Ignoring show-up rates and refusals (cash on delivery, no-shows);
  forecast to the outcome the business is paid for.
- Using a 7-day window early in a month for a product with a 30-day
  sales cycle.
