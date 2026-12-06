# Framework: Search Console and analytics reports that matter

Verified: 2026-12-06.

Use when: baselining, diagnosing or reporting. Not for: replacing a
rank tracker; Search Console reports averages, not a position for a
fixed set of terms.

## Reports and what each answers

- Performance (Search results): clicks, impressions, CTR, average
  position by query, page, country, device and search appearance. The
  newest data is preliminary; the default view
  is the last 3 months. [S50] Use it for non-brand clicks and for the
  query and page behind any movement.
- Page indexing: why URLs are or are not indexed; states include
  "Crawled - currently not indexed" and "Discovered - currently not
  indexed". Example URL lists are capped at 1,000. [S17]
- Core Web Vitals: field data from a 28-day window by URL group. [S25]
- Crawl Stats (domain properties): requests by response and purpose,
  host status. Sites under about 1,000 pages rarely need it [S103].
- Links: a sample, not a full list; tables show up to 1,000 rows and
  exports up to 100,000 [S102]. Use it for top linking sites, not
  for counts.
- Insights: query and page trends, and Search generative AI feature
  groups where rolled out [S94].
- Manual actions and Security issues: check at the start of every audit
  and every report.

## AI features in Search Console

AI Overview and AI Mode clicks and impressions are counted inside the
standard Performance data; they are not split out as a separate filter
in the standard report [S93]. Do not report "AI traffic" from
this report; report what Google shows (see
[zero-click and AI answers](zero-click-ai.md)).

## Limits that change how you work

- The API returns at most 50,000 rows per day per search type per site
  (sorted by clicks), with up to 25,000 rows per request. [S19][S100][S53]
  The web interface exports 1,000 rows. [S19][S51]
- Anonymised queries (asked by only a few users) never appear in query
  tables but count in totals, so query rows can sum to less than the
  total. [S19]
- Search Analytics API quota: 1,200 queries per minute per site;
  URL Inspection: 2,000 queries a day and 600 a minute per site. [S22]
- URL Inspection reports on the indexed version; it cannot test a live
  URL's indexability through the API [S52].
- Search Console keeps the last 16 months of performance data and
  older data cannot be recovered [S109]; export monthly
  to keep longer history, or enable the BigQuery bulk export, which has
  no backfill, so start it at onboarding [S101].

## Setup in the first week

1. Verify a domain property (DNS) so all protocols and subdomains are
   included; add URL-prefix properties for `/ar/` and `/en/` folders
   to read languages separately.
2. Link Search Console to analytics.
3. Start a monthly export of query and page data.
4. Add the team's service account for API reads.

## Analytics (GA4) checks

- Organic is defined by the default channel grouping; verify that
  paid, email and social are tagged so organic is not inflated.
- Landing page by organic for revenue or leads; use the key events the
  `client-brief` defines.
- Brand versus non-brand: build the split in Search Console with a
  regular expression of brand terms in Latin and Arabic script and
  misspellings; apply the same list every month. See
  [KPIs](kpis-share-of-search.md) and the
  [measurement pack](../../measurement/SKILL.md).

## Reading discipline

- Compare like for like: same days of week, same device, same country.
- Position averages hide spread: an impression-weighted average
  position moves when a page starts ranking for new low terms. Look at
  the query-level distribution before declaring a rank "drop".
- A click fall with stable impressions is a CTR problem (snippet, AI
  answer, SERP feature); a fall in both is a visibility problem.

## Failure modes

- Reporting total clicks including brand, hiding the non-brand trend.
- Quoting the Links report as a backlink count.
- Missing 16-month history because nobody exported.
