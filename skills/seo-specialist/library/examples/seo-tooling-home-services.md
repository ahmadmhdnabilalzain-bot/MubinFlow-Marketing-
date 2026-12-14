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

- 2,400 area-and-service pages: a licensed crawl, limit 10,000, with
  query strings capped [S4214].
- PSI on 40 sample URLs, not 2,400: the API allows about 36 URLs a
  minute at best [S4214].
- URL Inspection on 600 a day stays under 2,000 a day [S4208].
- Pages are kept or merged by clicks and indexed state
  ([pruning](../../frameworks/pruning-consolidation.md)).

## Non-expert version

We list every area page, see which ones people find, and keep the
useful ones. Nothing is deleted until the managing director agrees.
