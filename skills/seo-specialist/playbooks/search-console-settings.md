# Playbook: Google Search Console, report by report

Verified: 2026-12-13

## Trigger

Any task that reads, sets up or acts in Search Console for a UAE
client: baseline, audit, traffic drop, launch, migration, report. Read
[SEO tool build](seo-tool-build.md) first for the order of work. Each
item has a decision rule, the Default, when to depart and the Trap.
Report meaning is in [reports](../frameworks/search-console-reports.md)
and Google's own list [S4219]. Where the client has connected Google,
`packages/connect-google` reads it; otherwise work from the client's
export; every setting and button below is pressed by the
client's team or web-developer from your written list.

## Inputs

The client's domain, who owns the property, the sitemap addresses,
the launch or change date, and the question being asked.

## 1. Property type and verification

- Decision rule: a Domain property covers every protocol and
  subdomain and verifies by DNS only; a URL-prefix property covers one
  prefix, so use it to split `/ar/` from `/en/` [S4207].
- Default: one Domain property, plus URL-prefix properties for
  `/ar/` and `/en/` when the site has language folders.
- Limits: 1,000 properties per account [S4207]. Crawl Stats exists only
  for root-level properties [S4205].
- Depart when: DNS is held by an agency you cannot reach; use a
  URL-prefix property and ask for the DNS record in parallel.
- Trap: verifying with a tag the web developer removes at the next
  release; the property then loses access without notice.

## 2. Performance report (Search results)

- Decision rule: pick the question, then the dimension: queries for
  wording, pages for what earns, countries for UAE against the rest,
  devices, search appearance for rich results [S4201].
- Default: last 3 months, web text search, compare with the previous
  period, filter country UAE for UAE clients.
- Search types: web (text and multimodal), image, video, news. Never
  total them; they are different surfaces [S4201].
- Granularity: hourly only in the 24-hour view and preliminary; daily
  for spikes; weekly or monthly to smooth weekends and holidays [S4201].
- Position: the chart uses the topmost result of the whole site; the
  table uses the row's own position [S4201]. Compare like with like.
- Anomalies: read the dated list before blaming the site. On
  2026-12-05 branded-query classification changed and branded clicks
  dropped in the report without any change in Search [S4220].
- Trap: reading average position of a query list as a rank; it is an
  average across all places, devices and times.

## 3. URL Inspection

- Decision rule: the indexed result says what Google holds; the live
  test says what Google would fetch now. Only the indexed result
  shows the Google-selected canonical [S4202].
- Default: inspect the indexed result first; run the live test only
  after a fix.
- Not tested: whether the page is shown for a query, video index
  state in the live test, and other rules [S4202]. "URL is on Google"
  is not a ranking promise.
- Limit: a daily inspection limit per property; through the API,
  2,000 a day and 600 a minute per site [S4202][S4208].
- Trap: inspecting a redirecting URL; results are for the URL given,
  not its target [S4202].

## 4. Request indexing and recrawl

- Decision rule: one or a few URLs, request indexing; many, submit a
  sitemap with `lastmod`. A request fails if the live test finds the
  page non-indexable [S4202].
- Quota: individual requests are limited; asking again does not
  speed the crawl; recrawls take days to weeks [S4211].
- Default: new offer page or fixed template, request once, then wait
  seven days before asking again.
- Trap: pasting 50 URLs one by one; use the sitemap.
- The Indexing API is for job posting and livestream event pages only;
  one URL per request or up to 100 in a batch, and splitting across
  accounts to avoid limits is forbidden [S17052]. Quota is 200 publish
  requests a day [S4210].
  Do not use it for ordinary pages.

## 5. Page indexing report

- Decision rule: indexed is good only for canonical pages; most
  unindexed groups are correct (robots, noindex, duplicates) [S4203].
- Default: open the two groups "Crawled, currently not indexed" and
  "Discovered, currently not indexed" first; they carry quality and
  crawl-budget signals ([triage](../frameworks/indexing-triage.md)).
- Examples are capped at 1,000 URLs per reason [S4203].
- Validate fix: fix every instance first, click once, and do not click
  again until it ends; it takes about two weeks and fails on one
  remaining instance [S4203].
- Faster validation: submit a sitemap of the key pages, filter the
  report to it, then validate [S4203].
- Trap: validating "blocked by robots.txt" for URLs blocked on purpose.

## 6. Sitemaps

- Decision rule: one sitemap of canonical, indexable URLs per
  language folder, in a sitemap index; no noindex or redirected URLs.
- Limits: 50 MB uncompressed (and 50,000 URLs, [S3]); an index cannot
  list another index and must use full URLs [S4206].
- Default: submit the index; check "Success" and the discovered count
  against the CMS count.
- Trap: a sitemap that lists the staging host after a launch.

## 7. Removals

- Decision rule: the tool hides a URL for about 180 days; it does
  not delete, and Google keeps crawling [S4204]. For permanent removal
  use a 404 or 410, `noindex`, or a login.
- Use "Clear snippet" for a stale cache or snippet after a text edit.
- Default: removal request plus the permanent fix on the same day.
- Trap: removal for a leaked page whose URL stays public; fix the
  source first. History keeps six months [S4204].

## 8. Crawl Stats

- Decision rule: read host status, response codes and average
  response time. Sites under about 1,000 pages rarely need it [S103].
