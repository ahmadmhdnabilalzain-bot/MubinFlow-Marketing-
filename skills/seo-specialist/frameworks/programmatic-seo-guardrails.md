# Framework: programmatic SEO guardrails

Verified: 2026-12-14.

Use when: a client wants many pages built from a template and a data set
(a page per city, per product variant, per listing, per question), by
hand, by script or with generative AI. Also use it to judge pages that
already exist at scale.

Not for: a normal catalogue where each product has its own facts (see
[store SEO](../playbooks/store-seo.md)), or a few hand-written city
pages with real local content ([local SEO](../playbooks/local-seo.md)).

## What the rules say

All four policies below are Google's spam policies; read them before
quoting them. [S111]

- **Scaled content abuse.** Many pages made mainly to manipulate rankings
  and not to help users. The test is value, not method: it applies "no
  matter how it's created". Named examples: generative AI used for many
  pages without adding value; scraped or stitched content, including
  synonymised or translated copies; many sites built to hide the scale;
  keyword-filled pages that make no sense. [S111]
- **Doorway abuse.** Substantially similar pages built for similar
  queries that act more like search results than a clear browsable
  hierarchy, or pages for cities and regions that funnel to one page.
  [S111]
- **Scraping.** Republishing or lightly changing content from elsewhere,
  or compiling embeds, without added value. [S111]
- **Site reputation abuse.** Third-party content placed on a strong host
  mainly to borrow its ranking signals. A client's own subfolder run by
  a white-label vendor can fall here. [S111]

For generative AI, Google says it can help research and add structure,
but many pages made without added value may break the scaled-content
policy; output may hold hallucinations, so all of it is fact-checked and
reviewed by automated readers, and markup validated. For shops, Merchant
Center requires the IPTC TrainedAlgorithmicMedia tag on AI images and
AI-generated product titles and descriptions labelled as AI-generated
separately. [S118] The AI-content labelling rules for
the UAE are in [compliance](../../compliance/SKILL.md); cite them there.

If such content is already on the site, Google's instruction is to
exclude it from Search. [S111]

## The value test (run before any build)

Take two pages from the proposed set. Delete the words that come from the
template (headings, boilerplate, the place or product name). Answer:

1. Is what remains different in substance, and drawn from a real data
   source the client owns (stock, prices, branches, technicians, reviews,
   times, measurements)? A name swap is not different.
2. Can a person finish a task on the page that they cannot finish
   on the pages above and below it?
3. Would the client be content for a customer to land on it from search
   without ever seeing the home page?
4. Is there demand: does a results page for the query show pages of
   this kind ([search intent](search-intent-serp.md))?

A set passes only if all four answers are yes for a random sample of ten
pages. If question 1 fails, do not build; the set is a doorway.
[judgment]

## When the standard move is wrong

- "A page for every city in the UAE": a service that is not delivered in
  Ajman gets no Ajman page. Build pages only where the client serves,
  holds real facts and can take an order. [S111]
- "AI can write 2,000 product guides in a week": speed is not the
  problem; added value per page is. Write a pilot by hand, find the data
  that makes pages differ, then automate the assembly of data, not of
  prose. [S118] [judgment]
- "Translate the English set into Arabic automatically": machine
  translation of scaled pages is named in the policy. [S111] Arabic is
  written ([multilingual](../playbooks/multilingual-seo.md)).
- "Noindex the thin ones and keep the rest": that is acceptable for a
  mixed set, but noindexed pages still cost crawl time because Google
  fetches them to read the tag. [S110] Prefer not building them.

## Rollout rule (staged release)

1. **Pilot of 20 to 50 pages**, picked to cover the weakest data, not the best.
   Every page is read by automated readers; the Arabic ones go through
   `arabic-check` (OCR, shaping) and the Arabic gate (4me). Index them.
   [judgment]
2. Wait 4 to 6 weeks. Read in Search Console: share indexed, impressions
   and clicks per page, and the page-indexing reasons. [judgment]
3. **Go** if most pilot pages are indexed and the pages that are
   indexed earn impressions on their own query; about 70 per cent indexed
   is a working line. **Fix** if indexed but no impressions: the pages
   are in the index and not wanted. **Stop** if most are
   "crawled - currently not indexed" or "discovered - currently not
   indexed". [judgment]
4. Release in steps of ten times the previous count, never more, and
   re-read between steps. [judgment]
5. Keep a pull-back trigger: if a step drops the indexed share or a
   spam or core update coincides with a fall on the set, stop releasing
   and read [traffic drop](../playbooks/traffic-drop-diagnosis.md) and
   [the December 2026 note](google-updates-december-2026.md).

Large sets also raise the number of URLs Google knows about; keeping
that inventory small and consolidated is the main lever on crawling.
[S110] Read [log-file analysis](../playbooks/log-file-analysis.md) after
step 3 on any set above a few thousand pages.

## Threshold rule: which generated pages get indexed

Decide by a rule applied to data, not by a hand-picked list. Example
for a listing portal's location-and-type pages (a set of 1,500):

