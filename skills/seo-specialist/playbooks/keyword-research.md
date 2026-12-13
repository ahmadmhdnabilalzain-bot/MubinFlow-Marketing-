# Playbook: keyword research and clustering

Trigger: new client, new service or market, quarterly refresh.
Inputs: `client-brief`, `marketing-strategy`, `research-dossier`, Search
Console export,
paid search term reports if any, client sales and enquiry language.
Output: `keyword-map` ([template](../templates/keyword-map.md)).

Map: for a variant that Search Console does not show, read from "When
Search Console is silent"; for a full map, read the steps.

## Steps

1. Collect demand language from four places: the client's customers
   (sales calls, WhatsApp enquiries, reviews), Search Console queries,
   competitors' page titles and menus, and autocomplete and "People also
   ask". Done when you hold at least 100 raw phrases per language.
2. Research Arabic and English separately. Arabic needs variant
   expansion: Gulf and Modern Standard forms, spelling variants
   (hamza and alef forms, ta marbuta), Arabic typed in Latin letters
   ([UAE](../uae.md)). Done when each Arabic head term lists at least
   three variants checked on the results page.
3. Expand with a keyword tool for the UAE market, language set per
   query, and export with the date. Done when volumes carry the export
   date. Treat volumes as relative estimates [judgment].
4. Clean: remove irrelevant, merge variants, tag intent and location.
5. Cluster by results-page overlap, not word similarity: two phrases
   belong together when their top 10 results share at least 3 to 4 URLs
   [judgment]. Done when each cluster has one head term and one intent.
6. Read the results page for each head term
   ([intent](../frameworks/search-intent-serp.md)) and note the page
   type and SERP features.
7. Score each cluster: business value (margin or lead quality, 1 to
   5), demand (volume after seasonality), winnability (relevance,
   existing page, competitors' strength seen on the page), and local
   fit. Sort by value times winnability, with demand as tie-breaker.
8. Map each cluster to exactly one URL, existing or new. Flag
   cannibalisation where two URLs rank for one intent.
9. Decide the action per cluster: optimise, create, merge or leave.
10. Write the `keyword-map`, with the sequence and hand-offs to the
    copywriter and web-developer. Pass the checklist.

## When Search Console is silent on a variant

Search Console leaves out queries asked by only a few users [S19], so
rare Arabic spellings and long variants often show nothing. A missing
row is not zero demand. Use these sources, each labelled with what it
measures [judgment]:
1. Autocomplete and "related searches" in Arabic from a UAE location:
   shows what people type; no volume.
2. Google Trends: relative interest between two spellings, not
   counts, and it is sampled [S86]. Use it to rank variants.
3. The keyword planner or a third-party tool, UAE and Arabic set:
   an estimate, often merging variants. Export with the date.
4. The client's own words: site search, WhatsApp enquiries, sales call
   notes, reviews, and what staff say on the phone. Count the
   variants in 50 to 100 messages.
5. Paid search terms: if the client runs ads, the search terms report
   gives real queries and counts for variants the ads matched.
6. Marketplace, map and video search suggestions, for goods and local
   services.
7. Competitors' Arabic titles and menus: which spelling they chose.
Rank variants by source agreement: a spelling seen in three sources
beats one seen in a single tool. Then read the results page for each:
if the pages shown are the same, the variants are one cluster and one
URL; if they differ, they are separate intents. Done when each cluster
lists its variants, the sources that showed them and the guess made.
Variants go in the title, headings and body as natural wording; do not
make one page per spelling.

## Decision points

- Volume below 50 a month does not mean worthless: for a B2B firm one
  query that books a call is enough. Judge by value per click
  [judgment].
- A cluster the client cannot serve (no licence, no branch) is dropped,
  however large.
- Brand-adjacent and competitor terms: report separately; do not count
  them in non-brand clicks.
- Questions go into the page that answers them, not into one page each,
  unless the results show separate pages.
- Keyword difficulty scores differ by vendor; use them to compare
  within one tool only, and never as a promise.

## Quality gate

Every cluster has: one intent, one target URL, a stated page type
matched to the results, an export date for volumes, and a language.

## Failure modes

- One keyword per page leading to near-duplicate pages. Detect: titles
  differ by one word.
- Translating the English list into Arabic. Detect: Arabic cluster
  volumes are suspiciously proportional to English.
- Ignoring location terms: "dubai" and neighbourhoods differ by
  intent ([local](local-seo.md)).
- Using tool volumes as forecasts
  ([forecasting](../frameworks/forecasting-testing.md)).

## Effort

Small site 1 to 2 days; store with 100 or more products or two
languages 3 to 5 days; refresh 0.5 to 1 day [judgment].
