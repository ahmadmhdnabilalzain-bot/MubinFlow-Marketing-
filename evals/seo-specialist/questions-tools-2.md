# Questions (tool mastery T4, part 2): seo-specialist

Same rules as part 1. Q19 to Q36; expert questions are marked.

### Q19
What does Keyword Planner need before it gives ideas, and what does it hide?

Expected: A Google Ads account with billing set up; very low-volume and
sensitive terms return no data.

File: playbooks/keyword-competitor-data.md 1

### Q20
Why not read Keyword Planner 'competition' as organic difficulty?

Expected: It measures advertiser competition on paid auctions, not organic
ranking difficulty.

File: playbooks/keyword-competitor-data.md 1

### Q21
PSI field data window and pass rule?

Expected: Trailing 28 days of Chrome users; pass when INP, LCP and CLS at the
75th percentile are all Good.

File: playbooks/speed-schema-bing-tools.md 1

### Q22
Lighthouse performance weights?

Expected: FCP 10, Speed Index 10, LCP 25, TBT 30, CLS 25 percent.

File: playbooks/speed-schema-bing-tools.md 1

### Q23
Bing daily URL submission quota and its reset?

Expected: 10,000 URLs per domain a day, reset at midnight UTC; IndexNow is
recommended.

File: playbooks/speed-schema-bing-tools.md 3

### Q24
(expert) Indexing API daily publish quota and who may use it?

Expected: 200 publish requests a day per project; for job posting and livestream
pages only, not ordinary pages.

File: playbooks/search-console-settings.md 4

### Q25
An export shows 38,000 clicks, the sum of query rows shows 31,000. Why?

Expected: Anonymised queries count in totals but are never listed in query rows.

File: playbooks/search-console-settings.md 9

### Q26
(expert) PSI shows a page with Good field LCP but lab score 52. Which do you
report and what do you do?

Expected: Report the field result (Good at the 75th percentile, page or origin
level). Use the lab trace only to find TBT causes; do not spend work on the
score.

File: playbooks/speed-schema-bing-tools.md 1

### Q27
(expert) the site redirects www to non-www and Search Console shows a URL-prefix
property for www only. What breaks?

Expected: Data moves to the target host and the www property goes silent; a
Domain property covers both. Crawl Stats hops are counted as requests on each
host.

File: playbooks/search-console-settings.md 1, 8

### Q28
(expert) a daily script pulls six months by page and query and starts failing
with quota exceeded after one query. Cause and fix?

Expected: Long-term load quota, because page-and-query over a long range is the
costliest shape; pull monthly, store results, never re-query the same data.

File: playbooks/search-console-settings.md 9

### Q29
(expert) you changed a template and want 3,000 URLs recrawled today. What do you
do and what should you not do?

Expected: Submit sitemap with updated lastmod; do not click request indexing
3,000 times or repeat requests; recrawl takes days to weeks.

File: playbooks/search-console-settings.md 4

### Q30
(expert) a crawl excludes a regex for '/search' and drops half the Arabic
folder. How do you detect and prevent it?

Expected: Compare URL counts per language folder against the sitemap and CMS;
test exclude patterns on a list first; keep a saved config.

File: playbooks/crawl-audit-settings.md 4

### Q31
(expert) after 5 December 2026 branded clicks fall 12 percent with no change in
rankings. What do you check first?

Expected: The data anomalies list: branded-query classification changed on
2026-12-05, internal to Search Console; annotate, do not alarm the client.

File: playbooks/search-console-settings.md 2

### Q32
(expert) PSI falls back to origin data for a new service page. What do you tell
the client and what do you not claim?

Expected: The page has too little field data, so the shown pass or fail is for
the whole origin. Say so; do not claim the page passes. Re-read after the page
gains traffic over 28 days.

File: playbooks/speed-schema-bing-tools.md 1

### Q33
(expert) A crawl with Respect noindex and Respect canonical off reports 900
duplicate titles. After switching both on the count is 40. Which is true and
why?

Expected: Both counts are true for different sets: the first counts all fetched
URLs including canonicalised and noindexed copies; the second counts indexable
pages, which is what Google may index. Report the second and list the first as
crawl waste.

File: playbooks/crawl-audit-settings.md 5

### Q34
(expert) Why submit a sitemap-filtered validation rather than validating the
whole 'Crawled, not indexed' group?

Expected: A request limited to a subset of important URLs can finish faster than
one covering every affected URL; and the group often needs a content decision,
not a technical fix.

File: playbooks/search-console-settings.md 5

### Q35
(expert) You need 24 months of query history by page for a client onboarded in
month 1. Which routes exist and what is lost?

Expected: Search Console keeps 16 months, so at most 16 can be pulled by API
now; start the BigQuery bulk export today (no backfill) and store monthly pulls.
Months 17 to 24 cannot be recovered.

File: playbooks/search-console-settings.md 9

### Q36
(expert) A script submits 2,500 URLs a day to the Bing URL API and also
IndexNow. Is that a problem and what would you set?

Expected: The API quota is 10,000 a day per domain, so volume is fine; but
IndexNow already covers Bing and other engines, so drop the duplicate API route
and submit changed URLs only.

File: playbooks/speed-schema-bing-tools.md 3
