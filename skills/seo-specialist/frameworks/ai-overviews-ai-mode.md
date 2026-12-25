# Framework: AIO, being in Google's own generated answers

Verified: 2026-12-16.

Use when: a client asks "how do we get into AI Overviews", "why is
AI Mode citing a rival", or a report must say how a site shows in
Google's generated answers. Strand definition (LEDGER 4kw): AIO is
being included in a search engine's own generated answer, such as
Google's AI Overviews and AI Mode. It is separate from GEO (being
cited by outside assistants such as ChatGPT or Perplexity, see
[GEO strategy](geo-aeo-strategy.md)) and from AEO (the classic answer
box, see [AEO](answer-engine-optimisation.md)). Bing and Copilot are
read in [other engines](other-engines.md). The shared
[ai-search](../../ai-search/SKILL.md) pack holds the products, crawlers
and prompt-set method used beside this file.

## How Google picks sources

Google describes four steps. [S46131][S46130]

1. **Index results.** For AI Overviews on web searches, the ranked
   results are examined for relevance and snippets from them go to the
   model as context.
2. **Related searches (query fan-out).** The model may run several
   related searches across the same index for different parts of the
   question, so a page can appear for a sub-question the visitor never
   typed.
3. **Grounding and corroboration.** The reply is built from those pages,
   checked against sources such as web results, feeds and the Knowledge
   Graph, and the supporting pages are linked.
4. **Display.** Links are shown as inline icons, source cards or a
   carousel, chosen by relevance and quality signals from Search
   ranking.

Consequences a senior states plainly:

- It is retrieval from the Google index. A page that is not indexed, or
  not eligible to show with a snippet, cannot be a supporting link.
  [S46130]
- Which pages are chosen, in what order and with what link style is not
  published and cannot be set by the site. [S46131]
- Google shows no generated answer where it could be unsafe or lacks
  reliable consensus, for example sensitive money or health topics, or
  breaking news with thin coverage. [S46131] For UAE clinics, tax and
  finance firms, expect fewer generated answers on some queries; do not
  read their absence as a site fault.

## What can be influenced and what cannot

| Can be influenced (the site's work) | Cannot be influenced |
|-------------------------------------|----------------------|
| Indexed and snippet-eligible pages | Whether an answer is shown at all |
| Included in the Search generative AI control | Which pages are linked |
| Clear, accurate, dated, first-hand content | Link position and style |
| Pages for the sub-questions a topic has | Traffic share from the answer |
| Images and video that support the text | The wording of the reply |
| Business Profile and Merchant Center data | Day-to-day changes in triggering |

Eligibility: indexed, snippet-eligible, and the site included in
Search generative AI features in Search Console. [S46130][S46131]
Google needs no special markup, `llms.txt` or rewrite for these
features [S46130]; do not sell them as a Google tactic. We still make
`llms.txt` and `llms-full.txt` for every site (4tc).

## Method (in order)

1. **Eligibility ladder.** Index and snippet state first; then the
   Search generative AI control in Search Console is not set to exclude
   the site; then `nosnippet`, `max-snippet` and `data-nosnippet` on
   important pages are deliberate, because they can stop use as direct
   input to generated answers. [S46132][S14026] Done when each money
   page has a yes or a named blocker.
2. **Query set.** Take 20 to 30 queries per language: head terms,
   comparisons, "best X in Dubai", price and "how to" questions. For
   each, look from a UAE location and record: is a generated answer
   shown (yes, no, not available in that language), who is linked, and
   what the answer says about the client's facts. Where the tool
   cannot set the location, the row says so. Done when each query
   has a dated row.
3. **Fan-out coverage.** For each money page list the sub-questions the
   topic implies and confirm the page answers them as sections. Add a
   section, not a new page; separate pages made only to match fan-out
   variants risk the scaled content abuse policy. [S46130]
4. **Content test.** Is the page non-commodity: first-hand, specific to
   the UAE, with a named expert, current facts and prices, and a date
   changed only when the content changed? [S46130][S46131]
5. **Entity and data.** Business Profile, reviews and Merchant Center
   feeds agree with the site; generated answers draw on them where
   products and local businesses appear. [S46130]
6. **Wrong or missing attribution.** If a reply gets the client's
   facts wrong, fix the wording on the page, ask for a recrawl, and use
   the Feedback link under the reply for a wrong attribution; for copied
   content, follow the syndication and takedown routes. [S46131]
7. **Re-test** at 30 and 60 days with the same queries; change one class
   of thing at a time and date it. Answers vary, so one look proves
   nothing. [judgment]

## Measurement

- **Search Console Generative AI performance report**: clicks,
  impressions and CTR from AI Overviews and AI Mode by page, device and
  country, available to all properties since 31 August 2026; empty if
  the site is excluded or has few impressions. [S14061]
- **Insights report**: query groups that led to the site appearing in
  AI Overviews and AI Mode, with "trending up" groups and the impression
  share of a topic. [S46130]
- These clicks and impressions also count inside the web totals; do not
  add them on top. [S93]
- Server logs and analytics can show Google Search traffic from AI
  features. [S46130]
- Not measurable by anyone outside Google: total generated-answer
  volume, why a page was not chosen, personalised answers, paid tiers.
  Say "not measured" for them.

Report line for the ranking report: AI feature clicks and impressions
from the Generative AI report (counts, this month and last), and the
query set's share where the client is linked, as a range with the
number of runs behind it. Never "AI traffic" as one figure.

## Decisions a senior makes

- Opt the whole site out? Only for a business reason signed by the
  client; it removes links and impressions too. Page-level `nosnippet`
  or `max-snippet` costs normal snippets as well. [S46132][S12212]
- Chase a mention by seeking planted "mentions"? Refuse; Google says
  inauthentic mentions are not helpful and spam policies apply.
  [S46130][S17040]
- Cut informational pages that lose clicks? No: value them on assisted
  conversions and brand demand, and give each a next step
  ([zero-click](zero-click-ai.md)).
- Promise inclusion by a date? Never. Promise the work, the
  measurement and the re-test date.

## Choosing

- Brief: "get us into AI Overviews". Eligibility ladder, query set,
  content test; no inclusion promised.
- Brief: clinic, tax or finance firm. Expect fewer answers; the
  expert checks every statement; accurate dated facts matter more.
- Brief: shop. Merchant Center feed and product pages first.
- Brief: local business. Profile, reviews, hours and languages current.
- Brief: client wants a screenshot as proof. One screenshot is one
  run; show the dated query set instead.

## Failure modes

- Reporting a single look as a trend. Detect: no run log.
- Counting AI clicks twice. Detect: AI figure added to web totals.
- Opting out by accident. Detect: control set to exclude the site.
- New pages per fan-out query. Detect: near-duplicate URLs.
- Blending Arabic and English. Detect: one figure; AI features and
  languages differ by country, so state which were available.

## Worked mini-example: Daleel Home Care

A UAE home-services firm asks why AI Mode links a directory for "ac
servicing price abu dhabi". Query set of 24 (12 English, 12 Arabic),
looked at from Abu Dhabi on 2027-01-04: a generated answer appears on
7 English queries and none of the Arabic ones; the firm is linked on 1.
Cause: the price page opens with a story, no "from AED" line, and no
date; the control is not excluding the site; indexing is fine. Plan:
open the price page with a dated, plain price range, add the sections
for the sub-questions (call-out fee, area covered), fix the profile
hours. Re-test at 30 and 60 days; report AI clicks from the Search
Console report and the linked share as a range. No inclusion promised.
