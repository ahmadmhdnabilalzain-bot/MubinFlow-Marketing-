# What "rising" means

Read when you must decide whether something is rising, before it
enters `rising` in the `trend-watch`.

## The definition

Rising is a rate of change, never a size. A subject with a large,
steady audience is big, not rising. A small subject whose audience
doubles in a week is rising. Write the rate beside every claim.

- **Ratio**: this window over the window before it, same length, same
  weekday mix. Example: 9 posts this week over 3 the week before is
  3.0.
- **Rank move**: places gained in a ranked list (a chart, a hashtag
  list) over the same span, with the list's length.
- **Share move**: the share of a set of posts that use the thing, now
  against the prior four weeks. Use it when counts differ by week.

## Thresholds, set before looking

Fix the rule first, then read the data; else you will find what you
hoped for. These are agency rules of thumb [judgment].

- Search interest: the last 7 days' mean at least 2.0 times the mean of
  the 28 days before, and at least three days in the last seven above
  that earlier mean. One spike day is news, not a trend.
- Public posts of named accounts: a format counts as rising when at
  least 3 distinct accounts posted it in the last 14 days, none of
  them the client, and it was absent or in at most 1 post in the 28
  days before.
- Ranked list: up at least 10 places, or new on the list, in 7 days.
- Strength: the thing's views over followers, median of its posts,
  is at least 1.5 times the same accounts' median for other posts.

A thing that meets one rule is a **sign**. Two rules from two
different kinds of source make it **rising**; for search that means
the 2.0 ratio. A search ratio from 1.25 with z of 3 or more is an
**early sign** ([trend-statistics](../library/l9/trend-statistics.md)):
watched, never sold as rising. A sign or early sign goes under "watch"
in the note, never under a call to ride.

The kinds of source are three: search interest; the public posts of
named accounts (`public_read`); a platform's own list or chart, read
by the agent from its export. The posts rule and the strength
rule both read the same
posts, so together they are one kind, not two. A sign may still take
an open slot as a labelled test, see
[calendar slots](../playbooks/calendar-slots.md).

## What the sources can and cannot show

- Search interest is relative. Google scales each point from 0 to
  100 by its share of all searches in that place and time, so two
  topics are comparable only inside one query [S1]. The 100 is the
  highest point of that query's window [unverified], so "interest at
  100" says where in the window it peaked, never how many searched.
- Take the 7-day mean and the 28-day mean from one saved daily
  series (a 90-day window), never from two pulls: each pull is
  scaled on its own window [judgment].
- A low-volume term shows as 0, and low queries carry deliberate
  statistical noise, so a jump from 0 to 12 proves nothing [S1].
  Compare against a familiar steady term to judge scale [S1].
- A spike shows interest, not approval: Google says a spike does not
  mean a topic is popular or winning [S1].
- Up to 8 groups of terms can be compared at once, 50 terms a group;
  spelling variants and synonyms are not caught, so add each variant
  yourself [S2].
- Public figures through `public_read` are what anyone could see on
  the day. A figure the source hides is in `notRead`: never fill it,
  never count it as 0. Fewer than five posts: say so beside the
  median, and do not claim a rate.

## Worked mini-example

Rimal Roastery (fictional). Query: "v60" and the Arabic term for
filter coffee, region UAE, 90 days. The 28-day mean of "v60" is 11;
the last 7 days average 26, with five days above 11. Ratio 2.4, rule
met. Among five leaders' accounts, none posted a pour-over reel in
the prior 28 days; four did in the last 14, and their reels' median
views over followers is 1.9 times their own median. Two rules, two
kinds of source: rising. The note gives both ratios and the sets.

## Worked near-floor example (two rules, thin, or watch)

Read each rule by its own text, not by the headline ratio. A rule
is met only when every part of its text holds: the search rule needs
the 2.0 ratio and three days above; a day count alone never meets it.

