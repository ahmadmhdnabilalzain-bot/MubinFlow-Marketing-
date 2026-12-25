# SEO tooling plan: Mahir Home Fix (fictional)

Verified: 2026-12-13

- Client: Mahir Home Fix, a home maintenance firm serving Sharjah and Ajman
- Route: [SEO tool build](../../playbooks/seo-tool-build.md)
- Question: which service-area pages are worth keeping?

## Plan (read by the checker)

```json
{
  "searchConsole": { "propertyType": "domain", "languageFolders": true,
    "domainProperty": true, "bulkExport": true,
    "monthsOfHistoryNeeded": 16,
    "api": { "rowLimit": 25000, "rangeMonths": 6,
      "groupByPageAndQuery": true, "dailyRepeat": false,
      "inspectionsPerDay": 600 } },
  "indexing": { "requestIndexingUrls": 0, "sitemapSubmitted": true },
  "crawl": { "agreedWindow": true, "totalLimit": 10000, "siteUrls": 2400,
    "threads": 5, "psiUrls": 40 },
  "data": { "languages": ["ar", "en"], "location": "AE" },
  "speed": { "templatesTested": 5, "mobileRun": true },
  "bing": { "urlsPerDay": 100 }
}
```

## Why each setting

- 2,400 area-and-service pages: a licensed crawl (the client's licence;
  a new paid one needs the owner), limit 10,000, with query strings
  capped [S4214].
- PSI on 40 sample URLs, not 2,400: the API allows about 36 URLs a
  minute at best [S4214].
- URL Inspection on 600 a day stays under 2,000 a day [S4208].
- Pages are kept or merged by clicks and indexed state
  ([pruning](../../frameworks/pruning-consolidation.md)).

## Non-expert version

We list every area page, see which ones people find, and keep the
useful ones. Nothing is deleted until the client agrees.

## Settings read again, 2026-12-14

- 2,400 URLs fit in one sitemap (limit 50,000 or 50 MB); split by
  template (service, area) anyway so the Page indexing report can be
  filtered per template [S14010][S14000].
- The report's example lists stop at 1,000 URLs, so counts by
  template come from the crawl and the sitemap split, not the list
  [S14000].
- Inspection quota in the plan (600 a day) leaves room; the cap is
  in [S4208].
- "Crawled - currently not indexed" on area pages is common and not a
  fault by itself [S14000]; judge each template by clicks.

## What would change the plan

- Area pages that differ only by the area name: merge or noindex,
  after the client agrees
  ([programmatic](../../frameworks/programmatic-seo-guardrails.md)).
- A lead form that blocks crawlers: test with URL Inspection live.

## Choosing

- This brief (2,400 area-and-service pages): licensed crawl with a
  limit, PSI on 40 samples, template sitemaps. Why not full PSI: the
  quota is far below 2,400.
- A firm with 40 pages: use the cafe plan. Why not the licensed
  crawl: the free limit covers it.
- A firm adding 500 new area pages: see the scaled-content rules in
  [scaled content](../s3/scaled-content-policy.md) first.

## Traps

- Reading the 1,000-URL sample as the whole problem.
- Judging area pages by word count rather than by use.
- Merging pages with no redirect plan.
