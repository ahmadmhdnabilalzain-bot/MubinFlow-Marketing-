# Playbook: SEO tooling, brief to hand-in

Verified: 2026-12-13

## Trigger

Any SEO task that uses Search Console, a crawler, keyword data, a
speed or markup test, or Bing. This is the route; the tool detail is
in four playbooks. Owner rule 4gt: no human uses these tools better,
so each step names its setting.

## Inputs

The brief, client domain and access, language set (Arabic and
English), UAE location, the question to answer, and the budget.

## Steps

1. Frame the question and write the tooling plan in the shape the
   checker reads (`plan.json`, see the script header).
2. Data: the client's export; Search Console property type
   ([settings](search-console-settings.md)); no login taken (4rz).
3. Crawl: configure first, crawl second
   ([crawl settings](crawl-audit-settings.md)).
4. Data: keyword and competitor routes with cost
   ([data routes](keyword-competitor-data.md)).
5. Speed, markup and Bing
   ([tools](speed-schema-bing-tools.md)).
6. The tooling check (`scripts/check-seo-tooling.mjs`) runs on your
   `plan.json` (without commands, it runs on your text); fix every error
   and explain every warning.
7. Read results against the question, not against the report.
8. Hand in with the evidence and the limits.

## Decision rules across tools

- A tool's number is an estimate until a second route agrees; give the
  tool, date and the sample.
- Google's own data beats third-party estimates for the client's site.
- One change at a time per URL set so a gain has one cause.
- Money needs the owner; contacting people and editing a live site need
  the client's release, through the performance-lead.


## Settings read from the vendors, 2026-12-14

- Robots file: one per host, protocol and port; size limit 500 KiB
  (the rest is ignored); cached up to 24 hours, longer on 5xx or 429;
  if it cannot be fetched Google uses the last good copy for up to
  30 days, then crawls as if none existed after that if the site is
  otherwise reachable [S14009].
- Sitemap: at most 50 MB uncompressed or 50,000 URLs per file, UTF-8,
  absolute URLs; Google ignores `priority` and `changefreq` and uses
  `lastmod` only when it is consistently accurate [S14010].
- Search Console: a Domain property covers all subdomains and
  protocols and needs DNS verification; a URL-prefix property covers
  one prefix. An account holds up to 1,000 properties [S14011].
- Page indexing report and Performance report limits are in
  [indexing triage](../frameworks/indexing-triage.md) [S14000].

## Advanced methods

1. Tooling plan as a test. Each tool answers one written question;
   a tool with no question is dropped from the plan.
2. Two-route rule. Any figure that drives a recommendation is read
   from two routes (Google's data, then a crawl or a log); if they
   differ by more than a band, report the gap, not an average.
3. Frozen baseline. Export Search Console, a crawl and speed data on
   day 0 with the date in the file name, so later change is
   measured against a fixed copy.
4. Property choice. Domain property for reading, URL-prefix
   properties per language folder for sitemaps and per-section
   reports; both, not either.
5. Rerunnable checks. Keep each check as a command or script in the
   hand-in so the next specialist reruns it unchanged.

## Choosing

- Brief: audit for a new client with access. Domain property plus
  one crawl plus Keyword Planner. Why not paid suites first: they
  add cost before the free data is read.
- Brief: site on a hosted builder with no server access. Skip log
  files and edge rules; use Search Console and a crawl. Why not a
  log plan the client cannot supply.
- Brief: bilingual site in folders. URL-prefix properties for /ar/
  and /en/ beside the domain property. Why not the domain alone:
  per-language sitemap and report filters are lost.
- Brief: 100,000 URLs. Split sitemaps by template, 50,000 at most
  each, and use a sitemap index [S14010].

## More traps

- Verifying only a URL-prefix property and missing subdomain data.
- A sitemap full of redirecting or noindex URLs.
- Editing the robots file without saving the previous copy.

## Quality gate

- Checker clean of errors; warnings answered in the plan.
- Every claim has a source id and date or is marked [unverified].
- Arabic and English both covered; UAE only (4fq).
- The hand-in lists what the tools could not see.
- A second specialist read: `quality-reviewer`.

## Hand-off

Plan, exports, findings, limits, next step, to the managing
director. Examples: [clinic](../library/examples/seo-tooling-clinic.md),
[cafe](../library/examples/seo-tooling-cafe.md),
[home services](../library/examples/seo-tooling-home-services.md).
