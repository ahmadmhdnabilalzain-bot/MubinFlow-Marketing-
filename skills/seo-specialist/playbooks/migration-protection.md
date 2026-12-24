# Playbook: protecting SEO through a migration or redesign

Trigger: any replatform, redesign, domain change, URL change, HTTPS or
host move, merge of sites, or language restructure. Inputs:
`landing-page-build`, `qa-report`, project plan from the web-developer or
project-manager, the current crawl, the planned URL map. Output: migration
section in a `seo-change-set` and a go/no-go call to the performance-lead.

Verified: 2026-12-14.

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
   changes. [S12] Host or CDN moves with the same URLs: lower DNS TTL to a
   few hours at least a week ahead, keep the old host live until all
   users and Googlebot are served by the new one, and check the
   firewall or DoS protection does not block Googlebot. [S48]
8. Launch timing: not during a core update or a client peak; pick a
   low-traffic window (for a retail client, not Ramadan evenings or
   Eid weeks [judgment]); keep the developer on call. For a large site, move one
   section that changes rarely first, then the rest, remembering that a
   pilot does not show every problem. [S12]
9. Day 0 checks: robots.txt, redirects sample, sitemap submitted,
   indexability of key pages, one canonical host (the other redirects
   permanently to it [S4]), analytics firing, no 5xx.
10. Weeks 1 to 8, run by the client's team (we hold no login and watch
    nothing we do not host): indexed pages, 404 and 5xx, clicks by URL group
    against baseline; unmapped URLs their logs and Search Console reveal are
    mapped in a new order.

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

Planning and mapping 2 to 5 days; launch week full attention; the client's
team monitors for 8 weeks [judgment].

## When several changes are asked for on one date

A programme that changes domain, platform, URL scheme and language
folders at once cannot be diagnosed if it fails: the loss could come
from any of the four. Google advises moving in stages and expecting
temporary swings. [S12] A fixed public date does not change that; it
changes what you offer. Offer a sequence, one change class per
release, each gated by the thresholds below:

1. Release A: new domain and new platform on unchanged paths (same
   path, same slug, same language parameter). Only the host and the
   code change, so the redirect is a pure host swap by rule.
2. Release B: new URL scheme on the new domain, after A holds for
   4 weeks and the thresholds are green.
3. Release C: the language move (for example a parameter to language
   folders) with its hreflang pairs ([hreflang](hreflang-pairs.md)).

If the date is fixed and the client will not stage, the second-best
route is one gated cut-over after a full rehearsal on a production-size
copy, with the thresholds table below and a rollback that can run in under an
hour. Record that the client chose the higher risk and who decided.
The client's peak season is a reason to stage, not to compress. [judgment]

## Pre-launch thresholds (one table, one rehearsal)

Run on a production-size copy the day before launch. Any "stops" row
that misses its pass line stops the launch. [judgment]

| Test | Method | Pass | If missed |
| --- | --- | --- | --- |
| Top URLs redirect | crawl top 5,000 old URLs | 100% 1 hop to 200 | stops |
| Rest of the map | crawl 2% random sample | 99.5% 1 hop to 200 | fix |
| Chains and loops | same crawls | 0 | stops |
| Staging reachable | fetch as a bot | 401 or 404 | stops |
| Block on templates | robots, meta, header | 0 | stops |
| Canonicals | crawl indexable | 100% self | stops |
| Hreflang returns | sample 500 pairs | 100% | fix |
| Titles, H1, schema | diff old v new | 98% equal | fix |
| Rendered content | render 200 per template | key text in all | stops |
| Core Web Vitals | lab, per template | not worse than old | fix |
| Sitemap clean | crawl its URLs | 98% indexable 200 | fix |
| Rollback | timed restore | under 60 min | stops |
| Analytics, forms | live test | all firing | stops |
| Owner on call | named, with deputy | yes | stops |

## Staging that Google has already found

If Googlebot has fetched the staging copy (a blank `robots.txt` is
enough), fix it in this order, before any launch work: put the host
behind login or an IP allow-list so it answers 401; add `X-Robots-Tag:
noindex` at the server for any answer that remains; then let it return
404 or 410 so URLs fall away. Do not add `Disallow: /` first: a blocked
URL cannot be fetched, so the `noindex` is never seen and the URL can
stay indexed. [S4][S16] A temporary Removals request lasts about 6
months and is a stopgap only. [S145] Check the sitemap and canonicals on
the new site never name the staging host.

## The old domain's robots.txt stays open

After a domain move, do not add `Disallow: /` to the old host "so
Google drops it". Google must fetch each old URL to see the redirect and
transfer the signal; a blocked URL shows no redirect. [S12][S5] Keep the
old `robots.txt` live and permissive, keep the redirects at least a
year, keep the old host's DNS and certificate renewed, and keep its
Search Console property. Change of Address is for a domain or subdomain
move only, and is used after the redirects are proven on a sample, not
before. [S12]

