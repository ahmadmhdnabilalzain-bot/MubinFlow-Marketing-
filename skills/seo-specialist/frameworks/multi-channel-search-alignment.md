# Framework: aligning web search with app stores, video, social and marketplaces

Verified: 2026-12-14.

Use when: the client is findable on more than Google's web results:
an app, a YouTube channel, social search (TikTok, Instagram), a
marketplace listing. The SEO specialist owns the alignment (one demand
map, one vocabulary, one measurement); the craft sits elsewhere:
store listings in `app-marketing`, video in
[YouTube and video SEO](youtube-and-video-seo.md), social captions with
the social-media-manager, marketplaces in `ecommerce`. Not for:
building every channel for every client; most clients need two.

## What a senior does

Start from demand, not channels: where does the buyer look for this
thing, in which language, with which words? Then give each channel one
job, one owner and one number, and make the words match across them so
every surface reinforces the same entity. [judgment]

## Step 1: the demand map

1. Take the clusters in the `keyword-map`. For each, add a column per
   surface: web results, YouTube, social search, app store, marketplace,
   maps. Mark where the buyer actually searches, using evidence: Search
   Console queries, YouTube Studio search terms, store search-term
   data, marketplace search suggestions, and the client's own enquiry
   records. Done when each
   cluster has a primary and a secondary surface.
2. Rule: invest in a surface only where it is primary for a money
   cluster or its cost is near zero [judgment]. UAE search is mostly
   Google web; Bing is about 2 per cent. [S43]
3. Note the language per surface: Arabic, English and Arabizi.

## Step 2: one vocabulary

Build a shared term sheet: the brand name in both scripts, the product
and service names, the five to ten core phrases each language uses, and
the phrases never to use (claims the client cannot make). Every channel
owner uses it. Check each surface for drift: app title differs from the
site brand, channel name differs, handle differs. Fix toward the entity
name in the organisation node ([entity graph](structured-data-entity-graph.md)).

## Step 3: app stores (alignment, not the craft)

App-store listings are not a service we sell (4vi), so what is said
about the store side is advice to the client. The `app-marketing` pack
owns listings, keywords and tests; this role owns the bridge:
- Web to app: a page for each app feature with the same words the store
  uses; a smart banner or store badge; a deep link that opens the right
  screen (see `deep-links.md` in app-marketing). Test that the link
  works with the app installed and not installed.
- Keywords: feed Search Console queries and Arabic queries to the app
  keyword sheet (`aso-keywords.md`); take store search terms back into
  web content ideas.
- Variants: Apple allows up to 70 custom product pages, each with a
  unique URL, for campaigns and search terms [S131]; product page
  optimisation tests up to three treatments of icon, screenshots and
  previews [S132]; Google Play runs store listing experiments
  (one default graphics experiment or up to five localised experiments
  at a time) [S133]. Use the web analytics landing page as the test
  idea source; the test itself belongs to `app-marketing`.
- Measure the chain: web visit, store view, install, first open or key
  event, by source. Install attribution partners and SKAN are in
  `attribution-partners.md` and `skan-adattributionkit.md` in
  app-marketing; the SEO report shows only the web-to-store click.
- Ratings and reviews affect conversion on the store; coordinate the
  ask moment with the product team (`store-review-privacy.md`).

## Step 4: YouTube and video

Own the demand side: which queries show video results on Google, which
buyer questions need a how-to, which pages should embed which video
(with `VideoObject` markup and a transcript). The production belongs to
the film and video roles; the title, description, chapters and
thumbnail rules are in [YouTube and video SEO](youtube-and-video-seo.md).

## Step 5: social search

TikTok and Instagram users search by phrase. Give the social-media-
manager the cluster phrases in each language so captions, on-screen text
and spoken lines carry them; keep the handle and display name aligned
with the brand name; link bio to the right landing page with a tagged
URL (UTM rules in `measurement`). Social search is a discovery channel;
do not count its reach in the SEO report; show it in its own line.

## Step 6: marketplaces and maps

