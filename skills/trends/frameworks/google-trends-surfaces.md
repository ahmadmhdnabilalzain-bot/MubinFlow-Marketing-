# Google Trends: the three surfaces and how to read each

Read when a client or colleague says "it is trending on Google", "top
or rising", "the chart changed", "which time is that chart in" or
"the number does not match the other tab". Read 2026-12-14
[S34600][S34601][S34602]. Search interest is one kind of source; see
[what rising means](what-rising-means.md).

## The three surfaces (do not mix their numbers)

1. **Trending now**: a live list of queries with a traffic surge,
   for a chosen country, over the past 4 hours, 24 hours, 48 hours
   or 7 days. Refreshed about every ten minutes [S34600].
   - Each row can be a group of variant or related queries; the
     panel shows the queries inside it [S34600].
   - Volume is a bucket, with percentage growth against a predicted
     baseline: it is a surge, not a count of searches [S34600].
   - Status: Active (still searched more than usual) or Ended (back
     to typical volume). An ended trend can return [S34600].
   - Its chart is **exact match**. Explore's chart is **broad
     match** [S34600]. The same words give two shapes: neither tab is
     wrong. Say which tab a figure came from.
2. **Explore** (search term or topic): interest over time scaled 0
   to 100 inside one query; broad match. Rules in
   [read search interest](../playbooks/read-search-interest.md).
3. **Associated searches** (below an Explore chart; "What people
   searched for" when no term is typed): top and rising Topics and
   Queries [S34601].

## Top versus Rising [S34601]

- **Top**: ranked by popularity in the window on a 0 to 100 scale
  (100 is the most-searched item; 50 is half as often; "less than 1"
  is under 1 per cent of the top).
- **Rising**: ranked by percentage growth against the previous
  period of the same length (7 days against the 7 before). Shown as
  +250 per cent; **Breakout** means growth of 5,000 per cent or more,
  usually a new query with little earlier interest.
- Limits: up to 25 topics and 50 queries each way. Topics are matched
  concepts and group spellings and languages together; Queries are
  exact phrases and each spelling is separate (so sum Arabic spelling
  variants by hand).
- A Rising row with a large percentage is a **sign**, not a rise: a
  tiny base makes any percentage. Check the Top list and the Explore
  chart for the same term before it goes in `rising`.
- Older help text says top and rising need dates at least a week in
  the past [S34604]; the current page lists "Past 7 days or longer"
  [S34601]. Run it live and record what the tool gave.

## Dates and time zones [S34602]

- Time ranges of 30 days or longer, daily, weekly or monthly points:
  the chart uses UTC. Ranges of 7 days or shorter, hourly points: the
  viewer's own browser time. Between 7 and 30 days the help does not
  say: label it "time zone not stated" and never assume.
- UAE has no daylight saving: Gulf time is UTC plus 4 all year. A UTC
  day runs from 04:00 to 04:00 Gulf time, so a spike "on Tuesday" in
  a UTC chart began Tuesday 04:00 Gulf at the earliest. Re-bucket
  before a "by" hour; see
  [rebucket to UAE local days](series-join-and-post-mortem.md).
- An hourly chart read from a server or a laptop set to another zone
  is shifted. Record the zone the browser had, in the saved row.

## When the instrument changes

Google renamed Related topics and Related queries to **Associated
searches** and added an AI side panel that suggests up to eight terms
[S34601][S34603]. The panel is experimental and may be wrong; a term
it suggests is a lead to test, never a finding [S34603].

1. Write the date of the change beside the saved series.
2. Re-run the old query on the new surface over the old weeks.
3. If a list changed name or size, compare like with like (top 25
   with top 25); a shorter list is not a fall.
4. If the old weeks cannot be re-run: `watch`, with the figure that
   would change the call. See
   [rebuild the series](series-join-and-post-mortem.md).

## Worked case

Rimal Home (fictional). Trending now shows "iftar box" Active, +900
per cent on its predicted baseline, started 09:00 on a UTC chart.
Explore (broad match, 90 days) shows only 1.4 times the 28-day mean.
Reading: exact match in one tab, broad in the other. Time: 09:00 UTC
is 13:00 Gulf. Call: `watch`; re-read at 18:00 Gulf. It becomes
`rising` only if a second kind of source agrees.

## Failure modes

- Quoting Trending now volume as searches.
- Comparing an exact-match figure with a broad-match chart.
- Reading a UTC daily chart as Gulf days.
- Calling a Breakout on a tiny base a trend.
