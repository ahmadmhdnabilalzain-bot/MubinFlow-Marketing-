# Playbook: a site move and the redirect map

Trigger: any change of URLs: replatform, redesign, domain or language
restructure. Pair this with [migration](migration-protection.md),
which owns launch, monitoring and rollback; this file owns the map.
Inputs: the old site's crawl, Search Console and link exports, the new
site's URL list or staging crawl. Output: a redirect map inside a
`seo-change-set` ([template](../templates/seo-change-set.md)).

## Why the map is judgement, not a lookup

The redirect mapper in `site-audit` proposes, for each old URL, the
best new URL by path and by content similarity (title, heading and
text), with a confidence from 0 to 1 and a band: `exact`, `high`
(0.8 and over), `medium` (0.55), `low` (0.3) or `none`. It keeps
Arabic with Arabic. It
is fast and wrong in predictable ways: it cannot know that two pages
with similar words serve different intents, or that a retired service
has no true successor. Treat its output as a first draft for you to
overrule, and the confidence as a queue for your attention, not a
grade.

## Steps

1. Weigh the old URLs before mapping. Rank by clicks, conversions and
   inbound links; the pages holding strong links get the closest
   one-to-one match ([migration](migration-protection.md) step 2).
   Done when the top URLs are marked and the list is dated.
2. Run the mapper on the full old list: `pnpm --filter
   ./packages/site-audit audit move <old-url> <new-url>` prints each
   old address, its new address, band and confidence. Keep the first
   match, the band, the confidence, its `why` and the `alternatives`.
3. Sort by confidence, then by weight. Open every high-weight row
   whatever its confidence: a confident wrong match on a money page
   costs more than ten uncertain ones on archive pages.
4. Check the match is the same intent, not the same words. A "laser
   hair removal Dubai" page maps to the equivalent page, not to the
   general treatments hub, even if the hub scores higher on content.
5. Decide the no-match rows. Retired content goes to the closest
   relevant page, or answers 410. Never send many unlike pages to the
   home page: Google may read mass redirects to the home page as soft
   404s [S12][S5].
6. Pair the languages. An Arabic URL maps to the Arabic equivalent,
   never to English; if the Arabic page is gone, map to the Arabic
   hub. Then re-run the [hreflang check](hreflang-pairs.md) on the new
   site, because a map that changes one side of a pair breaks the pair.
7. Rules for the developer: server-side permanent redirect, one hop,
   no chains, parameters and uppercase variants covered, images and
   downloads that earn traffic or links mapped too. Keep them at least
   a year [S12].
8. Test the map before launch (the package's `checkRules` rejects
   loops, chains, self-moves and one address with two targets): crawl the old
   list against staging and
   count the answers. Done when every row ends in one 200 on the new
   site, with zero loops and zero chains.

## Decision points

- Band `low` or `none`, or confidence below about 0.5 [judgment]: do
  not accept the match; read both pages. A `none` row has no target:
  place it yourself.
- Two old pages map to one new page: fine if they were duplicates; if
  they were two intents, the new site is merging them and the move
  carries that cost. Say so to the performance-lead.
- A page with strong links and no good home: ask the web-developer
  for a page that deserves them, rather than losing the links.
- A move that also changes copy, platform and structure at once:
  advise phases; record the risk if refused.

## Failure modes

- Accepting the mapper's top match without opening it. Detect: no row
  has a reviewer note.
- Mapping by title words across languages. Detect: an Arabic URL
  landing on an English page.
- Chains created by the map itself (old to interim to new). Detect:
  the staging crawl shows two hops.

## Effort

A small site: half a day with the mapper. A large site: two to three
days of review, weighted by traffic [judgment].
