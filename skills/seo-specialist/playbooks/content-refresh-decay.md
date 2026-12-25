# Playbook: content refresh and decay management

Trigger: quarterly review of a content library; a page's clicks fall
for three months or more; a fact on a page changes (tax rule, price,
hours, law); before a content push on a client with an old blog.
Inputs: Search Console (16 months), analytics, `keyword-map`, content
inventory, change log. Output: a decay sheet with one action per URL, a
refresh brief for the copywriter, a log. Verified: 2026-12-14.

## What a senior does

Refresh before creating: a decayed page that still earns impressions
usually beats a new page on the same topic. [judgment] But only where
the page matches an intent the client wants; refreshing a page nobody
should rank is polish on the wrong job. Never fake freshness: Google
warns against changing dates without real changes. [S28][S128]

## Step 1: find decay (monthly query, quarterly review)

1. Export page-level clicks and impressions for the last 16 months.
   [S109] Compare the last 90 days with the previous 90 and with the
   same 90 days a year earlier (seasonal pages). Done when each page
   has three numbers.
2. Flag a page when clicks are down 20 per cent or more on both
   comparisons and the page had 100 or more clicks in its best 90 days
   [judgment]; smaller pages go in a long-tail list reviewed twice a
   year.
3. Classify the shape of the fall:
   - Impressions down, position down: ranking loss. Check the live
     results page for who took the place, and what changed in intent.
   - Impressions flat, clicks down: CTR loss. Check titles, new SERP
     features or an AI answer ([zero-click](../frameworks/zero-click-ai.md)).
   - Impressions down, position flat: demand fell or seasonality.
   - Position down on one query, a sister page up: cannibalisation.
     Merge ([pruning](../frameworks/pruning-consolidation.md)).
   Done when every flagged page has one class.

When the brief gives only a percentage and no data, state no position,
impression or competitor fact. List the pulls (page clicks, impressions
and position by quarter; the queries lost; the live results page; the
change log for the period), then classify. Keep the URL in every
action: refresh in place, never publish a new page for the same query.
The worked example's figures belong to that example only.

## Step 2: choose the action (apply in order)

1. Time-sensitive facts wrong (a tax rate, a price, a regulation, a
   licence rule): correct first, today; route medical or tax changes to
   the client's expert. Dated pages carry "last reviewed" with a real
   date. [S128]
2. Intent no longer matches the results: rewrite to the page type
   Google now rewards ([search intent](../frameworks/search-intent-serp.md)).
3. Still the right page, weaker than the top results: refresh (step 3).
4. Two pages share one intent: consolidate, 301 the weaker to the
   stronger. [S4]
5. No demand, no links, no conversions: remove or leave, per the
   pruning tree.
6. Seasonal page in the off-season: leave; keep the URL and refresh
   before the season (Ramadan, summer, gifting).

## Step 3: refresh method

1. Re-run the keyword and results check: what do the top pages now
   contain that this one lacks (sections, tools, prices, media,
   expert byline)? A list, not copied text.
2. Update facts, figures, screenshots and examples; cite primary
   sources; remove dead links.
3. Add what only the client can add: first-hand photos, a technician's
   or doctor's note, current prices, a local detail. [S28]
4. Rework the opening so the first paragraph answers the main
   question; add a clear next step.
5. Add three internal links from relevant pages already getting
   traffic; check the page's inlink count rose.
6. Rewrite the title and description for the current query wording
   (Arabic and English separately).
7. Keep the URL. Update the visible date and `dateModified` only for a
   real change, in the same session. [S128]
8. Ask the client's team to request indexing through URL Inspection for
   the few money pages (there is a
   daily limit of index requests per property; Google says to submit a sitemap
   for many pages [S17053]); the rest wait for the sitemap.
9. Log date, URL, what changed.

## Step 4: measure

Judge after 4 to 8 weeks, not 4 days; titles take days to weeks to be
reprocessed. [S34] Compare refreshed pages with similar unrefreshed
pages as a control where there are enough of them
([testing](../frameworks/forecasting-testing.md)); with fewer than
about 20 pages, report before and after with the change log and say it
is not proof. Do not refresh during a core update rollout; wait until
it ends plus a week. [S32]

## Cadence

- Money pages and anything with a rate, price or rule: check monthly
  against the source (a named owner and date).
- Evergreen guides: quarterly decay query.
- Seasonal pages: refresh six weeks before the season.
- Whole library: a half-yearly audit using the pruning sheet.

## UAE notes

Rules and fees change (VAT, corporate tax, free-zone and visa rules,
labelling rules); the dated claim needs a source and a review date, and
the owner on the client side. Reuse the same URL each Ramadan and
Eid; put the year in the text, not the URL. Hijri dates move about 11
days earlier each year: do not hard-code a Gregorian date; the calendar
is in `uae-market`. Arabic and English versions are refreshed
together, or the stale one is marked.


## Settings read from Google, 2026-12-14

- Google estimates a page's date from several factors, not one; give it
  a visible date labelled "Published" or "Last updated", and mark it up
  with `datePublished` and `dateModified` on an Article subtype in ISO
  8601 with a time zone [S14039].
- Change the visible and marked-up modified date only when the content
  changed in substance; Google warns against faking freshness [S14039]
  [S14022].
- Core update guidance: improvements can show in days, but the system
  may take months to confirm a sitewide gain; deleting content is a
  last resort [S14016].

## Advanced methods

1. Decay curve. For each URL plot 16 months of clicks; classify as
   seasonal (same shape last year), decayed (down and no season),
   displaced (rank down, rival up) or stable.
2. Refresh scoring. Score = (impressions kept) x (conversion value) x
   (fix effort inverse); refresh the top 10 first.
3. Fact register. A table of volatile facts (rules, fees, deadlines,
   hours) with the page list, source, owner and next check date.
4. Refresh types: fact fix, rewrite of the answer block, new evidence
   (price, photo, data), merge into a stronger page, retire with 301.
5. Before and after window: record 28 days before and 28 after for each
   refresh; compare with untouched controls of the same traffic.
6. Trigger list: Hijri or fiscal dates, new regulation, price change,
   product change; each sets a review date.

## Choosing

- Brief: tax or legal content. Fact register first; each page shows
  its review date and reviewer.
- Brief: big old blog with 400 posts. Decay sheet, refresh top 20,
  merge or retire the rest (see the pruning framework).
- Brief: seasonal page (Ramadan offers). Keep one evergreen URL and
  update it yearly rather than a new URL each year.
- Brief: low-traffic site. Refresh by value, not by age.

## Failure modes

- Changing only the date. Detect: no content diff; Google may not use
  the date. [S128]
- Refreshing a page that cannibalises another. Detect: two URLs for one
  query in the performance report.
- Adding length for its own sake. Detect: brief has no new element a
  reader needs. [S28]
- Refreshing in the middle of an update and claiming the result.
- Skipping the Arabic page.

## Worked example: Tharwa Advisory

The "corporate tax registration deadlines" guide lost 38 per cent of
clicks over two quarters; impressions held, position fell from 5 to 8,
and two newer pages from a competitor now include a deadline table.
Action: correct three dated facts against the authority's current
page (Hessa signs), add a deadline table and a "who must register"
decision list, a review date, internal links from the VAT pages, a
new title. Expected: a recovery range stated in the brief; no promise.
Judged at 6 weeks against two similar guides left unchanged.

## Effort

Decay query and triage 0.5 day a quarter per 200 pages; refresh 2 to 4
hours per page [judgment].
