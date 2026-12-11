# Playbook: log-file analysis

Verified: 2026-12-10.

Server logs show what bots actually fetched. Every other tool shows what
a crawler or a report says. Use logs to settle questions that tools can
only guess at: whether Google reaches the pages that matter, what it
wastes time on, and which AI crawlers take content.

## Trigger

- A site over about 10,000 indexable URLs, or a store with filters, where
  Search Console shows many "Discovered - currently not indexed" pages.
- Before or after a migration ([migration](migration-protection.md)).
- Key pages are slow to appear in the index after publishing.
- The client asks what AI crawlers do on the site, or needs a robots.txt
  decision on them.

Do not run it for a small brochure site: the Crawl Stats report is aimed
at sites over a thousand pages, and Google says its crawl-budget guide is
for sites of a million-plus pages changing weekly, or ten thousand-plus
changing daily, or with many unindexed discovered URLs. [S116][S110]
For small sites a log read is a diagnosis aid, never a "crawl budget
problem" claim.

## Inputs

- `access-checklist`: whether the client or host can export logs.
- `seo-audit`, if one exists: the template list and known problems.
- `client-brief` and `measurement-plan`: which pages earn revenue.
- The AI access decision, if the client has made one
  ([ai-search](../../ai-search/SKILL.md) holds the decision method).

## Steps

1. **Ask for the logs.** Request 30 days at least, from the edge or CDN
   and from the origin, with: time and zone, host, full URL with query,
   status, bytes, response time, user agent, IP, cache result. Hand the
   request to the web-developer; do not touch the live system.
   Done when a file or a stated reason for none is in the folder. [judgment]
2. **Check the logs are complete.** If a CDN answers from cache, origin
   logs omit those requests. Compare daily totals with the Crawl Stats
   report total crawl requests: a big gap means logs miss a layer. [S116]
   Done when the source layer is named in the note.
3. **Verify the bots.** A user-agent string is a claim, not proof.
   Reverse-resolve the IP, check the name ends in `googlebot.com`,
   `google.com` or `googleusercontent.com`, then resolve that name forward
   and require the original IP. At scale, match against Google's
   published address files. [S115] OpenAI publishes address files for
   OAI-SearchBot, GPTBot and ChatGPT-User. [S78] Done when every bot
   class reports "verified" and "claimed only" as separate counts.
4. **Split by crawler.** Googlebot Smartphone and Desktop share a token;
   Google mostly indexes the mobile version, so most requests should be
   the mobile crawler. [S114] Separate Googlebot-Image and
   Googlebot-Video from web crawling. [S117] Then Bing, then AI crawlers
   by purpose, then everything else. Done when the shares sum to 100.
5. **Group URLs by template.** Map paths to templates (home, category,
   product, article, filter, search, account, asset). Strip query
   strings into a parameter list. Done when under 5 per cent of
   requests are "unclassified".
6. **Measure the waste.** For Googlebot, count requests by class:
   indexable 200 pages; parameter or filter URLs; redirects; 404 and 410;
   soft 404 candidates; 5xx and 429; robots-blocked fetches; URLs with
   `noindex`. Google names duplicates, soft 404s and long redirect chains
   as the main wastes. [S110] Done when each class has a count and a
   share of Googlebot requests.
7. **Measure the coverage.** For the money templates, list every URL
   in the sitemap and mark the last Googlebot fetch date. Compare with the
   crawl made by your own crawler: URLs in the logs but not the crawl are
   orphans or legacy; URLs in the crawl but not in logs are unreached.
   Done when you can say "N of M important pages have not been fetched in
   30 days".
8. **Check health.** Look at response time (median and slowest tenth),
   the 304 rate and the 5xx rate by day. Slow or error responses lower
   the crawl capacity limit; consistent responses raise it. [S110]
   Check robots.txt fetches: a 429 or 5xx on robots.txt makes Google stop
   crawling for 12 hours and then lean on the last good copy for up to 30
   days. [S116] Done when each day outside the thresholds is listed.
9. **AI crawlers.** For each verified AI crawler, report requests, the
   template mix and bytes. Sort by purpose: training (GPTBot,
   ClaudeBot), search index (OAI-SearchBot, PerplexityBot), user fetch
   (ChatGPT-User). Names and purposes are held in
   [ai-search](../../ai-search/SKILL.md). Done when every crawler
   is in a purpose class or marked "unknown".
10. **Write the findings** in the output format below and rank by
    expected qualified outcome over effort. Done when each finding has
    evidence rows from the logs.

## Decision points and thresholds

These are working thresholds, not Google's numbers. [judgment]

- Googlebot waste above about 30 per cent of requests on non-indexable
  URLs, on a site where money pages are stale: act on the largest class.
- A money page unfetched for 30 days while the sitemap lists it: check
  internal links and status first, crawl budget last.
- 5xx or 429 above 1 per cent of Googlebot requests on any day: send it
  to the web-developer the same day; it throttles crawling. [S110]
- DNS failure rate above 5 per cent on a day is what the Crawl Stats
  report itself counts as an issue. [S116]
- Waste from parameters: prefer consolidating duplicates, then robots.txt
  to block what should never be fetched. Do not use `noindex` to save
  crawling: Google still fetches the page to see the tag. [S110]
  Blocking does not move freed budget elsewhere unless the site was at
  its capacity limit. [S110]
- Removed pages: serve 404 or 410; a block keeps the URL in the queue
  longer. [S110]
- Fetch limit: Googlebot reads the first 2 MB of a supported file, and
  each linked CSS or script is bound by the same limit; the limit applies
  to uncompressed data. A very large HTML page can lose its tail. [S114]

## AI-crawler traffic: reading it

