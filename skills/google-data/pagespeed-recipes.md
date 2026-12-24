# PageSpeed recipes for UAE sites

Verified: 2026-12-10

## Use this when

Auditing a client's site, comparing competitors, or scoping a
speed fix. Interpretation rules are in pagespeed-metrics.md; field
meanings in pagespeed-api.md.

## 1. Quick audit of one page

1. List the pages that matter: home, top landing page, a product or
   service page, the booking or enquiry page. Done when the list
   has at most five addresses the client agrees.
2. For each, run `strategy=mobile` three times and `desktop` once,
   `category=performance` only. Record the median.
3. Read `runtimeError`, `runWarnings` and `finalUrl` first.
4. Take field data (page, else origin) as the verdict; take lab
   metrics and audits as the diagnosis.
5. Name the biggest cause per failing metric from the audits (the
   LCP element, third-party blocking time, layout-shift sources).
6. Report: what passes, what fails, the likely cause, the effort
   to fix, and what to retest.

## 2. Competitor speed table

1. Same pages (home and one landing), same strategy, three runs
   each, median.
2. Show field category (`FAST`, `AVERAGE`, `SLOW`) first; scores
   second; mark "no field data" where absent.
3. Do not rank by the lab score alone: it moves between runs.
4. Note one decisive point only, such as "LCP is the hero image in
   all three".

## 2b. What a small UAE site returns

Measured on 2026-12-10, mobile: a large tourism site returned page
and origin field data (origin SLOW) after redirecting to `/en`
(`finalUrl` differed from the request); a small cultural site
returned page-level data for two metrics and origin data for five
(origin FAST); a government site returned `NO_FCP` and another
returned `FAILED_DOCUMENT_REQUEST`, so no figures at all
[measured]. A page can hold fewer field metrics than its origin;
state which level and which metrics you got.

## 3. What commonly drives UAE sites' numbers

These are patterns to check for, not facts about any site.
[judgment]

- Server or CDN far from the UAE: a slow first byte raises LCP.
  The pages read do not say where Google's lab test runs from, so
  treat lab TTFB as a Google datacentre figure, not a UAE one
  [judgment]. Field data comes from Chrome visitors of the page or
  origin; the answer has no country field, so it is not a UAE-only
  figure [measured: no country key in the answer].
- Large hero images and video autoplay on mobile.
- Arabic web fonts: several weights loaded without subsetting or
  `font-display`, causing late text and layout shift.
- Right-to-left layouts that swap sizes after the script loads.
- Third-party tags: chat and WhatsApp widgets, tag managers, ad
  pixels, map embeds: they raise blocking time and hurt INP.
- Cookie and consent banners that shift content.
- Bilingual redirects: `/` to `/en/` or `/ar/` adds a hop; test
  the final address (`finalUrl`).
- Single-page apps that render after load: poor LCP in the lab and
  no content for crawlers (see [ai-search](../ai-search/SKILL.md)).

## 4. Setting a target

- Pass all three vitals in the field at the 75th percentile [S27].
- Lab target for development: LCP under 2.5 s and TBT low in the
  lab, with several runs. [judgment]
- Do not promise a score of 90. The curve is steep near the top
  [S28]; promise the vitals.

## 5. Retest rules

- After a fix, field data moves only as new visitors accumulate;
  do not promise it in days. The collection window is not stated
  in the pages read: record the date and, within a search order only
  (no watch on a delivered website, 4qt, 4rz), recheck weekly [judgment].
- Retest in the lab the same day to confirm the mechanism.

## 6. Hand-offs

A speed finding goes to the web developer as: the address, the
metric, the audit id, the evidence (numeric value and unit), the
suspected cause, and the acceptance test (re-run three times,
median under the target). Do not hand over a score.

## Failure modes

- One run, one number, one verdict.
- Testing the staging site, then reporting as the live one.
- Testing only the home page.
- Ignoring that the page blocks Google's test agent or needs
  consent to render.
- Promising a ranking effect from a speed score; the ranking
  claim is outside this pack.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
