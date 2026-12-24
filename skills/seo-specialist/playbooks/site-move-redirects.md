# Playbook: a site move and the redirect map

Verified: 2026-12-14.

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
2. Ask the web-developer to run the mapper (you have no shell) on the
   full old list: `pnpm --filter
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
   404s [S12207][S12214].
6. Pair the languages. An Arabic URL maps to the Arabic equivalent,
   never to English; if the Arabic page is gone, map to the Arabic
   hub. Then re-run the [hreflang check](hreflang-pairs.md) on the new
   site, because a map that changes one side of a pair breaks the pair.
7. Rules for the developer: server-side permanent redirect, one hop,
   no chains, parameters and uppercase variants covered, images and
   downloads that earn traffic or links mapped too. Keep them at least
   a year [S12207].
8. Test the map before launch (the package's `checkRules` rejects
   loops, chains, self-moves and one address with two targets): crawl the old
   list against staging and
   count the answers. Done when every row ends in one 200 on the new
   site, with zero loops and zero chains.

## What Google says about the move itself (read 2026-12-14)

Source: Google's site-move guide [S12207].

- Permanent redirects (301 and its equivalents) do not lose
  PageRank; do not delay a move for fear of link loss.
- Expect ranking to fluctuate while Google recrawls: a few weeks or
  more for a medium site, longer for a large one. Google
  recommends moving a small or medium site all at once, which helps
  its systems detect the move sooner; a large site may move in
  sections, or one test section first, which eases monitoring and fixes.
- Keep redirects at least a year; for users, consider keeping them
  indefinitely, but update your own internal links so they do not
  depend on them.
- Change of Address in Search Console applies only to a domain or
  subdomain change (example.com to example.net, a.x to b.x). It is
  not for HTTP to HTTPS, www to non-www or path changes. Submit it
  for every verified variant of the old domain, even unused ones.
- Re-upload the disavow file on the new property. Search Console has
  no crawl-rate setting (removed 8 January 2024, Google Search
  Central blog, 24 November 2023).
- After redirects go live, update `rel="canonical"` to the new URLs
  and remove any staging `noindex`; a leftover `noindex` is the
  commonest launch-day loss.
- Do not redirect unlike pages to the home page; Google reads that as
  soft 404; redirect consolidated pages to the consolidated page.
- Time the move for a low-traffic day and make sure the server can
  take the extra crawl.

## Choosing the move shape

- Brief: HTTPS or www change only. Server redirect rule, no Change of
  Address, no per-URL map. Why not a full map: the path is unchanged.
- Brief: redesign, same domain, new paths. Per-URL map from this
  playbook; weigh by clicks and links.
- Brief: new domain. Per-URL map plus Change of Address for every
  variant, same-day launch. Why not phased by language: hreflang pairs
  would point across two domains mid-move.
- Brief: huge site (over 100,000 URLs). Move in sections, biggest
  money sections last, watch the sitemap indexed counts by section.
- Brief: merging two sites. Redirect to consolidated pages only;
  accept loss of thin pages with 410.
- Brief: only the CMS changes. Aim for identical URLs; a map is a
  fallback, not a goal.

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

## At a million URLs: rules, not rows

A map with one row per URL stops being reviewable past a few tens of
thousands. Write redirects as rules per template, run at the edge or
server, and keep a short row-level file for the exceptions.

1. Group the old URLs by template (area, listing, project, guide,
   expired). Per template, state the old pattern, the new pattern and
   whether the new path can be built from the old one alone.
2. Where it can (a guide `/en/blog/{slug}` to `/guides/{slug}/`), one
   rule does it: pattern, target, status 301, one hop. Test the rule on
   a sample of 200 per template, stratified by traffic band.
3. Where the new path needs data the old one lacks (a listing id that
   now carries an area slug), do not send the request through the
   application and then redirect again: that is two hops. Load an
   `id` to `slug` table into an edge key-value store and answer the
   redirect from it in one step. 600,000 pairs of a few dozen bytes is
   tens of megabytes, small for such a store. Anything the table lacks
   falls through to the expiry rule below.
4. Row-level exceptions go in a file read before the rules: the
   money pages and the pages that hold strong links (for example the
   top 5,000 by clicks and by referring domains), and the pages whose
   intent changed. Exceptions win over rules; the rule order is
   exceptions, then specific rules, then general rules, then the
   fallback.
5. Link pages are judged by referring domains, not clicks. If 38,000
   domains point at a few thousand pages, those pages get a hand-checked
   row each, in the exception file, with an owner.
6. Test rules, not rows: every rule has a count of old URLs it covers,
   a sample result, and a rollback by removing the rule. `checkRules`
   still finds loops and chains in the exception file and the sample.

Sample rows (keep these fields): old URL, new URL, type (rule or
exception), status, rule id, owner, confidence, weight (clicks and
referring domains), checked on (date).

| Old | New | Type | Status | Rule | Owner | Conf. | Weight |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/en/bay/` | `/buy/bay/` | exc. | 301 | X-14 | SEO | 0.95 | 31k, 2.4k |
| `/en/p/88231` | `/buy/area/88231/` | rule | 301 | R-LIST | edge | 0.99 | 40 |
| `/en/p/71920` | none | rule | 410 | R-EXP | edge | 0.9 | 3 |

Weight is clicks a month, then referring domains where they matter.

## Expired listings: 410 or the parent

Sending 320,000 expired listings to the home page is a mass redirect to
an unrelated page, which Google may treat as a soft 404. [S12214][S12207] Decide
by rule, per listing, from data the site holds:

- Redirect to the parent area page (301) only while a close match
  exists: the area page is indexable, and the area still has at least
  6 active listings of the same type (sale or rent) and similar size,
  and the expired listing was live within the last 60 days. Method:
  every number in the rule comes from the site's own data (counts of
  live listings, dates), so a script can apply it.
- Otherwise answer 410 with a short page that shows the listing is
  gone and offers three live alternatives. A 404 and a 410 are close in
  effect; 410 states the intent. [S12214]
- Never redirect to the home page, and never redirect expired listings
  to a different area or type.
- Keep a count: how many fall to each branch, and review the share
  monthly. A rising 410 share is normal where listings expire fast
  [judgment].
- Expired listings that earned links get an exception row.

Arithmetic for the crawl: URLs to refetch divided by Googlebot
requests a day gives days of every request. If the old site gets
250,000 requests a day and 900,000 URLs must be refetched to see their
redirect, a full pass needs about 3.6 days of every request, and in
practice 3 to 6 weeks because the rest of the site keeps its share. Say
so in the forecast; submit sitemaps split by template, each under 50,000
URLs and 50 MB uncompressed, so 380,000 active listings need 8 files
or more, and keep each `lastmod` true. [S12211]
