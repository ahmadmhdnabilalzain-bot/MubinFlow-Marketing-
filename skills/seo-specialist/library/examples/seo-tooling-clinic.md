# SEO tooling plan: Lamar Dental Clinic (fictional)

Verified: 2026-12-13

- Client: Lamar Dental Clinic, a dental clinic in Dubai with Arabic and English
  pages
- Route: [SEO tool build](../../playbooks/seo-tool-build.md)
- Question: why do booking pages lose clicks since the redesign?

## Plan (read by the checker)

```json
{
  "searchConsole": { "propertyType": "domain", "languageFolders": true,
    "domainProperty": true, "crawlStatsNeeded": true,
    "bulkExport": true, "monthsOfHistoryNeeded": 12,
    "api": { "rowLimit": 25000, "rangeMonths": 3,
      "groupByPageAndQuery": true, "dailyRepeat": false,
      "inspectionsPerDay": 150 } },
  "indexing": { "requestIndexingUrls": 4, "sitemapSubmitted": true },
  "crawl": { "agreedWindow": true, "totalLimit": 0, "siteUrls": 420,
    "threads": 5, "jsSiteSuspected": true,
    "renderingDecision": "text first, js on 100 urls" },
  "data": { "languages": ["ar", "en"], "location": "AE" },
  "speed": { "templatesTested": 4, "mobileRun": true },
  "bing": { "urlsPerDay": 20 }
}
```

## Why each setting

- Domain property by DNS, plus `/ar/` and `/en/` prefixes, so the
  language split is clean [S4207].
- Month-by-month API pull with page and query, saved, so quota is not
  burned and 16 months is not lost [S4208][S109].
- Crawl text first (the redesign is script-built), then JavaScript on
  100 URLs; the 420-URL site is above the free 500 only if it grows
  [S4214].
- Four templates in mobile: home, treatment, doctor, booking [S4212].
- Arabic and English keyword sets for UAE [S4217].
- Finding to test: booking pages lose indexed state after the
  redesign; compare indexed against live in URL Inspection [S4202].

## Non-expert version

The clinic's new site may hide its booking pages from Google. We set
up the free Google reports properly, crawl the site as Google sees
it, and check speed on the four page types. We change nothing on the
live site until the managing director signs off.
