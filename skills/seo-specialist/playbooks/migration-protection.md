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

## Steps

1. Scope early: join planning before design is final. Done when the
   SEO requirements are in the brief
   ([template](../templates/seo-change-set.md)).
2. Baseline: crawl the old site; export Search Console and analytics
   by URL; list top URLs by clicks, conversions and links. Done when
   saved with a date.
3. Build the URL map: every old indexable URL to its new equivalent;
   same content gets the same path where possible; retired content gets
   the closest relevant page or 410. Mass redirects to the home page may
   be treated as soft 404. [S12][S5]
4. Redirect rules: server-side 301 or 308, one hop, no chains; Googlebot
   follows up to 10 hops but chains should stay near one. [S5][S12]
   Keep redirects at least a year. [S12]
5. Carry over: titles, descriptions, headings, body text, internal
   links, structured data, hreflang, canonicals, image alt text,
   analytics tags. Done when a crawl of staging passes the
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
   low-traffic window; keep the developer on call.
9. Day 0 checks: robots.txt, redirects sample, sitemap submitted,
   indexability of key pages, analytics firing, no 5xx.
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

## Failure modes

- Staging robots rules copied to production: the commonest launch
  disaster. Detect: day-0 check.
- Redirect map missing parameters, uppercase variants or images.
- Content pruned at the same time as the move, hiding the cause of a
  drop. [S32]

## Effort

Planning and mapping 2 to 5 days; launch week full attention; monitoring
8 weeks [judgment].
