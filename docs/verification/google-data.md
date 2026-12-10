# Verification note: google-data

A public record of what was built and checked. Facts about the three
Google services were read on their own pages on 2026-12-10.

## What was built

`skills/google-data/`: a shared knowledge pack on the Places API
(New), the YouTube Data API v3 and PageSpeed Insights, with 19 topic
files, `sources.md` (30 sources, all primary) and a router in
`SKILL.md`. `evals/google-data/`: 49 factual questions. The entry
in `org/packs.json` registers the pack as shared.

## Coverage map

- Places endpoints and choice of call: `places-map.md`.
- Text Search: `places-text-search.md`.
- Nearby Search: `places-nearby-search.md`.
- Place Details, Photos, Autocomplete: `places-details-photos.md`.
- Fields, SKUs, masks: `places-fields-and-skus.md`.
- Prices, free caps, quotas: `places-cost-and-quota.md`.
- Errors and recovery: `places-errors.md`.
- Storage, caching, attribution, reviews: `places-terms.md`.
- Place types: `places-types.md`.
- UAE recipes (competitor map, grid sweep, listing audit, Arabic):
  `places-recipes.md`.
- YouTube quota and unit costs, June 2026 granular quota:
  `youtube-quota.md`.
- Channels, videos, figures and their limits:
  `youtube-channels-videos.md`.
- Search, comments, captions, other reads: `youtube-search-comments.md`.
- Storage rules and errors: `youtube-terms-errors.md`.
- Benchmarking recipes: `youtube-recipes.md`.
- PageSpeed request and answer: `pagespeed-api.md`.
- Core Web Vitals, scoring, lab versus field: `pagespeed-metrics.md`.
- Audit recipes for UAE sites: `pagespeed-recipes.md`.
- What the product's adapter calls and lacks: `adapter-today.md`.

## Checks

Results of the final run are recorded in the worker's report to the
lead: `node tools/validate-pack.mjs skills/google-data`,
`node tools/check-org.mjs` and `node tools/check-lines.mjs`.

## What remains

- Items marked `[unverified]` in the pack were not confirmed on a
  page opened that day; they are listed by file in the report.
- Numeric rate limits for Places (per minute) and PageSpeed were not
  on the pages read; they sit in the Cloud console quota pages.
- The meaning of the asterisk on some Place type names, the end
  date of First Input Delay, and the Shorts maximum length were not
  on pages read.
- No call to any of the three services was made.
- Role packs that hold this pack link to it from their own files;
  that wiring is outside this unit.
