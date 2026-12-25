# Playbook: crawl audit settings (Screaming Frog and a free route)

Verified: 2026-12-13

## Trigger

Any crawl for an audit, migration check or monthly watch. Read
[SEO tool build](seo-tool-build.md) first. The audit steps are in
[SEO audit](seo-audit-run.md); this sets the tool so the crawl is
right before anyone reads it. You run no crawler: the client's developer
or the web-developer runs these settings from your written spec. Never
crawl a client site without the developer's agreed time and rate.

## Inputs

Start URL, size of the site, whether it needs JavaScript to show
content, the agreed crawl window, Search Console and PageSpeed keys.

## 1. Crawl total, depth and storage

- Decision rule: the free version stops at 500 URLs; a licence lifts
  the default to 5 million [S4214]. Set a total that fits the site.
- Default: no depth limit for under 10,000 URLs; above that, limit
  folder depth to 6 and the query strings per URL to 2 [S4214].
- Storage: use database storage mode for crawls over a few
  hundred thousand URLs; segments need it [S4214].
- Depart when: a faceted shop; limit query strings first, then count.
- Trap: a 500 URL free crawl read as the whole site.

## 2. Rendering

- Decision rule: Text Only for the raw HTML Google fetches first;
  JavaScript rendering when content or links appear only after
  scripts run [S4214]. Compare both before claiming a rendering fault
  ([JavaScript](javascript-rendering-diagnostics.md)).
- Default: Text Only first, then JavaScript on a sample of 200 URLs.
- Window size: 411 x 731 mobile, 1024 x 768 desktop, up to 8,192 px
  tall [S4214]. Use mobile for Google's mobile-first index.
- Trap: crawling a client-rendered site in text mode and reporting
  "no content".

## 3. Robots, speed and politeness

- Decision rule: respect robots.txt; "ignore but report" shows what
  would be blocked without obeying it [S4214]. Use ignore only on a
  site you own or are cleared to test.
- Speed: default 5 threads, no per-second cap; auto-throttle slows on
  429, 503 or dropped connections [S4214]. Agree the rate with the
  developer, then limit URLs per second rather than threads.
- Retries: set 5xx retries to 1 or 2 to separate blips from faults.
- Trap: 20 threads on shared hosting; the crawl takes the site down.

## 4. Scope: include, exclude, parameters

- Decision rule: crawl the language folders you audit; exclude cart,
  search and calendar traps; keep `/ar/` and `/en/` in one crawl so
  hreflang pairs can be checked ([hreflang](hreflang-pairs.md)).
- Remove tracking parameters by URL rewriting so one page is counted
  once [S4214]. Apply the same list the sitemap uses.
- Trap: an exclude pattern that silently drops the Arabic folder.

## 5. What to extract

- Keep on: page details, directives, canonicals, hreflang, structured
  data, Schema.org and rich result validation [S4214].
- Respect noindex and canonical in the crawl so issue lists show
  indexable pages only; turn "ignore non-indexable for issues" on.
- Custom extraction for fields the CMS template should hold: price,
  prayer-time note, WhatsApp link, `lang` attribute.
- Custom search finds a string on every page (a retired phone
  number, "Dubai" spelled two ways).
- Trap: reading title errors for pages that are noindex on purpose.

## 6. API connections

- Search Console: pull clicks and impressions per URL into the crawl
  to rank issues by traffic.
- PageSpeed Insights: limit 25,000 queries a day and 60 queries per
  100 seconds per user; about 36 URLs a minute at best [S4214].
  Test a sample, not 10,000 URLs [S4212].
- Link data (Majestic, Ahrefs, Moz) only with the client's own key.
- Page classing by a model is done by our Claude seats; add no other
  maker's key to the tool, and never send client personal data.

## 7. Free alternative

- `web_read` maps a site's URLs, crawls up to ten pages and reads a page
  rendered.
- Default: free route under 100 URLs or when no licence is held; it
  checks status, titles, canonicals and links, not JavaScript at scale.
- Depart when: more than 500 URLs, or rendering at scale is needed.
- Trap: treating a 50-page sample as a site audit.


## Read again 2026-12-14

- Screaming Frog's guide was behind a bot check on 2026-12-14 and
  could not be read by curl or the render tool; the settings above
  are from the earlier reading [S4214] and must be re-checked in the
  installed version's menus before a paid audit.
- Google's crawl budget guide is for sites of about 1 million or more
  pages with weekly change, or 10,000 or more with daily change, or
  sites with many "Discovered - currently not indexed" URLs. Others
  need a current sitemap and the Page indexing report only
  [S14019].
- Crawl capacity rises with a healthy site and stable response time
  (including time to first byte) and falls on 5xx or 429; capacity
  is shared across Google's crawlers [S14019]. Your own crawler
  counts against the same host, so run it gently.
- Crawl Stats counts each redirect hop as a request, so a crawler
  that follows chains shows what Google sees [S14017].

## Sizing a crawl of a client-rendered site

- Google fetches the HTML, then every referenced script and style
  separately; each fetch stops at 2MB [S32606]. Pages with a 200
  status wait in a render queue that can take longer than seconds
  [S32607]. A link-only crawl of a script-built menu finds nothing,
  so take the route list from the sitemap, the API or logs.
- Size it in three steps. 1: pilot 100 routes (about 10 per
  template) rendered; record seconds per URL and fetches per URL.
  2: time = routes x seconds / threads, plus 25 per cent for
  retries [judgment]. 3: if it exceeds one off-peak night, split
  by template and run on separate nights.
- Worked case: 12,000 routes, pilot median 6 s, 5 threads:
  12,000 x 6 / 5 = 14,400 s = 4 h; with 25 per cent, 5 h. On a
  fragile host at 2 threads: 12 h, so three nights by template.
- Check: the plan states routes, seconds per URL, threads, hours and
  the per-resource 2MB limit before the crawl runs.

## Advanced methods

1. Two-pass audit. Pass 1 text only, all URLs, at 2 to 3 threads;
   pass 2 rendered on a stratified sample (50 per template) to see
   what script adds.
2. Crawl against list. Crawl the sitemap list and the link crawl
   separately; URLs only in the list are orphans, URLs only in the
   link crawl are missing from the sitemap.
3. Segmented export. Tag URLs by template with a regex segment so
   every issue count is per template.
4. Comparison crawl. Keep last quarter's crawl and use compare mode
   so the report shows added, removed and changed issues.
5. Scheduled low-rate crawl for monitoring: fixed URL list, weekly,
   alert on status, canonical and noindex change.
6. Stop rule. Abort the crawl if the host returns 429 or 5xx for
   more than 2 per cent of requests in a minute.

## Choosing

- Brief: 200-page brochure site. Free route or the free limit; text
  only. Why not a paid licence.
- Brief: 50,000-URL shop. Licence, database storage, query-string
  cap, template segments, rendered sample only.
- Brief: client on a fragile shared host. 1 to 2 threads, off-peak,
  with the developer's agreement. Why not default threads.
- Brief: single-page app. Rendered crawl on the full list of routes
  and a raw-HTML comparison.
- Brief: client wants "a full audit" of a 3-million-URL site. Sample by
  template and log files; a full crawl is not the right tool.

## Quality gate

Save the configuration with the export. `check-seo-tooling.mjs`, run by
the web-developer, flags
a crawl plan with no limit, no rendering decision, ignored robots on a
client site, or speed above the agreed rate. Never claim the crawl
covered what the limits excluded.

## Hand-off

Configuration, crawl date, URLs found and excluded, and the list of
what the crawl could not see.
