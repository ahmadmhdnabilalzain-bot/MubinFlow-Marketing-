# Playbook: read search interest for a client

## Trigger

A new client, a new season, or a daily scan that needs the term list
built or checked. Output: a term list and a reading.

## Inputs

The dossier's audience and keyword sections; the client's products in
Arabic and English; the season.

## Steps

1. Build groups of terms: the client's category, its use moments,
   the questions customers ask, and competing choices. Done when
   each group has Arabic and English, with spelling variants.
2. Pick a steady anchor term of everyday life, as the help says to
   compare with common terms [S1]. Done when the anchor sits in the
   same query.
3. Run groups of at most 8 per query; 50 terms a group [S2]. Region
   UAE, past 90 days, daily points; save the series. Done when each
   query is saved with its parameters.
4. Read from that one series: the 7-day mean over the 28-day mean for the
   rate; the same weeks last year for a fixed season (from a second query
   of the past five years, weekly points), the same days from the moon
   event for Ramadan or Eid. Done when each term has a ratio, a season
   note and a verdict.
5. Convert to Gulf time (UTC+4): charts of 7 days or shorter use the
   viewer's browser time, 30 days or longer use UTC, and 7 to 30 days
   is not stated [S34602]. Done when the zone is in the saved row.
6. Write "below the floor" for terms at or near 0; do not infer.

## Decision points

- A rate above 2.0 with last year's same shape: season, to the
  calendar.
- A rate above 2.0 in Arabic but not English: a subject for the
  Arabic audience; say so.
- Related queries that look like a brand's own campaign: drop them.

## Failure modes

- One query, one spelling.
- Comparing terms from separate queries.
- Treating a single day as a trend.

## Effort

30 minutes a client for the first build; 10 minutes to refresh.

## Settings and limits, read 2026-12-14 [S12900][S12901]

- Data is a sample of real Google searches, anonymised, categorised
  and scaled 0 to 100 against all searches of that place and time
  [S12900]. Two regions with equal scores can differ in raw volume.
- Low-volume terms show 0. Queries with apostrophes and special
  characters are dropped; repeat searches by one person in a short
  span count once; searches made by Google's own products, including
  AI Mode and AI Overviews, are left out [S12900].
- Noise is added on purpose. It is most visible on low-interest
  queries, so a lone spike there is not a search event [S12900].
- Up to 8 groups per comparison and 50 terms per group. There is no
  match for misspellings, synonyms, plural or singular: list each
  [S12901].
- A term typed in Arabic script returns places that use Arabic script.
  To cover Arabic and Latin spelling of one idea in one group, join
  them with `+` [S12901].
- The tool is not a poll: a spike says many people searched, not that
  a topic is liked [S12900].
- The reading above was of the global help pages; a UAE-specific
  setting was not shown there. Run the query with region UAE and
  record the region in the saved row.

- Export a chart as CSV from the chart's Download button; credit
  reused data "Data source: Google Trends" and never cite it with
  Google Ads data [S12907].

- Trending now, Explore and Top versus Rising are different
  surfaces with different matching: read
  [Google Trends surfaces](../frameworks/google-trends-surfaces.md).

## Traps

- Arabic dialect spellings (for example one word written two ways)
  split one interest into two series. Sum them in one `+` group.
- A rising index with a falling base: when the whole region's
  searches surge (a national event), every term moves; compare with
  the anchor term.
- Hourly charts cover 7 days or less and use the viewer's time zone.

## Choosing

- New client, no history: build the groups above with a 90-day
  daily series. Not a 5-year view, which smooths away the week.
- A fixed season (Ramadan, back to school): same dates last year,
  plus the moon offset. Not the last 7 days alone.
- A niche Arabic term near 0: this tool cannot read it. Use
  [named accounts](read-named-accounts.md) or
  [replies](listen-to-replies.md) instead.
- A brand's own name: use it to see lift after a campaign, not to
  size a category.