For retail: marketplace listing titles and attributes follow each
marketplace's own search logic (`marketplace-listings.md` in
ecommerce); write different copy from the store site to avoid competing
with yourself [judgment]. Maps and assistants follow the Business
Profile ([local SEO](../playbooks/local-seo.md)).

## Step 7: report one line per surface

Surface, query set, visibility measure (clicks, store impressions, video
views from search, marketplace position), conversion measure, owner,
next action. Keep surfaces apart; do not add impressions across them.

## Decisions

- App-first client with a thin site: build a small site with the
  features, pricing and help pages that rank, and link to the store;
  do not clone the store copy.
- Web-only client with no app: skip this file's steps 3 and cut the
  report line.
- Video where buyers watch (how-to, repair, recipes) and not where
  they read (tax, legal): decide by the results page, not fashion.


## Surface limits read 2026-12-14

- Google Play: app name 30 characters, short description 80, full
  description 4,000, one localised name per language; repeated or
  irrelevant keywords in these fields can lead to suspension
  [S14033].
- App Store: keywords up to 100 bytes per locale, not repeating the
  app or company name; promotional text up to 170 characters;
  description up to 4,000 characters in plain text [S14034].
- YouTube: a channel default description allows at most 5,000
  characters [S14035].
- Use each limit to plan the shared term sheet: the core phrase must fit
  the shortest field (30 characters) in both scripts before it goes
  anywhere else [judgment].

## Advanced methods

1. Demand matrix. Rows are clusters, columns are surfaces, cells hold
   evidence (query counts, store search-term rank, video search terms);
   a surface with no evidence is not funded.
2. Shortest-field-first. Write each core phrase for the 30-character
   field in English and Arabic, then expand for longer fields.
3. Drift scan. Monthly: compare the brand and product name across the
   site, store listings, channel, profiles and marketplaces; log
   differences and fix toward the entity name.
4. Cross-feed. Export store search terms and YouTube search terms into
   the keyword map; export Search Console queries to the other
   owners.
5. One-line-per-surface report: spend, visits, the next action and the
   owner, so no surface hides inside "SEO".
6. Dependency rule: store and marketplace changes follow the pack that
   owns them; this role checks only the alignment.

## Choosing

- Brief: app-only startup. App store first, web landing pages second.
  Why not a content site first.
- Brief: restaurant. Maps and profile first, YouTube optional.
- Brief: retailer on Noon and Amazon. Marketplace titles and site titles
  aligned; do not duplicate site copy.
- Brief: video-led brand. YouTube plus site transcripts; coordinate
  with the social team.
- Brief: client wants every channel. Pick two and say why the rest wait.

## Failure modes

- Three channels, three names. Detect: the term sheet audit.
- Counting platform impressions as SEO wins. Detect: the report adds
  surfaces.
- A deep link that fails when the app is not installed. Detect: manual
  test on a clean device.
- Copying web copy into store keywords field in the wrong script.
  Detect: Arabic listing keywords pass the gulf-reader's attested-usage check
  (`../../gulf-reader/frameworks/attested-usage.md`).

## Tools and how this agent gets the result

- App Store Connect, Play Console, YouTube Studio, TikTok analytics:
  the client's logins; the client's team exports reports; the agent
  reads them.
- Search Console, GA4 for the web side: from the exports the client sends;
  the month report reads Search Console only where a link exists.
  [tools](../tools.md)
- The agent briefs and reviews video and social work against the term
  sheet, and their roles produce it. Store points are advice to the
  client's team (4vi).

## Worked mini-example: Rimal Roastery

Cluster "cold brew bags Dubai": primary surface web results and
marketplace; secondary TikTok search. Term sheet fixes "drip bags" vs
"pour-over bags" in English and the Arabic equivalent attested by the
gulf-reader's attested-usage check
(`../../gulf-reader/frameworks/attested-usage.md`). Product page and video
how-to share the term; TikTok
captions use it; the marketplace title uses it; one report line per
surface; no app is involved, so Step 3 is skipped.
