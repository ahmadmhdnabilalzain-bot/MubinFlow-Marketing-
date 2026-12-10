# Places terms: storing, showing and attributing

Verified: 2026-12-10

## Use this when

Before keeping, exporting or showing any Places data, and before a
client asks for "the full list in a sheet". The rules come from the
Places policies page, which cites the Google Maps Platform Terms
and Service Specific Terms [S7]. This file reports what the page
says; it makes no claim that a use is permitted.

## What may be stored

- The place ID: exempt from the caching limits, may be stored
  indefinitely [S7][S9].
- Latitude and longitude: may be cached for up to 30 consecutive
  calendar days, then deleted [S7].
- Everything else (names, addresses, ratings, counts, hours,
  websites, phone numbers, reviews, photos, types): not storable.
  The page says do not pre-fetch, cache or store content beyond
  the exceptions, and do not copy and save business names,
  addresses or user reviews [S7].
- Do not export, extract or scrape Google Maps Content for use
  outside the Services; do not bulk download places information
  [S7].
- Do not build content from it: the page names tracing features,
  building models, and using Places latitude and longitude as
  input to point-in-polygon analysis [S7]. So "which of these
  places fall inside this free-zone boundary" by code is outside
  what the page allows.

To reduce cost without caching, request only the fields the screen
needs, and store the ID to fetch fresh details later [S7].

## The product's rule

The adapter keeps only `{id, readOn}` of a place and attaches a
note that the content is for this run only and must be shown with
Google's attribution (adapter-today.md). Follow it:

- Store place IDs and the date read. Nothing else.
- A client report may show figures for the run with an "as of"
  date and attribution. Whether a dated snapshot kept in a report
  counts as storing is a question for counsel [judgment]; until a
  person answers, keep reports as the run's output, not as a
  database, and do not rebuild a competitor table from old
  reports.
- Never hand over a spreadsheet of Places names, addresses and
  ratings as a deliverable. Hand over the analysis and the IDs.

## Attribution when not on a Google map

- Use the Google Maps logo where possible, the text "Google Maps"
  where space is short [S7].
- Logo height 16 to 19 dp; clear space 10 dp left, right and top,
  5 dp below; do not change the logo; outlined version on busy
  backgrounds; accessibility label "Google Maps" [S7].
- Text form: Roboto or a plain sans, weight 400, normal style,
  12 to 16 sp, white, #1F1F1F or #5E5E5E with 4.5:1 contrast; do
  not recase, wrap, translate or localise the words; mark them
  `translate="no"` [S7].
- Keep it near the top or bottom of the content, in the same
  container, visually set apart from other content [S7].
- Places content must not be shown on a non-Google map [S7 says
  results on a map must be on a Google Map]. The adapter's notes
  cite section 15 of the terms for the same rule.

## Photos and reviews

- Credit the author with avatar, name and profile link when
  space allows; for reviews the minimum is the avatar; photo
  attribution may be dropped in thumbnails if a larger view
  carries it [S7].
- Give a path to the source on Google Maps using `googleMapsUri`
  [S7].
- Recommended: relative publish date, a report link
  (`flagContentUri`), a note when a review was translated, a note
  that Google does not verify reviews [S7].
- State how reviews are ordered and filtered; default order is
  by relevance [S7].
- Reviews of places in France must show `visitDate` [S7].

## AI-powered summaries

Place, area and review summaries must show the localised
disclosure text from `disclosureText` unchanged, directly below
the summary, plus the required attributions and reporting links;
the full text must be readable [S7]. Do not paraphrase a
generated summary into a client deck as the agent's own finding.

## Training, ownership and commercial use

The policies page read says nothing about using Places content to
train or fine-tune a model, and its derived-content and storage
rules point against it [S7]. Treat training use as not allowed;
confirm in the Service Specific Terms with counsel; the pages read
are silent, so name this as a question for counsel.
The content stays Google's: the product receives a right to show it
inside the service it builds, not ownership. Selling Places-derived
lists to third parties is the "redistribute" case the page lists
[S7].

## EEA

Customers with an EEA billing address fall under different terms
[S7]. Ask where the Google billing address sits before scoping.

## Failure modes

- A "temporary" spreadsheet that becomes the client's list.
- A map built from stored coordinates older than 30 days.
- Dropping the Google attribution to make a slide cleaner.
- Paraphrasing reviews: still a copy of user reviews for storage.

Guidance for marketers, not legal advice; confirm with the
regulator or counsel before acting.
