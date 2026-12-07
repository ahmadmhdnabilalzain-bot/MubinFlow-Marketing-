# Forecasting with ranges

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
   other end. With fewer than 8 weeks, multiply sd by the square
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

## Failure modes

- Quoting the high case because the client wants to hear it.
- Ignoring show-up rates and refusals (cash on delivery, no-shows);
  forecast to the outcome the business is paid for.
- Using a 7-day window early in a month for a product with a 30-day
  sales cycle.
