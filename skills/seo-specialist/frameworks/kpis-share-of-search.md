# Framework: KPIs and share of search

Verified: 2026-12-06.

Use when: choosing what the `ranking-report` shows and what the client
is judged on.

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

## Targets

Set targets from the baseline and the forecast range, as a range, with
a review at 90 days. Do not set a target on rank.

## Failure modes

- Celebrating rank gains on terms nobody searches.
- Mixing brand and non-brand so a campaign-driven brand spike looks like
  SEO growth.
- Changing the tracker location mid-year and calling the shift real.
