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
- 60 pages: a free desktop crawl run by the client's developer is
  enough (`web_read` reads ten pages at most); threads held at 3 on
  shared hosting [S4214].
- Local demand comes from Places and Search Console queries, not from
  Keyword Planner bands, which hide small terms [S4217].
- Bing: sitemap and IndexNow only; the work stops there [S4215].

## Non-expert version

We check that the cafe's menu and branch pages are on Google, that
they load fast on a phone, and which words bring people in. It is a
small site, so we use the free tools and keep the crawl gentle.

## Settings read again, 2026-12-14

- Local ranking rests on a verified profile, complete and accurate
  details (address, hours, category, extras such as parking or
  Wi-Fi) [S14012]. The plan's first fix is the profile, not the site.
- A 60-URL sitemap is far below the 50,000-URL file limit; one file
  is enough [S14010]. Keep `lastmod` true or leave it out.
- A URL-prefix property is acceptable for one host; the Domain
  property needs DNS access the cafe may not hold [S14011].
- Robots file under 500 KiB, cached about 24 hours: a fix to a wrong
  block shows within a day of the next fetch [S14009].

## What would change the plan

- A third branch: add per-branch pages and one profile each; do not
  add city-spread pages.
- Menu in PDF or image only: rebuild as text before any keyword work.
- A builder that blocks edits to robots or titles: record it as a
  platform limit and use profile and review work instead.

## Choosing

- This brief (small local site, two branches): free tools, profile
  first, three templates for speed. Why not a paid crawler or
  Keyword Planner bands: the terms are too small to show.
- A cafe chain of 15 or more branches: use the multi-location
  playbook ([multi-location](../../playbooks/local-seo-multi-location.md)).
  Why not copy this plan: it has no branch pages.
- A cafe with delivery apps as the main channel: marketplace route
  ([marketplaces](../../playbooks/marketplace-and-feed-seo.md)).

## Traps

- Asking for indexing on 60 pages to look busy: two key pages is the
  plan's cap.
- Quoting "near me" volumes the tools cannot show.
- Changing the profile name to add keywords; it risks suspension.
