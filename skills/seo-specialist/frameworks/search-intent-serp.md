# Framework: search intent and reading the results page

Use when: assigning a keyword to a page, choosing a format, or finding
out why a page does not rank. Do this before writing or optimising.

## The method (do for every cluster head term)

1. Search the term in the target market: set country to the UAE, device
   to mobile, language to the one the audience uses; use a clean browser
   profile. Search in Arabic and in English separately. Done when you
   have saved the page top to bottom. `web_search` returns links only,
   with no device view, map pack or AI answer: for those ask the
   client's team to search on a phone in the UAE and send screenshots,
   or write "not seen".
2. Record the features: map pack, shopping results, video carousel,
   "People also ask", AI answer, featured snippet, forums, news.
3. Record the top 10 organic results by page type: category page,
   product, service, guide, listicle, comparison, tool, directory,
   forum, official body. Count each type.
4. Name the dominant intent: informational, commercial investigation,
   transactional, navigational, local. Mixed results mean mixed intent.
5. Decide: build the page type that holds the majority of the top 5. If
   it is a type the client cannot credibly produce (a government page, a
   marketplace), do not target the term; target a narrower one.
6. Note what the best page does that others do not (pricing visible,
   comparison table, original photos, expert authorship, FAQs answered
   first). That is your minimum bar, not a copying target.

## Rules

- Never optimise a service page for a term whose results are all
  guides, or the reverse; the page type is a stronger signal than the
  keyword on the page [judgment].
- A map pack above the results means local intent: the Business Profile
  and local pages matter more than blog posts
  ([local](../playbooks/local-seo.md)).
- A term whose first screen is covered by ads, map and AI answer has few
  organic clicks; value it by clicks, not volume
  ([zero-click](zero-click-ai.md)).
- When the top results differ by language (Arabic results show
  directories, English results show clinics), the clusters differ; keep
  them separate.
- Re-check intent every 6 months and after a core update; intent can
  shift [judgment].

## Intent pattern table (UAE examples)

- "laser hair removal dubai": commercial plus local; map pack, clinic
  service pages, price comparisons. Build: service page with prices
  range, doctor credentials, location, booking.
- "ac not cooling": informational and urgent; videos, guides. Build a
  troubleshooting guide with a call button; service-page link.
- "best light roast coffee beans uae": comparison; listicles and
  category pages. Build a buying guide and a category page.
- "corporate tax registration deadline uae": informational, dated;
  official sources dominate. Build only if you can add practical
  steps and keep it updated; cite the authority.

## Featured snippets: what you can and cannot do

A page cannot be marked for a featured snippet. To opt out of it only,
lower `max-snippet` step by step; Google gives no minimum length. To
opt out of every snippet use `nosnippet`, which also beats
`data-nosnippet` [S12212].

## Choosing the page type from what the results show

- Mostly service or product pages (6 or more of the top 10):
  transactional or commercial intent. Build a service or category
  page; a guide will not take the slot.
- Mostly guides and lists: informational. Build the guide, then link
  to the service page. A hard-sell page loses.
- Map pack on top: local. Fix the Business Profile before content
  ([local](../playbooks/local-seo.md)).
- Mixed (guides and service pages together): mixed intent. Build the
  page type the client can do best and test a second page for the
  other intent; do not merge them into one page.
- Official body or marketplace on top: skip the term, target a
  narrower one.
- Arabic results differ from English ones: two clusters, two pages.
- AI answer on top: judge the term by clicks seen in Search Console
  for it, not volume; Google says its AI features rely on core
  ranking, so a page that ranks is the page that can be linked
  [S12203].


## Settings read 2026-12-14

- Featured snippets: a page cannot be marked for one; `nosnippet`
  blocks every snippet and beats `data-nosnippet`; to leave only
  featured snippets, lower `max-snippet` step by step, because a
  featured snippet appears only if enough text can be shown [S14038].
- Rules apply to AI Overviews and AI Mode too [S14026].
- Query fan-out: an AI answer may draw on pages that answer subtopics
  of the query, so intent mapping should include the follow-up
  questions [S14056].

## Advanced methods

1. SERP capture sheet. Save, per head term, the date, device, location,
   language, the feature list and the top 10 by type; the sheet is
   reused to detect drift.
2. Intent entropy. For each term count how many different page types
   appear in the top 10; 3 or more types means mixed intent and a
   second page may be needed.
3. Format bar. Record what the best result gives that the others do
   not (a price, a table, a photo set, first-hand evidence) and set it
   as the minimum.
4. Language fork. Capture the same intent in Arabic and English and
   compare features; different features mean separate clusters.
5. Feature-to-action map: map pack to profile work, video to video
   work, shopping to feed work, forums to community mentions, AI answer
   to citation and answer-first content.
6. Re-capture on a cadence: every 6 months, after a core update, and
   when impressions move without a rank change.

## Choosing

- Brief: a new service line. Capture 10 head terms in both languages
  before any copy is written. Why not tool-reported intent labels.
- Brief: a page with impressions but no clicks. Check feature
  coverage and snippet text before rewriting the title.
- Brief: client wants every term a page. Merge terms with the same
  results page into one page.
- Brief: a term with an official body at the top. Skip it and pick a
  narrower term the client can credibly serve.

## Failure modes

- Writing a 2,000-word guide for a transactional term. Detect: the
  guide gets impressions but no conversions.
- Chasing a term dominated by an official or marketplace result.
- Ignoring "People also ask" questions that map to missing sections.

## Worked mini-example

Cluster: "pigmentation treatment dubai" (illustrative volume 1,300 a
month). Results: 6 clinic service pages, 2 guides, a map pack, a video.
Decision: service page with a doctor-reviewed explanation of causes,
treatment options, expected sessions, FAQs, location block and booking;
a separate guide targets "causes of pigmentation". The service page
carries the money intent; the guide links to it.