1. At least 6 active listings (a page with 2 is thin and changes daily).
2. At least 4 of them with photos.
3. Facts the page can state that others cannot: price range, count,
   average size, newest date, all from live data.
4. A query seen in Search Console or the live results for that place and
   type, in the page's language.

A page that passes all four is indexable and in the sitemap; one that
fails any is `noindex, follow` and out of the sitemap, and is
re-tested weekly so it can enter when it passes. Count each outcome. An
AI-written introduction is not required; if one is used it is read for
facts and checked against the data, since scaled text made mainly to
rank breaches the spam policy. [S26] Do the arithmetic before release:
if 1,500 candidates give 520 passing, release 520 in the staged steps
above, not 1,500. Method: set the numbers from the site's own data,
count the candidates that pass all four, release that count.

## Build rules for templated pages

- One canonical address per page; no parameters in links to the set.
- Visible, unique title and heading from the data, not the template
  alone; markup matches what the page shows
  ([structured data](structured-data.md)).
- A page whose data goes stale (price, stock, date) is updated, redirected
  or returned as 404 or 410 when it ends; do not leave expired pages up.
  [S110]
- Internal links come from a real hierarchy (hub, then children), not
  from a link block on every page ([architecture](architecture-linking.md)).
- Images made with AI carry the labels the compliance pack requires;
  Google Merchant Center asks for IPTC `TrainedAlgorithmicMedia` metadata
  on AI-generated product images. [S118]

## Worked example (fictional: Daleel Home Care)

The client asks for 90 pages: 6 services times 15 emirate areas.

- Value test: Daleel serves Dubai, Sharjah and Ajman only, with local
  technician counts, call-out fees and about 40 reviews per emirate.
  Pages for the other 12 areas share nothing but a name.
- Decision: build 18 pages (6 services times 3 emirates), each with its
  own fee table, coverage list by neighbourhood, technician note and
  reviews quoted with consent. Decline the other 72 and say why: doorway
  abuse names pages for places that funnel to one page. [S111]
- Pilot: 6 pages first (one per service in Dubai). Read at week 6.
- Arabic: the Arabic pages are written by the Arabic editor from the same
  data, not translated from the English.
- Reported to the performance-lead as a spam-policy risk avoided.

## Failure modes

- Index rate falls after a release. Detect: indexed share and
  "crawled - currently not indexed" counts in Search Console.
- Impressions arrive and clicks do not: pages match a query and do not
  satisfy it. Detect: position and CTR by template.
- A vendor-run section on the client's domain. Detect: a subfolder with a
  different design, authors and topics. Escalate before it ships. [S111]
- Pages built for a query set and not for customers: the sales team
  cannot say what a lead from the page wants.

Escalate to the performance-lead any request that fails the value test
but is wanted anyway; do not build it. Guidance for marketers, not legal
advice; check the primary source and note the date read before acting.

## Spam policy page re-read, 2026-12-14

- Scaled content abuse: examples include scraping feeds or search
  results to build many pages, including through synonymising or
  translating; stitching content from pages without adding value;
  several sites built to hide the scale; keyword pages that make no
  sense. Host such content on your site and Google says exclude it
  from Search [S14057].
- Doorway abuse: multiple domains or pages aimed at cities or
  regions that funnel to one page; pages built to funnel visitors;
  substantially similar pages closer to search results than a
  browseable hierarchy [S14057].
- Site reputation policy: third-party content is a problem only when
  it is published mainly because of the host's established ranking
  signals. Not inconsistent: wire services, syndicated news, user
  content on forums, editorial columns, and advertorials meant for
  the publication's own readers; affiliate links with proper
  qualifiers are fine [S14057].
- Expired domain abuse: buying an expired domain to host low-value
  content for ranking [S14057].

## Advanced methods

1. Uniqueness floor. After stripping template text, require at least
   a stated number of distinct facts per page (for example 5 facts
   from the client's own data); pages below it do not publish.
2. Pilot gate. Publish 20 pages, wait for indexing, read the Page
   indexing report for that sitemap; scale only if most are indexed
   and earn impressions.
3. Data lineage. Each page field maps to a source table with an
   owner and a refresh date; a field with no owner is removed.
4. Kill switch. A noindex flag by template that the developer can set
   in one release if the set turns out to be thin.
5. Sample read. Automated readers read 5 per cent of pages each
   release, in the language of the page; Arabic goes through the Arabic
   gate (4me). No person of ours is waited for.
6. Folder isolation. Put the set in its own folder with its own
   sitemap so it can be measured and withdrawn without touching the
   rest.

## Choosing

- Brief: 200 branch or product pages with real data. Build, with the
  uniqueness floor and the pilot. Why not hand-written pages: slower
  with no better result.
- Brief: city pages for cities not served. Do not build; doorway.
- Brief: a vendor-run subfolder. Check the site reputation policy;
  keep editorial control or move it off the host.
- Brief: AI-written location text. Fact-check each page against the
  client's data; do not publish untouched output.
- Brief: client wants 5,000 question pages. Refuse; build the 30
  that match real queries and expand on evidence.
