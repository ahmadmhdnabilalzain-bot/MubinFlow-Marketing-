# Framework: aligning web search with video, social search and maps

Verified: 2026-12-14.

Use when: the client is findable on more than Google's web results: a
YouTube channel, social search (TikTok, Instagram), a map profile. The
SEO specialist owns the alignment (one demand map, one vocabulary, one
measurement); the craft sits elsewhere: video in
[YouTube and video SEO](youtube-and-video-seo.md), social captions with
the social-media-manager. Not for: building every channel for every
client; most clients need two.

## What a senior does

Start from demand, not channels: where does the buyer look for this
thing, in which language, with which words? Then give each channel one
job, one owner and one number, and make the words match across them so
every surface reinforces the same entity. [judgment]

## Step 1: the demand map

1. Take the clusters in the `keyword-map`. For each, add a column per
   surface: web results, YouTube, social search, maps. Mark where the
   buyer actually searches, using evidence: Search Console queries,
   YouTube Studio search terms, and the client's own enquiry records.
   Done when each cluster has a primary and a secondary surface.
2. Rule: invest in a surface only where it is primary for a money
   cluster or its cost is near zero [judgment]. UAE search is mostly
   Google web; Bing is about 2 per cent. [S43]
3. Note the language per surface: Arabic, English and Arabizi.

## Step 2: one vocabulary

Build a shared term sheet: the brand name in both scripts, the product
and service names, the five to ten core phrases each language uses, and
the phrases never to use (claims the client cannot make). Every channel
owner uses it. Check each surface for drift: channel
name differs, handle differs. Fix toward the entity name
in the organisation node ([entity graph](structured-data-entity-graph.md)).

## Step 3: YouTube and video

Own the demand side: which queries show video results on Google, which
buyer questions need a how-to, which pages should embed which video
(with `VideoObject` markup and a transcript). The production belongs to
the film and video roles; the title, description, chapters and
thumbnail rules are in [YouTube and video SEO](youtube-and-video-seo.md).

## Step 4: social search

TikTok and Instagram users search by phrase. Give the social-media-
manager the cluster phrases in each language so captions, on-screen text
and spoken lines carry them; keep the handle and display name aligned
with the brand name; link bio to the right landing page with a tagged
URL (UTM rules in `measurement`). Social search is a discovery channel;
do not count its reach in the SEO report; show it in its own line.

## Step 5: maps

Maps and assistants follow the Business Profile
([local SEO](../playbooks/local-seo.md)).

## Step 6: report one line per surface

Surface, query set, visibility measure (clicks, video views from
search), conversion measure, owner,
next action. Keep surfaces apart; do not add impressions across them.

## Decisions

- Video where buyers watch (how-to, repair, recipes) and not where
  they read (tax, legal): decide by the results page, not fashion.

## Surface limits read 2026-12-14

- YouTube: a channel default description allows at most 5,000
  characters [S14035].
- Use each limit to plan the shared term sheet: the core phrase must
  fit the shortest field in both scripts before it goes anywhere else
  [judgment].

## Advanced methods

1. Demand matrix. Rows are clusters, columns are surfaces, cells hold
   evidence (query counts, video search terms);
   a surface with no evidence is not funded.
2. Shortest-field-first. Write each core phrase for the shortest
   field in English and Arabic, then expand for longer fields.
3. Drift scan. Monthly: compare the brand and product name across the
   site, channel and profiles; log
   differences and fix toward the entity name.
4. Cross-feed. Export YouTube search terms into
   the keyword map; export Search Console queries to the other
   owners.
5. One-line-per-surface report: spend, visits, the next action and the
   owner, so no surface hides inside "SEO".
6. Dependency rule: channel changes follow the pack that owns them; this
   role checks only the alignment.

## Choosing

- Brief: restaurant. Maps and profile first, YouTube optional.
- Brief: video-led brand. YouTube plus site transcripts; coordinate
  with the social team.
- Brief: client wants every channel. Pick two and say why the rest wait.

## Failure modes

- Three channels, three names. Detect: the term sheet audit.
- Counting platform impressions as SEO wins. Detect: the report adds
  surfaces.
- Arabic phrases that readers do not use. Detect: they pass the
  gulf-reader's attested-usage check
  (`../../gulf-reader/frameworks/attested-usage.md`).

## Tools and how this agent gets the result

- YouTube Studio, TikTok analytics:
  the client's logins; the client's team exports reports; the agent
  reads them.
- Search Console, GA4 for the web side: from the exports the client sends;
  the month report reads Search Console only where a link exists.
  [tools](../tools.md)
- The agent briefs and reviews video and social work against the term
  sheet, and their roles produce it.

## Worked mini-example: Rimal Roastery

Cluster "cold brew bags Dubai": primary surface web results;
secondary TikTok search. Term sheet fixes "drip bags" vs "pour-over
bags" in English and the Arabic equivalent attested by the
gulf-reader's attested-usage check
(`../../gulf-reader/frameworks/attested-usage.md`). Product page and
video how-to share the term; TikTok captions use it; one report line
per surface.
