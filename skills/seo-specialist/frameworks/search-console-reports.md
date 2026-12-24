# Framework: Search Console and analytics reports that matter

Verified: 2026-12-14.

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
- Core Web Vitals: field data by URL group and device, status from the
  worst metric; a fix is checked in a 28-day monitoring session. [S25]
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

Google has a
Generative AI performance report, rolled out to all properties on 31
August 2026. It shows clicks, impressions and CTR for AI Overviews
and AI Mode by page, device and country; it is empty if the property
is excluded from the features or has too few impressions; it leaves
out Search Labs experiments and the Gemini app [S14061]. The start
dates of each AI-feature report and filter are in
[Search Console API](../../google-data/search-console-api.md) (the
`scope=generativeAi` data starts 18 May 2026; the report reached all
properties on 31 August 2026). Report these
figures as "in Google's AI features" and keep them apart from classic
Performance; do not call them total AI traffic (see
[zero-click and AI answers](zero-click-ai.md)).

## Limits that change how you work

- The API returns at most 50,000 rows per day per search type per site
  (sorted by clicks), with up to 25,000 rows per request. [S19][S100][S53]
  The web interface exports 1,000 rows. [S19][S51]
- Anonymised queries (asked by only a few users) never appear in query
  tables but count in totals, so query rows can sum to less than the
  total. [S19]
- The floor is on the query, not on impressions: a query that is not
  issued by more than a few dozen users over two to three months is
  anonymised [S38921]. Google states no numeric impression floor for a
  row; say "no floor stated" and never invent one.
- Any filter drops anonymised queries from the table: "contains" plus
  "does not contain" can sum to less than the chart total (example in
  the source: 175 + 275 = 450 against 550) [S38921]. Queries,
  pages, countries, devices and search appearances: only the query
  and page tables are row-limited; country, device and appearance
  tables show all data [S38921].
- Worked case: query rows sum to 5 800 clicks, the chart says 8 200.
  The 2 400 gap is anonymised queries, not an error; report the gap
  as a share (29 per cent) and do not rank it.
- Search Analytics API quota: 1,200 queries per minute per site;
  URL Inspection: 2,000 queries a day and 600 a minute per site. [S22]
- URL Inspection reports on the indexed version; it cannot test a live
  URL's indexability through the API [S52].
- Search Console keeps the last 16 months of performance data and
  older data cannot be recovered [S109]; export monthly
  to keep longer history, or enable the BigQuery bulk export, which has
  no backfill, so start it at onboarding [S101].

## Clean an export first

Use when: a script or sheet totals Search Console files ("combine the
exports", "append this month's file", "weekly pull", "the numbers do not
match the console"). Clean before any sum. Reason: a repeated day adds
its clicks and impressions twice, so totals rise by that day's share
and every trend after it bends. [judgment]

1. **Overlaps repeat rows.** Two exports whose date ranges share days
   carry the same rows twice. Row key: date, query, page, device,
   country. Drop exact duplicates on the key before any sum, and
   report how many rows were dropped and which dates overlapped. Two
   rows with the same key but different numbers are a conflict: keep
   the later export, list the conflict, never add them.
2. **A cap day is truncated.** A day with exactly 1,000 rows in an
   interface export hit the cap [S19][S51]. Warn on it by date; never
   total it silently. Say the day is a floor, and pull it again by the
   API, which returns far more rows [S19][S100].
3. **Zero-impression rows** stay in row counts; leave them out of any
   position average, because their position means nothing.
4. **Position is an average weighted by impressions**, never a plain
   mean of the rows.
5. **The script** is deterministic (same files in, same output out,
   sorted before it prints), runs in under 30 seconds on a quarter of
   data, and ships with at least eight unit tests: overlap, cap day,
   zero rows, empty file, one device, ties, ordering and a known total
   checked by hand.

Output first lines: rows read, rows dropped as duplicates, cap days
warned, total clicks and impressions after cleaning. If the total
still differs from the console, say what the gap can be (anonymised
queries, preliminary days) and that the cause is not established. [S19]

Worked case (fictional): a client sends a March export and an April
export that share the last three days of March. Read: the key shows
those three days in both files, so their rows appear twice; drop the
second copy and report the count (for example 2,140 rows dropped, three
dates). One of the days has exactly 1,000 rows: warn that it is a
floor. Position is then weighted by impressions over the kept rows.
Without cleaning, March clicks would sit about a tenth too high and
April would seem to start with a fall.

## Setup in the first week

1. Verify a domain property (the client or their administrator adds
   the DNS record we supply) so all protocols and subdomains are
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

## Advanced methods

1. Query-class tables. Classify queries by regex into brand,
   non-brand, question, local and Arabic script, and keep the regex
   file under version control; every report uses the same file.
2. Page-group filters. Name page groups by regex (service, article,
   city) so each report shows the group, not single URLs.
3. Compare mode. Compare 28 days with the same 28 days of the previous
   year, and flag Ramadan and Eid shifts on both sides.
4. Tail check. Count queries with one impression; a rising share
   suggests long-tail growth or AI-feature impressions; read it
   beside the generative AI report [S14061].
5. Sampling discipline. Links data is a sample; Performance rows past
   the API cap are lost; state both limits in every export note.
6. Join to analytics by landing page and week, not day, because the
   two sources attribute days differently.

## Choosing

- Brief: monthly client report. Performance (non-brand clicks), Page
  indexing summary, one AI report line. Why not every report: noise.
- Brief: diagnosis of a drop. Performance by page and query, Page
  indexing, Crawl stats, Manual actions, Security issues, in that
  order.
- Brief: question about AI exposure. Generative AI performance report
  first; classic Performance is not a substitute [S14061].
- Brief: link claim from a vendor. Search Console links as a sample
  only; do not quote counts.
