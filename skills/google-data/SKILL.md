---
name: google-data
description: >-
  Shared knowledge pack on the three read-only Google data services the
  marketing product calls: Places API (New) for local business data,
  YouTube Data API v3 for channel and video figures, and PageSpeed
  Insights for lab and real-visitor web speed. Covers every endpoint the
  product may use, parameters and limits, field masks and billing SKUs,
  prices and free caps, quotas, error recovery, storage and attribution
  terms, how to read the answers, UAE recipes, and what the product's
  Google adapter does and does not call. Load before planning, running
  or interpreting any Google data pull, or estimating its cost.
---

# Google data

## What this pack is for

Used by the marketing analyst, the SEO specialist, the trend analyst
and client onboarding. Three services, one rule: every call has a
price, a quota and terms, so decide the question first, then the
cheapest call that answers it.

- **Places API (New)**: who is on the map in a city and category,
  how they rate, and what a listing says. Billed per request by the
  most expensive field asked for. Most content may not be stored.
- **YouTube Data API v3**: public figures for a channel and its
  films. Billed in quota units a day, not money.
- **PageSpeed Insights**: a laboratory run of a page and, where
  Google holds it, real-visitor figures. Free, rate limited.

Each file starts with the date its numbers were read. A number with
no tag is reasoning; a tagged one was read on a page named in
`sources.md`. Where a page is silent the file says so and names what
to measure. Re-read the page before a figure that decides money.

## Start here: the words a client uses, and the file to open

- "Clicks from AI Overviews or AI Mode", "since when can we see AI
  traffic", "branded against non-branded, from which date":
  [search-console-api.md](search-console-api.md), the bullet "Start
  dates of every AI-feature report and filter" (18 May 2026 for the
  `generativeAi` scope; 31 August 2026 for the interface report).

## Operating principles

1. Name the question before the call; each file lists which call
   answers which question and which does not.
2. Ask for the fewest fields. On Places the highest field sets the
   price of the whole request (places-fields-and-skus.md).
3. Price before running: estimate calls, SKU and free cap, and log the
   figure; the client is never shown a cost (4bn, 5ca)
   (places-cost-and-quota.md).
4. Store only what the terms let you store: for Places, the place
   ID; for YouTube, nothing older than the refresh rule
   (places-terms.md, youtube-terms-errors.md).
5. One call per page; never loop on an error. Read the error table
   first (places-errors.md, youtube-terms-errors.md).
6. A figure the service did not give is "not read", never zero, and
   never guessed from another source (adapter-today.md).
7. Lab figures are one noisy run; field figures are the visitors.
   Report both, name the gap, and run more than once before a
   verdict (pagespeed-metrics.md, pagespeed-recipes.md).
8. Say what the pull cannot show: Places ratings are Google users
   only; YouTube rounds subscribers; PageSpeed field data may be
   absent for a small site.

## Definition of done

A pull is done when its output names the service, endpoint and
field set or parts, the date read, the count of calls made and the
cost or quota used, what was not returned and why, and the
attribution a viewer must see. A recommendation built on it names
the sample size and the figures' limits.

## Acting alone

- Alone: plan calls, estimate cost and quota, run free or
  within-free-cap calls the client's release already covers, read
  and interpret answers, write findings and hand-offs.
- Passed to the managing director: any call that will spend money or more
  than a tenth of a day's YouTube quota.
- Prepared for the client to release (release level, LEDGER 4a): any figure
  shown to a client with Google attribution; anything that stores Places
  data beyond the place ID.
- Never: put a key in an address, a log or a file; run a loop
  after an error; store Places names, addresses, ratings or
  reviews as a database; claim a use is within Google's terms.

## Router

- [Places API map](places-map.md): read first for Places, to pick the
  endpoint and see what each one is for.
- [Text Search](places-text-search.md): read when searching by words
  for a category in a city or a named business.
- [Nearby Search](places-nearby-search.md): read when searching a
  circle around a point by type.
- [Details, photos, autocomplete](places-details-photos.md): read
  when one place is known, for its record, pictures or a typed lookup.
- [Fields and SKUs](places-fields-and-skus.md): read before writing
  any field mask; it sets the price.
- [Cost and quota](places-cost-and-quota.md): read before a run that
  costs money, and when a quota error appears.
- [Places errors](places-errors.md): read when a Places call fails or
  returns less than expected.
- [Places terms](places-terms.md): read before storing, showing or
  exporting any Places data.
- [Place types](places-types.md): read when choosing a category
  filter or reading what a place is.
- [Places recipes](places-recipes.md): read when mapping competitors,
  sweeping a city or auditing a client's listing.
- [YouTube quota](youtube-quota.md): read first for YouTube, to cost a
  plan in units a day.
- [Channels and videos](youtube-channels-videos.md): read for a
  channel's figures and its recent films.
- [Search and comments](youtube-search-comments.md): read when
  searching videos, reading comments or captions.
- [YouTube terms and errors](youtube-terms-errors.md): read when a call
  fails, before storing figures, or when quota is short.
- [YouTube recipes](youtube-recipes.md): read when benchmarking a
  channel or a field of channels.
- [PageSpeed API](pagespeed-api.md): read to call it and read the
  answer's fields.
- [PageSpeed metrics](pagespeed-metrics.md): read for thresholds,
  scoring and the lab versus field gap.
- [PageSpeed recipes](pagespeed-recipes.md): read when auditing a
  client's site or comparing competitors.
- [The product's adapter today](adapter-today.md): read to know what the
  Google adapter calls, refuses and does not yet support.
- [Search Console API](search-console-api.md): read when organic query, page,
  device, branded split, AI feature or Lens figures are asked for.
- [Business Profile Performance API](business-profile-performance-api.md):
  read when calls, directions, website clicks or listing impressions
  are asked for, or old "insights" fields must be mapped.
- [Sources](sources.md): read when a claim needs checking.
