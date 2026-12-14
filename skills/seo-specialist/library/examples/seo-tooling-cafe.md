# SEO tooling plan: Qahwa Corner Cafe (fictional)

Verified: 2026-12-13

- Client: Qahwa Corner Cafe, a two-branch cafe in Abu Dhabi
- Route: [SEO tool build](../../playbooks/seo-tool-build.md)
- Question: are we found for coffee and brunch near each branch?

## Plan (read by the checker)

```json
{
  "searchConsole": { "propertyType": "url-prefix", "languageFolders": false,
    "domainProperty": false, "bulkExport": false,
    "monthsOfHistoryNeeded": 6,
    "api": { "rowLimit": 5000, "rangeMonths": 1 } },
  "indexing": { "requestIndexingUrls": 2, "sitemapSubmitted": true },
  "crawl": { "agreedWindow": true, "totalLimit": 0, "siteUrls": 60,
    "threads": 3, "ignoreRobots": false },
  "data": { "languages": ["ar", "en"], "location": "AE" },
  "speed": { "templatesTested": 3, "mobileRun": true },
  "bing": { "urlsPerDay": 5 }
}
```

## Why each setting

- One host and one language folder: a URL-prefix property is enough
  [S4207]; DNS verification is requested later for a Domain property.
- 60 pages: the free crawl or `tools/web.mjs crawl` is enough; threads
  held at 3 on shared hosting [S4214].
- Local demand comes from Places and Search Console queries, not from
  Keyword Planner bands, which hide small terms [S4217].
- Bing: sitemap and IndexNow only; the work stops there [S4215].

## Non-expert version

We check that the cafe's menu and branch pages are on Google, that
they load fast on a phone, and which words bring people in. It is a
small site, so we use the free tools and keep the crawl gentle.
