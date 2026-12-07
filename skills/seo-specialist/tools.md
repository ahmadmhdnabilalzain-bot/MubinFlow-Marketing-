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
  live URL's indexability. [S19][S22][S52]
- Pitfall: anonymised queries are missing from query rows; totals
  differ from the sum of rows. [S19]

## Crawler (for example Screaming Frog SEO Spider, Sitebulb)

- Use: audit crawl in raw and JavaScript-rendered modes; export
  redirects, canonicals, titles, headings, hreflang, structured data,
  inlinks, status codes.
- Settings: user agent, rendering, crawl depth, respect robots, include
  sitemaps, custom extraction, connect to Search Console and analytics.
- API: a desktop crawler can be run headless from the command line to
  schedule crawls and export tabs [S84]; check the licence terms
  and any crawl cap of the version you use [unverified].
- Pitfall: a crawl finds only linked URLs; add the sitemap and
  analytics landing pages to find orphans.

## Keyword tools (Google Keyword Planner, Semrush, Ahrefs and similar)

- Use: volume estimates, related terms, difficulty, SERP features,
  competitor keywords. Volumes are estimates; label them so.
- Settings: country UAE, language set per research list, data date.
- API: paid keyword and rank data is usually API-accessible on paid
  plans, with unit-based quotas [S81][S83]; read the plan's limits and
  budget requests; cache results.
- Pitfall: Arabic volume is patchy; cross-check with Search Console
  ([UAE](uae.md)).

## Backlink tools

- Use: referring domains, anchors, lost and new links, competitor gaps.
- API: link data is available by API on paid plans with unit costs
  [S82]; query only what a report needs.
- Pitfall: authority scores differ by vendor and are not a Google
  signal; Search Console's links report is a sample only and does not
  show nofollow status [S102].

## Page speed tools

- PageSpeed Insights: lab Lighthouse run plus field data from the Chrome
  User Experience Report (28-day window); falls back to origin data
  when a URL lacks traffic [S79].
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
  property [S80].
- Pitfall: consent banners reduce measured sessions; compare trends
  with Search Console clicks.

## Bing Webmaster Tools and IndexNow

- Use: Bing indexing and AI citation reports; IndexNow sends changed
  URLs to participating engines; it does not guarantee crawling or
  indexing [S74][S75].
- API: Bing offers a Webmaster API with a key from the tool
  [S76].

## Business Profile management

- Use: profile edits, posts, review replies, performance data.
- API: access needs approval of a project request; limits are 300
  queries a minute per API and 10 edits a minute per profile
  [S71][S72].
- Pitfall: edits to name or address can trigger re-verification or
  suspension ([local](playbooks/local-seo.md)).

## Structured data testers

Rich Results Test and URL Inspection for markup and rendered HTML; for
bulk, extract markup in the crawler [unverified].

## Automation pattern

A scheduled job can: pull Search Console data monthly into storage;
crawl weekly and diff against last week; run the rank tracker; alert on
the thresholds in the [monitoring playbook](playbooks/monitoring-report.md).
Every change to a live site is prepared for a person's release (or
applied under a standing release): the agent specifies, the
web-developer implements, the change-set review passes.

## Limits this pack owns

The platform-specs and measurement packs do not hold these; this pack
is their home, with the sources:

- Sitemap file: 50,000 URLs or 50 MB uncompressed. [S3]
- Crawler fetch: first 2 MB of an HTML file, each resource its own 2 MB
  limit; 64 MB for PDFs. [S15]
- Search Console performance data: last 16 months. [S109]
- Search Console API: 25,000 rows a request, 50,000 rows a day per
  search type, query and inspection quotas. [S19][S22][S100]

## site_look (the agency's own tool)

- Use: see one page of the client's own site as a person does, and
  read facts measured in it (title, headings, links, forms, weight,
  load times, console errors, fonts, colours).
- Settings: `address` and `view` (`desktop` or `mobile`); nothing else.
- Limits: twelve looks a task at the client's pages and six at a rival's
  own website, a failed look counted; 45 seconds a look; up to four
  pictures. Only the client's own site, a link given at intake, and a
  rival's own website that a signed research dossier or competitor
  watch names. The assessments come before the dossier, so they look at
  no rival's site. Private and local addresses are refused.
- Does not: type, log in, send a form or keep a cookie. A page behind a
  sign-in is refused: write "not seen: behind a sign-in".
- Pitfall: a load time is one lab reading from one machine; a fact
  that could not be measured says so, and is never filled in.
