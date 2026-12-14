# Marketing mix modelling: scoping and small-client options

Use when a client spends across many media and asks "what works". Not
to run a model: scope it, say what data it needs, and say whether it is
worth it. Read
[media planning](../../frameworks/media-planning.md) for the plan itself.

Verified: 2026-12-14 (Meta's Robyn analyst guide read that day
[S18303]; Google's Meridian pages could not be read for settings, so
its line keeps the earlier reading [S6422] [unverified]).

Decision rule: a model is worth scoping only when the client has about
two years of weekly data on spend and sales across at least four
channels and spends enough for a 10 percent change to matter.

## What it is

A regression on aggregate time series that links sales to media spend
and other drivers, with carry-over (adstock) and diminishing returns
built in [S6416]. It uses no user-level data.

## What the data must hold

1. Outcome: weekly sales, leads or bookings for 104 weeks or more;
   Robyn's guide names two years of weekly data as the minimum, and
   four to five years if only monthly data exist [S18303].
2. Spend by channel and week, with the same channel names throughout.
3. Drivers outside marketing: price, promotions, stock-outs, weather,
   holidays and the religious calendar (Ramadan, Eid and the school
   terms), competitor events. The UAE calendar moves by about 11 days a
   year; use the moving dates, see
   [calendar shift](../../examples/calendar-shift-nujum-tutoring.md).
4. Granularity: geo (by emirate) adds power if the client has it.
5. Tests: any past lift test or geo test, to calibrate priors.
6. Variables against rows: about one variable per ten observations;
   104 weeks supports about ten drivers, so group minor channels
   [S18303].
7. Use exposure (impressions, GRPs) rather than spend as the media
   input where it exists; keep spend for the return sums [S18303].
8. Seasonality: Robyn decomposes trend, season and holidays with
   Prophet; its holiday file covers 59 countries, so add the UAE
   moving dates as your own variable [S18303].
9. Shape: adstock (carry-over; geometric or Weibull) and saturation
   (each extra unit adds less) are chosen per channel; test both
   forms, and keep defaults if unsure [S18303].

## Time granularity for a short window [S35400]

Read 2026-12-14 from Meta's Robyn analyst guide. Robyn's best practice
is weekly data; daily data is acceptable with extra validation,
because it adds variation and flexibility and also noise. Weekday
seasonality exists only in daily data. Keep one variable to ten
observations.
1. Count the rows in the window: weeks if weekly, days if daily. Done
   when the row count is on the scoping note.
2. Divide by 10 for the number of drivers the window supports. Done
   when the planned drivers (channels, price, promotions, holidays)
   fit under it.
3. If they do not fit at weekly, test daily: the guide says a recent
   six-month window is too sparse weekly and recommends daily. Done
   when daily rows give at least ten per driver after grouping.
4. For daily data add the validations: gaps and zero days, weekday
   pattern, adstock written in days, spend booked on the day it ran.
5. State the first day of the week for any weekly model (Sunday or
   Monday starts) before pulling data.
Worked: Ramadan window, 30 days. Weekly: 4 rows, supports 0 drivers.
Daily: 30 rows, supports 3 drivers (search, social, Ramadan). Still thin:
the scoping note says "a model cannot be fitted here" and sends the
client to a pre-post with control or a geo test. A 6-month window:
26 weekly rows support 2 drivers; 183 daily rows support 18.
Meridian's input-data page, read the same day, states no time
granularity, so none is written here for it [unverified].

## Open-source options and licences

Robyn (R, MIT licence) is semi-automated and built for rich
digital data [S6421]. Meridian (Google, Bayesian) takes geo data and
supports calibration with experiments [S6422]. PyMC-Marketing
(Python, Apache 2.0) covers MMM and customer lifetime value [S6423].
Not run here: none was installed; the choice follows the team's
language and the data.

## Small-client alternatives

1. Under two years of data or under four channels: use a pre-post
   with a control area, or a geo test 
   ([geo power](../../frameworks/geo-test-power.md)).
2. Use platform lift studies where the channel offers them.
3. Use share of search as a trend read between tests.
4. Keep a spend log in a fixed layout so a model is possible later.

## Deliverable

A scoping note: question, data audit with gaps, method, cost in days,
decision it would change, and the go or no-go. A model that cannot
change a decision is not worth buying.
Trap: collinear channels (every channel up in Ramadan) make the split
unreliable; say what the model cannot separate.

## Choosing

- Full MMM: fits large multi-channel clients; paid analyst time beyond the
  team goes to the managing-director agent.
- Geo or lift tests: fit mid-size clients; do not give a full mix view.
- Pre-post with a control: fits small ones; weak on cause.
Why not the others: a model on thin data returns confident noise.