- Crawl is not citation and not referral. A crawler fetching a page says
  nothing about whether an answer cited it. Report crawl activity from
  logs; report AI referrals from analytics
  ([measurement](../../measurement/SKILL.md)).
- A claimed user agent without a verified address is not evidence; an
  address that fails the check is spoofing or a scraper.
- User-triggered fetchers, such as ChatGPT-User, may not obey robots.txt
  rules. [S78][S115] A robots.txt rule will not stop them; an edge rule
  can, and that is a client decision for the web-developer.
- A heavy training crawler is a server-cost problem and a content-use
  decision, not a ranking problem. Take it to the access decision
  ([ai-search](../../ai-search/SKILL.md)); do not block in this playbook.
- OpenAI says search settings can take about 24 hours to change after a
  robots.txt update; check logs a day later before concluding. [S78]
- Logs hold personal data (IP addresses). Keep the extract to what the
  analysis needs, drop client IPs that are not bots, and follow
  [compliance](../../compliance/SKILL.md) on personal data.

## Worked example (fictional: Rimal Roastery store)

Illustrative figures. 30 days of CDN logs, 1.9 million Googlebot requests.

- Verified Googlebot: 94 per cent of claimed Googlebot requests; the
  rest failed the DNS check and are excluded.
- Filter and sort parameter URLs: 41 per cent of requests. Product
  pages: 22 per cent. Redirect hops: 9 per cent. 404: 6 per cent.
- Of 3,100 product pages in the sitemap, 640 had no fetch in 30 days.
- Finding 1: the parameter share exceeds the 30 per cent line and key
  pages are stale, so consolidate facets with canonicals and block the
  sort parameters in robots.txt
  ([duplicates](../frameworks/duplicates-facets.md)).
- Finding 2: redirect hops come from old links in the main menu; update
  the links ([architecture](../frameworks/architecture-linking.md)).
- Finding 3: GPTBot made 38,000 requests, mostly to product pages; no
  action here, taken to the access decision.
- Re-read after 4 weeks: expect the parameter share to fall and stale
  pages to drop. State it as a range and as a guess. [judgment]

## Quality gate

- Source layer and date range are stated; bots are verified, not claimed.
- Each finding cites a count and a share from the logs.
- No crawl-budget claim for a site below the guide's scale.
- Personal data in the extract is minimised.
- The AI section separates crawling from citation and referral.

## Output

A log-analysis note, in the `seo-audit` findings format, filed with the
audit; its rows pass to the `seo-change-set`. Format: scope and source;
method; bot table (verified and claimed); template table; waste table;
coverage table; AI-crawler table; findings with owner, effort and
expected effect.

## Failure modes

- Trusting the user agent. Detect: claimed requests far above verified.
- Reading origin logs behind a CDN as the whole picture. Detect: total
  below the Crawl Stats report.
- Counting assets as pages. Detect: CSS, JS and images in the template
  table.
- Time zones: Googlebot's own zone from US addresses is Pacific. [S114]
  Normalise to UTC before comparing days.
- Treating crawl volume as authority. Frequent crawling is not a ranking
  signal.
- Blocking a crawler before reading its purpose class.

## Effort

Half a day for a clean 30-day extract on a mid-size site, a day for a
store with facets; plus the wait for the host to send the logs.

## Verify that the hits are Googlebot

A user-agent string proves nothing; anyone can send it. Before any
count, verify a sample and the top 20 client addresses. [S115][S147]
1. Reverse DNS on the address: the host must end in `googlebot.com`,
   `google.com` or `googleusercontent.com`, as the type of crawler
   requires.
2. Forward DNS on that host name: it must return the same address.
3. Or match the address against the published range files for the
   crawler type (they change; fetch them fresh, do not copy a list).
Lookups at scale go through the range files, not live DNS. Report the
share of claimed Googlebot hits that fail: fakes are removed from the
waste count and handled by a firewall rule, not by robots.txt.

## Edge (CDN) ruleset design

Rules run in a fixed order, and the first match often wins, so write
the order down and test each rule alone. A ruleset for a large
marketplace, in the order the request meets it (match, action, risk):

| # | Match | Action | Risk |
| --- | --- | --- | --- |
| 1 | Mixed case, double slash | 301 to normal form | loops |
| 2 | Tracking parameters | 301 to clean URL | analytics query |
| 3 | Filters past approved set | `X-Robots-Tag: noindex` | needs a crawl |
| 4 | Other parameters | canonical to clean category | a hint only [S4] |
| 5 | Expired listing | 301 to parent or 410 | see site moves |
| 6 | Everything else | pass through | none |

The expiry rule is in [site moves](site-move-redirects.md). Add a
`Disallow` for a URL space only after the `noindex` has been seen
for a stated time (for example 4 weeks, and the indexed count has fallen):
a blocked URL cannot be fetched, so a `noindex` or canonical on it is
never read, and it can stay in the index. [S110][S4] Keep the rules in
version control with an owner, a test URL per rule and a one-step
disable. Serve the same HTML to every crawler: a simplified page for
bots is cloaking [S26]; fix rendering for all.

Worked sample: of 1.2 million hits, 53 per cent filters and 9 per cent
tracking, 62 per cent waste; expired listings 11 per cent; so about 73
per cent is not worth fetching, and a third or more of the crawl can be
freed before a page is added. If 5xx is 2.2 per cent and the median
response is 1.1 seconds, fix speed first: slow or failing responses lower
the crawl rate, so cutting waste on a slow server may not raise useful
crawling. [S110]

Six-week test: hold out by category (half the categories get the rules,
half do not), read share of Googlebot hits on clean URLs, indexed share
of the sitemap, impressions and clicks to listing pages. Win: clean-URL
share up by 15 points or more with clicks not down. Stop: clicks down
more than 10 per cent on the treated half for two weeks. [judgment]