Rimal, Wed 2026-12-16. A pour-over reel format. Posts rule: 4 of 9
named accounts posted it in 14 days, none the client; earlier 28 days
had 1 post. The rule is a count (3 accounts, at most 1 earlier post),
not a ratio, so it is met, with the earlier count at its limit of
one. Search rule: 7-day mean over 28-day mean is 1.6,
under the 2.0 floor, and four days above the earlier mean (floor
three). The ratio is not met, so only one rule is met: a sign.

Call: `watch`, stage rise. Say "one rule met, search 0.4 short". Write
the figure that would move it: the search ratio at 2.0 or more on the
re-read, with three days above. Re-read `Fri 2026-12-18 10:00 Gulf`
(3 days for a rise). Had both met, the call is ride, thin: say "met
by one post and by days, not by margin", and `by Thu 2026-12-17 15:00
Gulf` (built in [speed and timing](speed-and-timing.md)). Never round
1.6 up to 2.0; never call a met rule "missed" for being close.

## A watch row names its one figure

A sign alone (one source kind) is written as a sign: the count, the span,
the one figure that would make it rising and the re-read. Seen on 3
accounts in 6 days: it moves to rising only when a second kind of source
meets its rule too (for search, the ratio at 2.0 with three days above;
for posts, the rule across 14 days). Write one of the two, not "keep
watching".

## When the standard move is wrong

- A seasonal return is not rising: hot-weather iced drinks rise every
  June. Compare with the same weeks a year earlier; a rise that
  matches last year's is season, and goes to the calendar.
- Ramadan, Eid and Haq Al Laila move about 11 days earlier each
  Gregorian year, so "the same weeks last year" is the wrong week.
  Align by days from the moon event: Ramadan day 1 to day 1. Inside
  Ramadan the 28 days before are a different regime: every evening
  term has a ratio above 2.0. Compare with last Ramadan's same days
  [judgment]. Method, windows and a worked baseline:
  [Ramadan by days](ramadan-time.md).
- A season is an operating fact for some clients. Where a surge hits
  a service that cannot add capacity (cooling repair in the hot
  months), write "no new rising" and tell the Account Manager, who
  may need the client to slow marketing, not speed it [judgment].
- A brand's own campaign lifts its own terms: drop branded terms.
- A new small account can show a huge ratio from a tiny base: need at
  least 5 posts in the set and 3 accounts; see
  [noise and the tiny base](noise-and-tiny-base.md).
- A feed that shows you something is not evidence it is rising for
  the audience: read what the client's audience does.

## When counts are gone

Read when a data source is cut, a tool budget falls or "is it
rising" is asked with no counts. Concentration is how one account
fakes a rise: without counts or a concentration check (how many
distinct accounts make the posts) the word is `watch`, never
`rising`.

1. Withdraw coverage in this order: daily count coverage and Arabic
   variant breadth first, then expiry dates.
2. Name what is blind: dialects, hourly spikes, one-account
   concentration, a change in coverage.
3. State when `rising` returns: counts and a concentration check
   back, and the rules of this file met again. Write the hour of the
   re-read.

Worked case (fictional): a client cuts the count export; one list
still shows a format moving up. Call: `watch`. Blind: Arabic
spellings, hourly spikes, whether one account made most of the
posts. Returns when daily counts and the accounts count are back.

## First check when the signal looks wrong

1. The region is set to the UAE, not worldwide.
2. The term is in the language people search in: Arabic terms return
   data from regions that use the characters, so set the place [S2].
3. The window is the same length and weekday mix as its comparison,
   and no regime change (Ramadan, Eid, school break, a sale) sits
   between them.
4. The set has the minimum count: 5 posts a day for a query
   ([replay a query](../playbooks/replay-a-query.md)), five posts for a
   kind of post [judgment]. If not, report "not enough to say".

## Choosing

- Ratio of 7-day to 28-day mean: fits a first screen of many terms;
  does not fit a tiny base ([noise](noise-and-tiny-base.md)).
- Control-chart limits (z, EWMA, CUSUM): fit a series with 4 weeks of
  history; do not fit a new term. Near alternative: a count of
  independent sources.
- Same-weeks-last-year: fits a season; does not fit a first-time event.
- Source triangulation: fits any claim that will move money; slower,
  so skip it for a free test.
