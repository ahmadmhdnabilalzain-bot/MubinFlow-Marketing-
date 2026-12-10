# Verification note: google-data

A public record of what was built and checked. Facts about the three
Google services were read on their own pages on 2026-12-10.

## What was built

`skills/google-data/`: a shared knowledge pack on the Places API
(New), the YouTube Data API v3 and PageSpeed Insights, with 19 topic
files, `sources.md` (30 sources, all primary) and a router in
`SKILL.md`. `evals/google-data/`: 51 factual questions. The entry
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

## Live measurement

On 2026-12-10 a small set of read-only calls was made through the
project's relay (no key written anywhere): Places text search paging
and error bodies, a Place Details ID check, YouTube channel, video,
search and comment calls, and PageSpeed runs. Results are marked
`[measured]` in the files. No Enterprise field and no photo was
requested from Places.

## What remains

- Places per-minute quotas and PageSpeed quotas are shown only in the
  Cloud console; no public page gives them.
- The asterisk legend on some Place type names was not settled.
- Whether using Places or YouTube data to train a model is allowed is
  not addressed on the pages read; named as a question for counsel.
- The year of the INP announcement did not show in the excerpt read.
- No call to any service was made except the measurements above.
- Role packs that hold this pack link to it from their own files;
  that wiring is outside this unit.
