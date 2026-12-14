# Playbook: crawl audit settings (Screaming Frog and a free route)

Verified: 2026-12-13

## Trigger

Any crawl for an audit, migration check or monthly watch. Read
[SEO tool build](seo-tool-build.md) first. The audit steps are in
[SEO audit](seo-audit-run.md); this sets the tool so the crawl is
right before anyone reads it. Never crawl a client site without the
developer's agreed time and rate.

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
- AI keys (OpenAI, Gemini, Ollama, Anthropic) classify pages in the
  tool; never send client personal data to them.

## 7. Free alternative

- `node tools/web.mjs map <url>` lists URLs; `crawl <url> --limit n`
  reads a few pages; `read <url> --render` shows rendered text.
- Default: free route under 100 URLs or when no licence is held; it
  checks status, titles, canonicals and links, not JavaScript at scale.
- Depart when: more than 500 URLs, or rendering at scale is needed.
- Trap: treating a 50-page sample as a site audit.

## Quality gate

Save the configuration with the export. `check-seo-tooling.mjs` flags
a crawl plan with no limit, no rendering decision, ignored robots on a
client site, or speed above the agreed rate. Never claim the crawl
covered what the limits excluded.

## Hand-off

Configuration, crawl date, URLs found and excluded, and the list of
what the crawl could not see.
