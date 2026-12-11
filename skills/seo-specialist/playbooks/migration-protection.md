# Playbook: protecting SEO through a migration or redesign

Trigger: any replatform, redesign, domain change, URL change, HTTPS or
host move, merge of sites, or language restructure. Inputs:
`landing-page-build`, `qa-report`, project plan from the web-developer or
project-manager, the current crawl, the planned URL map. Output: migration
section in a `seo-change-set` and a go/no-go call to the performance-lead.

Verified: 2026-12-06.

## Principles

- A migration is safe when every URL that matters has a mapped
  destination, the new site is indexable, and nothing else changes in
  the same window. Google advises changing one thing at a time and
  expecting temporary ranking changes. [S12]
- The safest migration is the one that does not change URLs. Push back
  on URL changes that serve no user purpose.
- A redesign needs a case before it needs a map. If the client asked
  for "a new look" with no performance reason, ask the web developer
  for the redesign diagnostic first; a repair on the same URLs costs
  less rankings than a rebuild. [judgment]

## Steps

1. Scope early: join planning before design is final. Done when the
   SEO requirements are in the brief
   ([template](../templates/seo-change-set.md)).
2. Baseline: crawl the old site; export Search Console and analytics
   by URL; list top URLs by clicks, conversions and links. Add the
   asset inventory: page count, most visited pages, inbound links by
   page and source, which inner pages hold links, the strongest links,
   queries now ranked and best queries. Done when saved with a date.
   Pages that hold strong links get the most careful one-to-one
   mapping.
3. Build the URL map: every old indexable URL to its new equivalent;
   same content gets the same path where possible; retired content gets
   the closest relevant page or 410
   (build the map with [site moves](site-move-redirects.md)). Mass
   redirects to the home page may be treated as soft 404. [S12][S5]
4. Redirect rules: server-side 301 or 308, one hop, no chains; Googlebot
   follows up to 10 hops but chains should stay near one. [S5][S12]
   Keep redirects at least a year. [S12] A permanent redirect does not
   lose link credit, so do not buy links to compensate. [S12]
5. Carry over: titles, descriptions, headings, body text, internal
   links, structured data, hreflang, canonicals, image alt text,
   analytics tags, and the images and downloads (PDFs) that already
   earn traffic or links, with redirects for each. [S12]
   Done when a crawl of staging passes the
   [change-set review](../checklists/change-set-review.md).
6. Staging control: block staging from indexing and make sure the block
   is not shipped; remove any `noindex` or robots disallow before
   launch. [S12][S16]
7. Domain moves: verify old and new properties; use the Change of Address
   tool for domain or subdomain moves only, not for path or protocol
   changes. [S12] Host or CDN moves with the same URLs: lower DNS TTL at
   least a week ahead, keep the old host live until its traffic ends.
   [S48]
8. Launch timing: not during a core update or a client peak; pick a
   low-traffic window (for a retail client, not Ramadan evenings or
   Eid weeks [judgment]); keep the developer on call. For a large site, move one
   section that changes rarely first, then the rest, remembering that a
   pilot does not show every problem. [S12]
9. Day 0 checks: robots.txt, redirects sample, sitemap submitted,
   indexability of key pages, one canonical host (the other redirects
   permanently to it [S4]), analytics firing, no 5xx.
10. Weeks 1 to 8: monitor indexed pages, 404 and 5xx, clicks by URL
    group against baseline; fix unmapped URLs the logs and Search Console
    reveal.

## Decision points

- Traffic drops of 10 to 20 per cent in the first weeks can be normal;
  more than 30 per cent with indexing falling is an incident
  [judgment].
- Rollback criteria written before launch: robots block live, mass
  5xx, or redirects failing; rollback within hours.
- Combined moves (domain plus redesign plus new copy): advise splitting
  into phases; if refused, record the risk and add checkpoints.

## Refused after a drop

When rankings fall, do not "fix" them with bought links, press-release
or guest-post links with optimised anchors, low-quality directory
listings or forum signature links: Google's spam policy lists these as
link spam [S26]. Diagnose the map, indexing and content first; wait
for reprocessing; report the real cause. A client who insists goes to
the performance lead.

## Failure modes

- Staging robots rules copied to production: the commonest launch
  disaster. Detect: day-0 check.
- Redirect map missing parameters, uppercase variants or images.
- Content pruned at the same time as the move, hiding the cause of a
  drop. [S32]

## Effort

Planning and mapping 2 to 5 days; launch week full attention; monitoring
8 weeks [judgment].