## Numeric rollback triggers

Write these into the runbook before launch. They are working numbers
set against the baseline. [judgment]

| Signal | Check | Trigger |
| --- | --- | --- |
| Indexable 200s on new site | crawl of the sitemap sample | under 98% |
| Old URL redirects to 4xx or 5xx | log sample, hourly | over 1% |
| Server errors on Googlebot hits | logs | over 2% for 2 hours |
| Crawl requests a day | Crawl Stats | under 50% of baseline at 72 hours |
| Clicks, top 5,000 URLs | Search Console | under 70% at day 14, falling |
| Enquiries (form, call) | analytics | under 60% for 7 days |
| Robots, noindex | fetch every 15 min | any live block on a template |

A single trigger hit means the client's named rollback owner stops
and decides within an hour: fix forward if the cause is a rule, roll
back if it is not understood. A rollback keeps the new site built and
puts the redirects and DNS back.

## Launch runbook by clock time

Use the client's local time (UAE is UTC+4). Pick a low-traffic day and
a morning start, so the team works in daylight with the vendor awake.
Rows marked SEO are yours to specify and read; the client's admin or the
web-developer runs the property, sitemap and URL actions. "Admin" is the
client's admin.

| Time | Step | Owner | Done when |
| --- | --- | --- | --- |
| T-7 days | Lower DNS TTL (hours or less); freeze content | Admin | TTL live |
| T-1 day | Full crawl of staging; rehearsal logged | SEO | thresholds green |
| 06:00 | Code freeze; backups; rollback tested | Developer | restore proved |
| 07:00 | Verify property in Search Console | Admin | verified |
| 08:00 | Switch DNS or edge; redirects on | Admin | rules live |
| 08:30 | Sample 500 old URLs: one hop to 200 | SEO | 100% pass |
| 09:00 | Fetch robots, check canonicals, hreflang, noindex | SEO | no block |
| 09:30 | Submit sitemaps, split by template | Admin | accepted |
| 10:00 | Analytics, forms and calls tested live | Developer | firing |
| 12:00 | First log read: 5xx, 404, redirects | SEO | under triggers |
| 17:00 | Go-on or rollback call | Client | decision logged |
| Day 2 to 3 | Change of Address, if domain moves | Admin | submitted |
| Day 3, 7, 14 | Crawl, clicks, enquiries vs triggers | Admin | sent |

## Forecast as ranges by phase

Never one figure and never a date for recovery. Method, for any figures:
1. Baseline B: the last 4 weeks of organic enquiries, scaled by last
   year's change between the same weeks and the launch weeks if the
   client is seasonal. Name the source and date.
2. For each release set a loss range lo to hi (per cent of B) and a
   duration wl to wh (weeks), from the table below, widened if the
   site is large or the change touches templates. [judgment]
3. Monthly cost at the worst = B x hi; at the best = B x lo.
4. Cost across the window = B x lo x wl / 4.33 (best) to B x hi x wh /
   4.33 (worst); the likely case uses the middle of both ranges.
5. A release that touches one share s of traffic (a language, a
   folder) loses lo x s to hi x s of the total.
6. Add the releases. State the sum of worst cases, the likely sum and
   the failure line: loss still above hi after wh weeks, or indexing
   falling past it, is a failure.

| Release | Loss | Weeks | Applies to |
| --- | --- | --- | --- |
| A, host swap, same paths | 5 to 15 per cent | 3 to 6 | all |
| B, new URL scheme | 10 to 25 per cent | 4 to 8 | all |
| C, language folders | 5 to 15 per cent | 3 to 6 | that share |
| One combined release | 15 to 40 per cent | 8 to 16 | all |

Worked sample (an invented used-car portal, B = 5,600 enquiries a
month, Arabic share 35 per cent):
- A: 280 to 840 a month; across the window 194 to 1,164; likely 582.
- B: 560 to 1,400 a month; 517 to 2,587; likely 1,358.
- C: 98 to 294 a month (1.75 to 5.25 per cent of the total); 68 to
  407; likely 204.
- Staged sum: 779 to 4,158 enquiries lost, likely about 2,144, over
  about 20 weeks plus the 4-week holds between releases.
- One combined release: 840 to 2,240 a month; across the window 1,552
  to 8,277, likely about 4,268, with a longer tail and no way to say
  which change caused it.

## The board paragraph

Say four things in plain words: what is changing and why; the temporary
cost in enquiries as a range (for example "between 560 and 1,400 fewer
a month for up to 8 weeks" for the URL-scheme release); the date as a
gate, not a promise, with the numbers that open it; and who decides
("the CEO decides the date; the SEO owner can stop the launch on any
trigger"). End with the cost of staging against the cost of one failed
launch.

## Settings, methods and choosing

Google's site-move settings read on 2026-12-14, the redirect test
harness, and which approach fits which brief are in
[migration methods](../library/d21/migration-protection-methods.md).
