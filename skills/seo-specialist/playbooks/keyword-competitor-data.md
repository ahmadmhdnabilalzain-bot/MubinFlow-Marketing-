# Playbook: keyword and competitor data routes

Verified: 2026-12-14

You call none of the APIs below yourself and hold no Ads or Search
Console login: ask the marketing-analyst or the client's team for the
export, and name the route and date on each figure.

## Trigger

A keyword map, content gap, competitor read or share-of-search
report. Read [SEO tool build](seo-tool-build.md) first, then
[keyword research](keyword-research.md) for the steps.

## Inputs

Services and areas the client serves, Arabic and English seeds,
competitors named by the client, the budget for paid data calls.

## 1. Google Keyword Planner

- Decision rule: use "Discover new keywords" for ideas from a seed or
  a site, and "Get search volume and forecasts" for a list you hold
  [S4217]. It needs a Google Ads account with billing set up [S4217].
- Default: seeds in Arabic and English, location UAE, language set to
  each in turn; compare, never add the two.
- Volumes: with no active spend, ranges are wide. Read them as bands
  and rank by order, not by the number [judgment].
- Sensitive terms (health, finance) return no data because of
  Google's personalised-advertising and privacy policies; keywords may
  be 80 characters and ten words at most [S4217]. Absence
  is not proof of no demand; check Search Console queries.
- Trap: reading "high competition" as organic difficulty; it measures
  advertiser competition [judgment].

## 2. Search Console as the truth for the client's own queries

- Decision rule: for a site with traffic, its own queries beat any
  estimate. Pull queries by page with the API ([settings](search-console-
settings.md)).
- Default: 16 months, UAE, group near-duplicate spellings.
- Trap: using anonymised totals as if each query were listed [S19].

## 3. Google data routes in the pack

- `skills/google-data/`: PageSpeed for competitor speed, Places for
  the local pack, YouTube for video demand. Read its SKILL.md and
  the cost file before any call; each call has a quota.
- Default: Places text search for the top five local competitors; the
  first-page set decides who the real rivals are.
- Trap: naming a competitor the client likes instead of the one that
  ranks.

## 4. ScrapeCreators routes

- `skills/scrapecreators/`: TikTok, Instagram and YouTube demand,
  ad libraries and competitor posts, on a credit price.
- Default: one search per seed on the one platform where the buyer
  searches; stop at the budget set in `credits-and-costs.md`.
- Terms: public data only, no personal data kept [judgment].
- Trap: a bulk pull of every competitor post; read one sample first.

## 5. SERP and competitor read without a paid tool

- Search the head terms in UAE English and Arabic; record the top ten
  by type (service page, directory, map pack, video).
- Share of search ([KPIs](../frameworks/kpis-share-of-search.md)) uses
  brand-query volume from Keyword Planner bands and Search Console.
- Trap: third-party "traffic estimates" quoted as facts; label them
  estimates and give the tool and date.


## Settings read from Google, 2026-12-14

- Keyword Planner shows an error for very low-volume or sensitive
  keywords: they cannot be discovered or forecast [S14007].
- Average monthly searches is the 12-month average by default, for
  the keyword and its close variants, in the location and network
  you set. Historical searches show exact-match stats whatever
  match type you pick; clicks and cost forecasts do respond to
  match type [S14007][S14008].
- Competition means the share of advertisers showing on the keyword
  relative to all keywords: an ad measure, not organic difficulty
  [S14008].
- Top of page bid low and high are about the 20th and 80th
  percentile of what advertisers historically paid, from the last 30
  days; keywords with limited bid history show none; use them as a buyer-value
  signal in AED, with the date and location [S14008].
- Organic impression share is the share of searches for a keyword
  idea that showed a listing from your website; it describes your
  own site, not a rival's [S14008].

## Advanced methods

1. Triangulate three sources. Keyword Planner band, Search Console
   impressions for ranking queries, and Trends direction. Report
   a number only when two agree within a band; else write a range.
2. Language fork. Run Arabic and English as separate lists, then map
   pairs by intent. Never sum volumes of translations: one person
   may search both ways.
3. Value ranking. Rank terms by top of page bid times estimated
   click share, not volume; a term with a high bid has a buyer.
4. SERP-owner filter. For each term record who owns the first page
   (service page, directory, map pack, video). Drop terms where the
   client cannot become that type of result.
5. Competitor truth set. Take rivals from the first-page set of 20
   money terms, not from the client's list; count appearances.
6. Freshness stamp. Every row carries pull date, location and
   language; refresh seasonal terms by Hijri and Gregorian month.

## Choosing

- Brief: new service business, no site history. Keyword Planner
  plus a SERP read of 20 terms. Why not Search Console: no data.
- Brief: site with 12 months of traffic. Search Console first, then
  Planner for gaps. Why not estimates over real queries.
- Brief: video-led category. Add YouTube and TikTok demand from the
  pack's routes. Why not Planner alone: it sees web search only.
- Brief: no paid-data budget. Use autocomplete, related searches
  and Search Console, and label volumes unavailable.
- Brief: tiny local terms. Expect "no data"; rank by SERP type and
  Search Console impressions, not by absent volume.

## More traps

- Adding the Arabic and English volumes of the same need.
- Quoting top of page bid as what the client will pay per click.
- Treating a missing term as zero demand [S14007].

## Quality gate

Every number carries its source, date, location and language. A claim
a route cannot support is marked [unverified]. `check-seo-tooling.mjs`
(run by the web-developer) flags a keyword plan with one language only,
no location, or volumes without a source.

## Hand-off

Keyword map with source column, the routes used and cost in credits.
