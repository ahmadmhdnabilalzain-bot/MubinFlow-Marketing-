# Playbook: competitive gap and market analysis

Trigger: a new client; a quarterly strategy review; a traffic drop with
a competitor gaining; before a content or link plan. Inputs:
`client-brief`, `research-dossier`, `competitor-watch`, `keyword-map`,
Search Console, rival data exports. Output: a gap sheet and a ranked
opportunity list that feeds `keyword-map`, `seo-change-set` and the
[content brief](content-gap-brief.md). Verified: 2026-12-14.

## What a senior decides

Compete where you can win, not where the rival is biggest. The goal is
a short list of gaps with a reason each is winnable, not an export of
every keyword a rival ranks for.

## Step 1: pick the right rivals

1. List business rivals from the `research-dossier`.
2. List search rivals: the domains that appear most in the top 10 for
   the client's mapped queries, in English and Arabic separately. They
   often include publishers, directories, marketplaces and government
   pages, not only competitors. Done when each query cluster has its
   four to eight most frequent domains and a type tag.
3. Drop rivals you cannot meet (a global marketplace, a regulator) from
   the gap maths; keep them in a "page type to match" note.

## Step 2: content gap

1. Pull ranked keywords for each rival from the client's keyword tool,
   country UAE, with the export date. Volumes are estimates; label
   them. [tools](../tools.md)
2. Gap rule [judgment]: a keyword is a gap when at least two of four
   rivals rank in the top 20 and the client does not rank in the top 50
   or has no mapped page. Group by cluster and intent, not by keyword.
3. Add gaps that tools miss: questions in the rivals' headings,
   service pages the client lacks, formats (calculator, price table,
   comparison, video), local variants, Arabic equivalents found by
   Arabic research ([keyword research](keyword-research.md)).
4. Filter: can the client deliver real expertise here? Is the page type
   one Google rewards for this query
   ([intent](../frameworks/search-intent-serp.md))? Drop the rest.
5. Score each gap: value (qualified leads or revenue if won) times
   feasibility (rival strength, page type, our proof) over time and
   cost. State which of the three is a guess. [judgment]
   Winnable signs: top results are thin or dated, weak domains rank on
   page one, intent is mixed so a better-matched page can enter.

## Step 3: link gap

1. Export referring domains for the client and three rivals.
2. Find domains linking to at least two rivals and not to the client.
3. Classify by type: media, association, directory, supplier, event,
   resource page, forum. Judge each by the five link-quality questions;
   drop paid, spam or irrelevant ones
   ([link quality](../frameworks/link-quality-spam.md)).
4. For each worthwhile domain, name the reason it would link to the
   client (a study, a tool, a speaker, a partnership). A domain without
   a reason stays off the list.
5. Compare link velocity and the pages that attract rival links; they
   show which assets work in the sector.

## Step 4: technical and experience teardown

Use only public data. For each rival and the client compare:
- Rendering mode and indexability (`web_fetch`; see the
  [JavaScript playbook](javascript-rendering-diagnostics.md)).
- Field Core Web Vitals by origin from the CrUX API or PageSpeed
  Insights (28-day data, mobile and desktop). [S45][S79]
- Site structure from the sitemap and navigation: page counts by
  folder, language versions, hreflang use.
- Structured data types emitted ([Rich Results
  Test](../frameworks/structured-data.md)).
- Internal links to money pages; page depth.
- Local: Business Profile rating, review count and recency, categories.
- AI visibility: which rivals are cited in the prompt set and from
  which sources ([GEO and AEO](../frameworks/geo-aeo-strategy.md)).

## Step 5: read the market

- Share of search across the rival set
  ([KPIs](../frameworks/kpis-share-of-search.md)) for trend, with the
  low-volume caveat.
- Seasonality and the calendar from Trends [S86] and `uae-market`.
- Demand shifts: new service lines, price moves, new entrants.

## Step 5b: benchmark rival agencies and their own sites

Use when the owner or a client names search agencies to beat. Compare
what each shows, not what it claims, from public pages only, with no
contact. Verified: 2026-12-17.

1. Read each rival's services, method, results and price pages with
   `web_read` (map, read, crawl); file notes with the date. A
   page that returns 404 is "not public", not a guess.
2. Build a capability matrix: one row per capability any rival shows,
   which rivals hold it, and where we hold it (pack file, code). A row
   with no holder is a gap with a reason and the unit that closes it; a
   row the UAE-only rule rules out is a declined gap.
   `tools/seo-rivals.test.mjs` fails on a row with neither holder nor
   gap, a dropped rival, or a measured table older than 30 days.
