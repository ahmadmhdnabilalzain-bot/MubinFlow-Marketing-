# Playbook: keyword and competitor data routes

Verified: 2026-12-13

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
- Sensitive or very low-volume terms return no data [S4217]. Absence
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

## Quality gate

Every number carries its source, date, location and language. A claim
a route cannot support is marked [unverified]. `check-seo-tooling.mjs`
flags a keyword plan with one language only, no location, or volumes
without a source.

## Hand-off

Keyword map with source column, the routes used and cost in credits.
