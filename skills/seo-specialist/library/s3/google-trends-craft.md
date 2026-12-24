# Google Trends craft for UAE search work

Use when you need the shape of demand, a comparison of two spellings,
a Gulf or Modern Standard Arabic wording test, or a seasonal curve for
a term the client has no data for. Not for counting searches.

Verified: 2026-12-14.

Decision rule: use Trends to compare terms against each other and to
read a shape over time; never quote its numbers as volumes, and always
anchor a low-interest term against a larger one.

Map: what it is from "What the numbers are"; the set-up from "Set-up
that works"; the checks from "Traps"; use from "Choosing".

## What the numbers are

- A sample of real Google searches, anonymised and aggregated; each
  point is divided by the total searches of that place and time, then
  scaled 0 to 100, where 100 is the peak of the chosen window. [S10202]
- Terms with low volume show 0, repeat searches by one person in a
  short time are removed, and queries with special characters are
  filtered. [S10202]
- Noise is added for privacy; it is most visible on low-interest
  queries, so a one-off spike on a rare term is not a finding. [S10202]
- Each chart is rescaled to its own window and its own comparison set:
  two charts cannot be laid side by side unless they share one
  comparison. [S10202][S10203]

## Set-up that works

1. Location UAE; time range 5 years for a season, 12 months for a
   launch, 7 days for a news spike. Category and search type (web,
   image, YouTube, shopping) set to match the channel.
2. Compare up to 8 groups; inside a group, join variants with `+`;
   quotes give an exact phrase; without quotes the words match in any
   order, so "ac repair" also catches longer phrases. [S10203]
3. Misspellings, synonyms and plurals are not matched for you: add each
   variant you care about to the group. [S10203]
4. Arabic terms: non-Latin characters return data from places that use
   those characters, so a pure Arabic query in the UAE has fewer
   points; combine Arabic and English with `+` to see both. [S10203]
5. Term or topic: a term matches the words; a topic groups related
   searches across languages. Use a topic for a whole subject, a term
   for the exact wording a page will target. [S10203]
6. Anchor: add one stable, high-volume term (a household word in the
   same language) to every comparison, so a rare term has a scale.
7. Export the CSV, note the date and the settings, and keep it with the
   work. Trends is repeatable only to within the sampling.

Regional view: shows interest relative to total searches in each
place; a place with no shading does not mean no interest. [S10204] For
emirate level, read the regional view, check that it is offered, and
treat it as a hint; the sample is thinner at that level. [judgment]

Starting points that fit the UAE [judgment]:
- Variant test: group A "المكيف" against group B "التكييف" with an
  anchor; the leader gets the title, the other goes in the body, both in
  Modern Standard Arabic (4ke).
- Gulf wording against Modern Standard: the same method; the result
  says which phrase is searched more, not which is correct. Page copy
  stays Modern Standard Arabic unless the client asks for dialect (4ke).
- Season: 5 years for the term; overlay the Ramadan weeks from
  `uae-market` and mark them.
- Rising queries: the "related queries" list for a head term shows
  "breakout" and percentage rises; treat as leads to test in Search
  Console, not as volume.

When to depart: where Search Console or ads data exist for the term,
use them; Trends cannot see a term below its threshold and the client's
long-tail work lives below it.

## Traps

- Trap: reading 100 as "100,000 searches". It is the peak of the
  window.
- Trap: comparing a term to an unrelated rare term, which makes both
  look flat or both look huge.
- Trap: a rise in a small term driven by news or a campaign, read as a
  trend; check the news and the time range.
- Trap: searching singular only, then missing the plural spelling that
  carries most of the use. [S10203]
- Trap: using the API alpha or scrapers as if they were the product;
  they return the same sample, so the same limits apply.

## Own run

Not run here: the Trends site needs a browser session and the pages
read today (the help pages, [S10202] to [S10204]) were read as text.
You cannot drive the Trends page: ask the client's team to set the UAE
and 5-year window, send the CSV and say the settings and date.

## Choosing

- A shape or a season for a term with no client data: Trends. Search
  Console has nothing to read.
- Two spellings or two dialects for a title: Trends with an anchor. A
  planner average merges them.
- A volume for a business case: not Trends; use planner ranges or
  first-party impressions, labelled.
- A client with 24 months of Search Console: use that for the index
  ([demand forecasting](demand-forecasting.md)); Trends only
  cross-checks.
- Rising topics for a content calendar: Trends related queries, then
  [question mining](question-mining.md) for the pages.