3. Measure on one machine in one hour: speed and vitals
   ([vitals](../frameworks/core-web-vitals.md)), structured data,
   robots and AI-crawler rules, llms.txt, sitemap, hreflang, the
   Arabic page. For AI answers say which engines were asked, in which
   language and how many runs; an engine not asked is a gap, not a zero.
   [judgment]
4. Report where we beat each rival, where not yet, and what closes it.
   Never count a rival's claim as its result.

## Step 6: deliver

Gap sheet columns: cluster, language, intent, rival evidence (URLs),
client page (or none), action (new, refresh, merge, link target),
value, feasibility, effort, owner, review date. Then the top ten as a
ranked list with the reason for each, handed to the `keyword-map` and
`seo-change-set`.

## Rules and limits

- Public data only. No login, no scraping behind a sign-in, no stress
  on a rival's server, no copying text or structure.
- `site_look` may view a rival's own website only when a signed research
  dossier or competitor watch names it, and within its look limits.
  [tools](../tools.md)
- Rival tool data is a model: traffic and keyword estimates are
  directional. State the tool and date; never quote a rival's traffic
  as fact.
- Client copy never names a rival: name the category of alternative.
  Rival names stay in the internal gap sheet; a client who asks for a
  named comparison goes to the compliance seat
  (`comparative-and-endorsements.md`).

## Tools and how this agent gets the result

- Semrush, Ahrefs, Sistrix, Similarweb: the client's licence, or one the
  owner approves; the client's team exports; the agent reads the files. The
  agent does not hold a licence. [tools](../tools.md)
- Screaming Frog or Sitebulb on a rival: not run by the agent; for a
  teardown the web-developer runs the crawler within the tool's terms and rate
  limits, from the agent's spec; the agent reads the export.
- `web_search` and `web_fetch`: public results pages, sitemaps and
  public pages.
- Rank tracker: the client's.


## Settings and data limits, read 2026-12-14

- Keyword Planner volumes are 12-month averages by default and small or
  sensitive terms return no data; competition means advertisers, not
  organic difficulty [S14007][S14008].
- Search Console is the client's own truth; rival data from tools are
  estimates, to be labelled with tool and date [S14001].
- Google Trends is a normalised sample; compare brands in one pull of
  up to 8 groups [S14003][S14004].
- Link spam rules decide which rival tactics are not to be copied
  [S14057].

## Advanced methods

1. Rival set from SERPs: count appearances across 30 money terms in both
   languages; the top 5 domains are the real competitors.
2. Page-type gap: for each term list the type and format the rivals use
   and the type the client has.
3. Evidence gap: what rivals show that the client does not (prices,
   reviews, licences, photos, data).
4. Link gap by quality: referring domains that link to two or more
   rivals but not the client, filtered by the five-question test.
5. Win-probability tag: easy (client already page 2), medium (needs a
   new page and links), hard (rival is an official body or marketplace).
6. Opportunity score = value per click x probability x inverse effort,
   with each term stated as a range.

## Choosing

- Brief: new client in a crowded category. Narrow the set to 20 terms
  where the client can match the page type.
- Brief: client fixed on one big rival. Check the rival's page types;
  often it is a marketplace and not a peer.
- Brief: quarterly review. Update the sheet and report entries and exits.
- Brief: no paid tools. Use SERP reads, Search Console, Trends and
  Planner bands.

## Failure modes

- Chasing a rival's head term with no page type to match. Detect: no
  top-10 page like ours.
- A gap list of 3,000 keywords. Detect: no clusters or owners.
- Copying a rival's structure. Detect: the draft mirrors theirs.
- Trusting estimated traffic. Detect: no method note.

## Worked example: Daleel Home Care

Query clusters: "AC servicing Abu Dhabi", "AC repair Al Ain", "AC
maintenance contract". Search rivals: four local companies, two
directories, one marketplace. Gap: both directories and two rivals rank
for "annual AC maintenance contract Abu Dhabi" (an intent mix of price
and plan); Daleel has a contract page with no price table and 4 inlinks.
Action: refresh with a price table and plan comparison (Khalid confirms
figures), link from the services hub, the client asks the two chambers' member
pages for listings. Link gap: three directories link to two rivals. Win
condition and review date set at 90 days; no rank promised.

## Effort

Initial analysis 2 to 4 days; quarterly refresh 1 day [judgment].
