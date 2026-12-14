# Marketing mix modelling: scoping and small-client options

Use when a client spends across many media and asks "what works". Not
to run a model: scope it, say what data it needs, and say whether it is
worth it. Read
[media planning](../../frameworks/media-planning.md) for the plan itself.

Decision rule: a model is worth scoping only when the client has about
two years of weekly data on spend and sales across at least four
channels and spends enough for a 10 percent change to matter.

## What it is

A regression on aggregate time series that links sales to media spend
and other drivers, with carry-over (adstock) and diminishing returns
built in [S6416]. It uses no user-level data.

## What the data must hold

1. Outcome: weekly sales, leads or bookings for 104 weeks or more.
2. Spend by channel and week, with the same channel names throughout.
3. Drivers outside marketing: price, promotions, stock-outs, weather,
   holidays and the religious calendar (Ramadan, Eid and the school
   terms), competitor events. The UAE calendar moves by about 11 days a
   year; use the moving dates, see
   [calendar shift](../../examples/calendar-shift-nujum-tutoring.md).
4. Granularity: geo (by emirate) adds power if the client has it.
5. Tests: any past lift test or geo test, to calibrate priors.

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

- Full MMM: fits large multi-channel clients; paid analyst time needs
  the owner when beyond the team.
- Geo or lift tests: fit mid-size clients; do not give a full mix view.
- Pre-post with a control: fits small ones; weak on cause.
Why not the others: a model on thin data returns confident noise.
