# Tools the SEO specialist operates

Verified: 2026-12-06. Quotas and plans change; re-check before building
automation. Each entry: use, key settings, limits, what a program can
do, pitfalls.

## Google Search Console

- Use: the record of clicks, impressions, indexing, links, vitals,
  manual actions ([reports](frameworks/search-console-reports.md)).
- Settings: domain property for the whole site; folder properties per
  language.
- Limits: API returns up to 25,000 rows per request and 50,000 per day
  per search type; Search Analytics 1,200 queries per minute per site;
  URL Inspection 2,000 a day and 600 a minute per site. [S19][S22]
- API: read performance data with dimensions and filters, list and
  submit sitemaps, inspect a URL's indexed state; it does not test a
  live URL's indexability. [S19][S22][unverified]
- Pitfall: anonymised queries are missing from query rows; totals
  differ from the sum of rows. [S19]

## Crawler (for example Screaming Frog SEO Spider, Sitebulb)

- Use: audit crawl in raw and JavaScript-rendered modes; export
  redirects, canonicals, titles, headings, hreflang, structured data,
  inlinks, status codes.
- Settings: user agent, rendering, crawl depth, respect robots, include
  sitemaps, custom extraction, connect to Search Console and analytics.
- API: a desktop crawler can be run headless from the command line to
  schedule crawls and export tabs [unverified]; check the licence terms
  and any crawl cap of the version you use [unverified].
- Pitfall: a crawl finds only linked URLs; add the sitemap and
  analytics landing pages to find orphans.

## Keyword tools (Google Keyword Planner, Semrush, Ahrefs and similar)

- Use: volume estimates, related terms, difficulty, SERP features,
  competitor keywords. Volumes are estimates; label them so.
- Settings: country UAE, language set per research list, data date.
- API: paid keyword and rank data is usually API-accessible on paid
  plans, with unit-based quotas [unverified]; read the plan's limits and
  budget requests; cache results.
- Pitfall: Arabic volume is patchy; cross-check with Search Console
  ([UAE](uae.md)).

## Backlink tools

- Use: referring domains, anchors, lost and new links, competitor gaps.
- API: link data is available by API on paid plans with unit costs
  [unverified]; query only what a report needs.
- Pitfall: authority scores differ by vendor and are not a Google
  signal; Search Console's links report is a sample only and does not
  show nofollow status [unverified].

## Page speed tools

- PageSpeed Insights: lab Lighthouse run plus field data from the Chrome
  User Experience Report (28-day window); falls back to origin data
  when a URL lacks traffic [unverified].
- CrUX API: field metrics by URL or origin and form factor; free; 150
  queries a minute per project; data about two days behind. [S45]
- Pitfall: lab INP does not exist; use total blocking time as a proxy.
  [S24]

## Rank trackers

- Use: positions for a fixed keyword set by device, location, language,
  with SERP feature ownership.
- Settings: country UAE, city, mobile, language; record in the method
  note; Arabic and English sets kept apart.
- API: most trackers offer API export of positions [unverified].
- Pitfall: positions vary by location and personalisation; the tracker
  is a consistent sample, not the truth.

## Analytics (GA4) and tag manager

- Use: organic conversions by landing page; consent-aware setup.
- API: the analytics Data API reads reports under token quotas per
  property [unverified].
- Pitfall: consent banners reduce measured sessions; compare trends
  with Search Console clicks.

## Bing Webmaster Tools and IndexNow

- Use: Bing indexing and AI citation reports; IndexNow sends changed
  URLs to participating engines; it does not guarantee crawling or
  indexing [unverified].
- API: Bing offers a Webmaster API with a key from the tool
  [unverified].

## Business Profile management

- Use: profile edits, posts, review replies, performance data.
- API: access needs approval of a project request; limits are 300
  queries a minute per API and 10 edits a minute per profile
  [unverified].
- Pitfall: edits to name or address can trigger re-verification or
  suspension ([local](playbooks/local-seo.md)).

## Structured data testers

Rich Results Test and URL Inspection for markup and rendered HTML; for
bulk, extract markup in the crawler [unverified].

## Automation pattern

A scheduled job can: pull Search Console data monthly into storage;
crawl weekly and diff against last week; run the rank tracker; alert on
the thresholds in the [monitoring playbook](playbooks/monitoring-report.md).
Keep a human sign-off before any change reaches the site: the agent
specifies, the web-developer implements, the review checklist passes.
