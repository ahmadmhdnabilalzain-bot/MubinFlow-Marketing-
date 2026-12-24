# Trend statistics: baselines, change points, triangulation, voice and drivers

Verified: 2026-12-14

Read when a chart "looks like it is rising", before a client is told
a trend is real, and when two platforms disagree. Unit L9 (T2).
The pack's older noise rules stay in noise-and-tiny-base.

Decision rule: call a signal rising only when the last week is 2.0 or
more times a baseline that clears the floor, sits at least 3 standard
errors over it, has crossed its smoothed control limit, and a second
kind of source agrees. From 1.25 with z of 3 or more it is an "early
sign": watch it, and never sell it to a client as rising. Otherwise
say "watch" or "noise".

## The moving baseline

Compare the last 7 days with the 28 days before them, not with all
history. Season and campaigns drag a long baseline. Starting point:
28 days; for a fixed season compare the same weeks last year as well.
When to depart: a window with a holiday inside; use the same days
from the moon event for Ramadan and Eid (ramadan-time). Trap: a
baseline that contains an earlier spike makes the new one look small.

## The z-score of a week

z = (mean of last 7 minus baseline mean) divided by (baseline standard
deviation over the square root of 7). It asks whether a week's mean
could be a baseline week [judgment]. An early sign needs z of 3 or
more and a ratio of 1.25 or more, because a tiny baseline spread makes any small
change look large. Floor the spread, so a flat series does not divide
by nothing. Trap: using z on counts under about 5 a day; they are
integers with noise added by the source [S1].

## Smoothing and change points

- EWMA: EWMA now = lambda times today + (1 - lambda) times EWMA
  before; lambda is usually 0.2 to 0.3; limits sit at the baseline
  plus 3 times the spread times the square root of lambda over
  (2 - lambda) [S9800]. It sees a slow drift that a one-day rule
  misses [S9800]. A small lambda keeps old data longer and makes the
  starting value matter more [S9802].
- CUSUM: add up each day's gap above the baseline minus half a spread;
  reset at zero; it is better than a single-point rule for shifts of
  two spreads or less [S9801]. Use it to date when a drift began.
- Outliers: a lone extreme day may be bad data or real; find a cause
  before deleting it [S9803]. A day of 0 on a query with a floor is
  not a fall [S1].

Starting point: lambda 0.3, 3 spreads, last 7 days, baseline 28.
When to depart: a series with a weekly cycle (retail weekends); use
the same weekday means as the baseline. Trap: smoothing a two-day
event into a "trend" because the smoothed line stayed high.

The check runs on your text (`scripts/check-trend-signal.mjs`): it
gives the verdict, z, ratio, EWMA, limit and CUSUM. Pass
`"options": {"secondSource": true}` only when a second kind of source
was read and agrees. Own run on 2026-12-14, an invented series (28
days near 40, then 48 to 66): ratio 1.44. Run again on 2026-12-24
under the settled rule: early sign, z 30; a last week of 44 to 47:
watch, ratio 1.13. A series under 21 points or a base under 5:
refused.

## Cross-platform triangulation

Rule: a trend is real in the UAE when two sources that see different
people agree on direction and timing, within about three days
[judgment]. Pairs that count: search and a platform list; a platform
and news; creators and ad libraries. Pairs that do not: two lists
fed by the same posts. Write the disagreement down: search up and
posts flat means buyers without creators; posts up and search flat
means talk without demand (consumption-and-talk). Trap: counting a
news story that quotes the platform list as a second source.

## Sentiment and share of voice, tied to a decision

Share of voice is a brand's mentions over all mentions of the set;
sentiment is the share positive, negative, neutral. They answer
different questions. Tie each to a call [judgment]:

- Share of voice decides whether a trend is owned by a rival; above a
  third for one rival, join late with a new angle or skip.
- Sentiment decides tone, not whether: a negative trend may be a
  reply opportunity or a pile-on (brand-pile-on playbook).
- Arabic sentiment tools are weak on dialect and sarcasm; read 50
  posts by hand before trusting a score (the social-listening pack
  holds the method). Trap: reporting a sentiment percentage without
  the count and the language split.

## Who is driving it

Read the first 30 accounts to use the tag: age band as stated in profiles,
language, place, follower tier, and whether they know each other. Drivers are
the people whose use the next group copies. A difference by age may be an age
effect or a cohort effect: a group's habit can come from when it came of age,
not its age now [S9820]; do not extend it to older or younger groups without a
base [S9820] [unverified]. Starting point: 30 accounts, written as counts.
When to depart: a tag with one account of millions of followers, where the
driver is that account. Trap: reading follower counts as the audience; use
engagement of copies.

## Choosing

- Z-score and ratio rule: fits a daily series of 21 or more points
  above the floor; does not fit a seasonal brief or a tiny base. Near
  alternative: EWMA alone, which catches drift but not size, so
  needed with the ratio.
- CUSUM: fits dating when a slow rise began; does not fit a one-day
  spike, which a single-point rule shows. Near alternative: reading
  the chart by eye, which finds the spike and misses the drift.
- Triangulation: fits any client-facing "this is real" claim; does
  not fit an internal watch list. Near alternative: one source with a
  "single source" label, which is enough for a list.
- Hand reading of posts: fits Arabic or tiny bases; does not fit a
  client report of 40 trends. Near alternative: a script, which reads
  numbers only.
