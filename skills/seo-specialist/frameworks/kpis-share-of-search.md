# Framework: KPIs and share of search

Verified: 2026-12-14.

Use when: choosing what the `ranking-report` shows and what the client
is judged on.

Say two things in every report. Domain authority is not an outcome: it
is a vendor's score and never the result the client is judged on.
Write this line in the report: "English and Arabic scores are never
blended into one number." Report each language apart, as a range.

## The SEO KPIs under the strategy's KPI tree

The KPI tree is owned by `marketing-strategy`; KPI names, definitions
and formulas live in the measurement pack
([measurement](../../measurement/SKILL.md): its traffic and conversion
KPI file and its reporting cadence file). Use those names. This file
only says which of them the SEO report leads with, and the SEO working
terms that the measurement pack does not define (non-brand, share of
search).

Business outcome first: organic leads, bookings or orders with revenue
(from analytics, using the client's agreed conversion events). Beneath:

1. Non-brand organic clicks (Search Console). The main visibility KPI,
   because brand clicks mostly reflect demand created elsewhere.
2. Non-brand impressions: the leading indicator.
3. Organic conversion rate and conversions by landing page.
4. Indexed valid pages and the share of mapped URLs indexed.
5. Tracked-keyword visibility: share of tracked terms in the top 3, top
   10, with the tracker's device and location settings stated.
6. Core Web Vitals pass rate by URL group ([framework](core-web-vitals.md)).
7. Referring domains won in the month, quality-checked.
8. Local: profile views, calls, direction requests, review count and
   rating ([local](../playbooks/local-seo.md)).

Do not report: "domain authority" as an outcome, total keywords ranked,
or average position across all queries without a distribution.

## Brand versus non-brand

Define a brand-term list per client in Latin and Arabic script with
common misspellings, store it, and apply the same list every month. A
query that includes the brand is brand; changes to the list are logged
and the history restated.

## Share of search

Definition: a brand's share of search interest among a defined set of
competitor brands, using branded query volume, measured the same way each
period. It is used as a market-share leading indicator. The IPA
published work by Les Binet on it [S105]; correlation with market
share varies by category and country, so use it as a trend, not a forecast.

Procedure [judgment]:
1. Choose the competitor set (4 to 8 brands) the client actually loses
   customers to.
2. List each brand's search names in English and Arabic.
3. Collect monthly volumes from one source (Google Trends relative
   values, or a keyword tool's export) and stay with it. Trends is
   sampled and relative (0 to 100) [S86], so compare within one
   pull.
4. Share = client brand volume divided by the sum across the set.
5. Report the trend over 6 to 12 months, not a month-on-month change.

Wrong move: reporting share of search for a brand with a tiny search
volume; the figure is noise below a few hundred monthly searches
[judgment]. Fixture example: Sahaab and Tharwa are local firms with low
brand volume; use branded impressions in Search Console instead.

## Impression share floors (paid data beside organic)

- Google Ads reports search impression share, top and absolute top
  share, click share and exact match share from 0.1 to 1. Any real
  value below 0.1 comes back as 0.0999 [S32605]. That row is a
  floor, not a measurement.
- Auction insights shows nothing when impression share is below 10%
  [S32609]. A rival's missing row can mean it is under 10%, not that
  it was absent.
- Check before charting: 1. mark every 0.0999 as "below 10%"; 2. never
  average or sum floors; 3. a move from 0.0999 to 0.31 is "at least
  three times", not exactly three; 4. do not compare a floor with an
  organic share of search.
- Worked case: four weeks at 0.0999 then 0.31 on a brand term: report
  "from below 10% to 31%", and ask the paid team before crediting SEO.

## Targets

Set targets from the baseline and the forecast range, as a range, with
a review at 90 days. Do not set a target on rank.

## Failure modes

- Celebrating rank gains on terms nobody searches.
- Mixing brand and non-brand so a campaign-driven brand spike looks like
  SEO growth.
- Changing the tracker location mid-year and calling the shift real.

## Data rules read from the vendors, 2026-12-14

- Search Console chart totals are aggregated by property; the table
  is by page for Pages and Search appearance, and by property for
  Queries, Countries, Devices and Dates. Totals can differ between
  chart and table, and that is not an error [S14001].
- Average position is the topmost result per query. A page with two
  listings counts once in the chart [S14001].
- The newest days are preliminary and move for some hours; do not
  report the last 2 days [S14001].
- The API returns at most 50,000 rows a day per search type, sorted
  by clicks, so the long tail of queries is missing; page through
  with startRow in steps of 25,000. Request totals without the page
  or query dimension, or they undercount [S14002].
- Google Trends is a sample, normalised to 0 to 100 by the share of
  all searches in that place and time; low-volume terms show 0;
  apostrophes and special characters are filtered; statistical noise
  makes low-interest spikes unreal [S14003].

## Advanced methods

1. Brand split by regex. Build one regex of brand names in Latin and
   Arabic script and misspellings, apply it to a query export, store
   the regex with the date, and restate history when it changes.
2. Visibility distribution, not mean. Report the share of non-brand
   clicks by position band (1 to 3, 4 to 10, 11 to 20) so a gain
   from page 2 to page 1 is visible when the mean hides it.
3. Share of search with one pull. Put all brands in one Trends
   comparison (up to 8 groups of up to 50 terms, joined with +
   for spellings) so the 0 to 100 scale is shared [S14004].
4. Leading and lagging pairs. Pair non-brand impressions (leads by
   weeks) with non-brand clicks and organic conversions (lag).
5. Seasonality control. Compare the same weeks of the year, and in
   the UAE mark Ramadan, Eid and summer weeks by their Hijri and
   Gregorian dates before reading any trend.

## Choosing

- Brief: lead-gen firm, low volume. Lead with organic leads and
  non-brand clicks; skip share of search. Why not it: the brand
  volume is below a few hundred a month, so it is noise.
- Brief: retail brand with 4 or more rivals and steady brand demand.
  Share of search over 12 months beside sales. Why not rank: rank
  moves with tracker settings.
- Brief: client wants one number. Give non-brand clicks with the
  range; do not give "keywords ranked".
- Brief: new site, no history. Use impressions and indexed share as
  the leading pair for the first 90 days; clicks follow.

## More traps

- Using the API for a large site and calling it the full query set.
- Putting Trends values from two pulls in one chart.
- Counting a brand regex that also matches a common word.
