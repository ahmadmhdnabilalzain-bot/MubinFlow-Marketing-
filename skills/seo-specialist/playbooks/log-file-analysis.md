# Playbook: log-file analysis

Verified: 2026-12-14.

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

You run no command: the web-developer runs steps 2 to 9 from your written
spec and sends you the counts.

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
   web-developer's crawl: URLs in the logs but not the crawl are
   orphans or legacy; URLs in the crawl but not in logs are unreached.
   Done when you can say "N of M important pages have not been fetched in
   30 days".
8. **Check health.** Look at response time (median and slowest tenth),
   the 304 rate and the 5xx rate by day. Slow or error responses lower
   the crawl capacity limit; consistent responses raise it. [S110]
   Check robots.txt fetches: a 429 or 5xx on robots.txt makes Google stop
   crawling for 12 hours and then lean on the last good copy for up to 30
   days. [S14009] Done when each day outside the thresholds is listed.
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
- Waste from parameters: prefer consolidating duplicates first. Then
  choose by the URL's history, not by habit. A space that was never
  indexed and never should be (session, sort, calendar loops): a
  `Disallow` from day one is fine. A space that is already indexed or
  linked: `noindex` first, and `Disallow` only after the `noindex` has
  been seen for a stated time and the indexed count has fallen, since
  a blocked URL cannot be fetched and its tag is never read. [S110][S4]
  Google's own crawl-budget page says not to use `noindex` to save
  crawling and not to use robots.txt to reallocate budget temporarily;
  block only what should never be crawled [S110].
  `noindex` does not save crawling: Google still fetches the page to
  see the tag; it removes the page from the index and lets the
  later block land. Blocking does not move freed budget elsewhere
  unless the site was at its capacity limit. [S110]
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
  sort parameters (never indexed, per Search Console) in robots.txt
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


## Read and run, methods and Choosing

Settings read on 2026-12-14, a run on a synthetic log, advanced
methods and Choosing are in
[read, run and choose](../library/d21/log-file-analysis-methods.md).

## Edge (CDN) ruleset design

Rules run in a fixed order, and the first match often wins, so write
the order down and test each rule alone. A ruleset for a large
marketplace, in the order the request meets it (match, action, risk):

| # | Match | Action | Risk | Test |
| --- | --- | --- | --- | --- |
| 1 | Mixed case, `//` | 301 to normal | loops | 1 hop |
| 2 | Tracking params | 301 to clean | analytics | source kept |
| 3 | Filters past set | `noindex` header | needs crawl | header seen |
| 4 | Other params | canonical to clean | a hint [S4] | Google's pick |
| 5 | Expired listing | 301 or 410 | site moves | status, target |
| 6 | Everything else | pass through | none | no header |

Test column: the one check that can fail, run on 20 sampled URLs per
rule before release and again a day after. A rule with no test does
not ship.

The expiry rule is in [site moves](site-move-redirects.md). Add a
`Disallow` for a URL space only after the `noindex` has been seen
for a stated time (for example 4 weeks, and the indexed count has fallen):
a blocked URL cannot be fetched, so a `noindex` or canonical on it is
never read, and it can stay in the index. [S110][S4] Keep the rules in
version control with an owner, a test URL per rule and a one-step
disable. Serve the same HTML to every crawler: a simplified page for
bots is cloaking [S26]; fix rendering for all.

Method: add the shares of every class not worth fetching, then read
the response health before promising any gain. Worked sample (an
invented parts marketplace): of 900,000 hits, 47 per cent filters and
12 per cent tracking, 59 per cent waste; expired listings 8 per cent;
so about 67 per cent is not worth fetching, and a third or more of the
crawl can be freed before a page is added. If 5xx is 3.1 per cent and
the median response is 1.4 seconds, fix speed first: slow or failing
responses lower the crawl rate, so cutting waste on a slow server may
not raise useful crawling. [S110]

## Sitemap design for a very large listing site

Method: the sitemap lists only what you want indexed, split so each
file's numbers mean something. [S3][judgment]
1. A sitemap index file points to child files; each child holds at most
   50,000 URLs and 50 MB uncompressed. [S3] Count files as URLs divided
   by 50,000, rounded up, with room: 380,000 active listings need 8
   files, and 10 are planned so a file is never at the limit.
2. Split by template first (area, category, listing, project, guide),
   then by language, so Search Console's sitemap filter reports
   submitted against indexed for one template and language at a time.
3. Split listings by date created, in fixed buckets (one file per
   week of creation), so an old file never changes and its `lastmod`
   stays true; a rolling "new this week" file gives discovery of fresh
   listings. [S3]
4. Include only indexable canonical 200 URLs that pass the index rule
   (for a templated page: enough real inventory, a stated minimum). No
   filter combination, no parameter, no redirect, no `noindex`, no
   expired listing.
5. Remove an expired listing the day it expires, by the same job that
   serves its 301 or 410. A sitemap that lists dead URLs teaches the
   crawler to distrust the file.
6. Set `lastmod` only to the real change date of the page content; a
   job that stamps every URL daily is ignored. [S3]
7. Watch per file: submitted, indexed, and the last Googlebot fetch of a
   sample. A file under about 60 per cent indexed after 4 weeks is read
   for a cause, not resubmitted. [judgment]

Six-week test: hold out by category (half the categories get the rules,
half do not), read share of Googlebot hits on clean URLs, indexed share
of the sitemap, impressions and clicks to listing pages. Win: clean-URL
share up by 15 points or more with clicks not down. Stop: clicks down
more than 10 per cent on the treated half for two weeks. [judgment]