- Each hop of a redirect counts as a request [S4205]. A rise in 301
  share after a migration is expected; a rise in 5xx is not.
- Trap: sibling subdomains hide each other; view the parent [S4205].

## 9. Data, API and export

- Interface export shows 1,000 rows; the API pages by `rowLimit` up
  to 25,000 and `startRow` [S4209]. Stop paging when a batch returns
  fewer rows than asked.
- Quotas: Search Analytics has a 10-minute and a daily load quota;
  page-and-query grouping costs most; long ranges cost more
  [S4208]. 1,200 queries a minute per site and per user [S4208].
- Retention is 16 months [S109]. Start the BigQuery bulk export at
  onboarding; it is a daily export and has no backfill [S4218][S101].
- Default: pull by month with date, page, query; save the raw file.
- Trap: re-running last month's full pull daily until quota stops.


## 10. URL Inspection API: what it can and cannot do

- Can: return the indexed version's status for a URL in a property you
  hold: `indexStatusResult`, `ampResult`, `mobileUsabilityResult`,
  `richResultsResult` [S32601][S32603]. Send `inspectionUrl` and
  `siteUrl` (the property: a URL prefix, or `sc-domain:example.com`).
- Cannot: test a live URL. Only the version in the Google index is
  available, so a fix made today does not show; use the tool's live
  test for that (the client's team) [S32601][S4202].
- Limits: 2,000 requests a day and 600 a minute per site; 10,000,000 a
  day and 15,000 a minute per project [S32602]. Plan 20 URLs per
  template, never a full site, and stop on the first quota error.
- Check: before reporting "fixed", say whether the data is indexed or
  live. Worked case: 40 URLs after a release; the API still shows
  the old canonical, so report "not yet recrawled", not "failed".

## 11. Translated results (Search appearance filter)

- Google may translate a result's title link and snippet into 21
  languages, Arabic and English among them; the page opens through
  machine translation and Google hosts no translated page [S32604].
- The 21 (page updated 2025-12-10; read again 2026-12-14) [S38920]:
  Arabic, Bengali, English, French, German, Gujarati, Hindi,
  Indonesian, Kannada, Korean, Malayalam, Marathi, Persian,
  Portuguese, Spanish, Tamil, Telugu, Thai, Turkish, Urdu,
  Vietnamese. Available on mobile and desktop. Not on the list:
  Hebrew, Russian, Japanese, Chinese and Italian; a page in those
  languages is not translated into a listed one by this feature.
- Check: a UAE reader on Arabic, English, Hindi, Urdu, Malayalam,
  Tamil or Bengali settings can meet a translated result; name the
  language before you read the impressions.
- Measure it with the Search appearance filter in the Performance
  report; do not add it to ordinary clicks without saying so [S32604].
- Control: nothing to opt in; `notranslate` opts out of every Google
  translation feature, so use it only on a client decision [S32604].
- Trap: an English page gets Arabic-language impressions through
  translation. It is not a sign the Arabic page works
  ([multilingual](multilingual-seo.md)).

## Read again from Google, 2026-12-14

- Crawl Stats is "aimed at advanced users"; a site with fewer than
  about a thousand pages should not need it; it exists only for
  root-level properties [S14017].
- Crawl Stats lists the URLs Google requested, not canonical URLs; each
  hop of a server-side redirect chain is a separate request; client
  side redirects are not counted; http and https are both included;
  a Domain property shows requests to all child hosts, a sibling host
  does not appear [S14017].
- URL Inspection: only indexed data shows the Google-selected
  canonical; the live test cannot predict it; a video is only
  detected, not shown as indexed, in the live test; there is a daily
  inspection limit per property [S4202][S14018].
- Page indexing: validation and example-list limits are in
  [indexing triage](../frameworks/indexing-triage.md) [S14000].
- The API returns at most 50,000 rows a day per search type, so use
  the bulk export for a large site [S14002][S14013].

## Advanced methods

1. Property map. One Domain property for reading all data, URL-prefix
   properties per language folder and per money template folder, each
   with its own sitemap; the map is written in the hand-off.
2. Sitemap per template. File names carry the template so the Page
   indexing report filter gives an index rate per template.
3. Crawl Stats split. Read response codes, file types and purpose;
   a rise in redirect or 5xx requests after a release is a release
   fault, and requests for parameter URLs are crawl waste.
4. Export discipline. Save the 16-month Performance export, the Page
   indexing sample and the Crawl Stats screenshot on day 0.
5. Inspection sample. Inspect 20 URLs per template through the API
   within the daily limit, and store canonical, last crawl and verdict.
6. Annotation habit. Keep a change log with the same dates the
   report shows, so a line on a chart is matched to an event.

## Choosing

- Brief: small brochure site. Performance, Page indexing and URL
  Inspection only. Why not Crawl Stats: under a thousand pages it adds
  noise [S14017].
- Brief: large shop. Template sitemaps, bulk export and Crawl Stats.
  Why not the interface alone: row limits hide the long tail.
- Brief: migration. Both old and new properties, change of address
  where it applies, and Crawl Stats on the old host.
- Brief: client will not give DNS. URL-prefix property by file or tag
  and ask for the record in parallel.

## Quality gate

Apply by reading `skills/seo-specialist/scripts/check-seo-tooling.mjs` on the
plan, then the specialist reviews each setting against the list.

## Hand-off

The plan, the filters used, the date pulled and what was not
checked, to the performance-lead with the client summary.
