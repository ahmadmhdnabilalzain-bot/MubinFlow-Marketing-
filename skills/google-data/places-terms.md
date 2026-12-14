# Places terms: storing, showing and attributing

Verified: 2026-12-10; the Maps Platform Terms and Service Specific Terms
themselves read 2026-12-14 [S14335][S14336]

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

## Failure modes

- A "temporary" spreadsheet that becomes the client's list.
- A map built from stored coordinates older than 30 days.
- Dropping the Google attribution to make a slide cleaner.
- Paraphrasing reviews: still a copy of user reviews for storage.

## Read in the Terms themselves, 2026-12-14

The Maps Platform Terms, section 3.2.3, say the customer will not
[S14335]:
- export, extract or scrape content for use outside the Services, and
  gives as examples pre-fetching, indexing, storing, resharing,
  rehosting, bulk downloading places information, and copying and
  saving business names, addresses or user reviews;
- cache content except as the Service Specific Terms allow;
- use latitude and longitude from the Places API as an input for
  point-in-polygon analysis;
- use content to improve machine learning and artificial
  intelligence models, "including to train, test, validate or
  fine-tune the models". This settles the training question above:
  not allowed;
- use the Core Services in a listings or directory service, or to
  create or augment an advertising product [S14335]. Whether a
  competitor study for a client is "an advertising product" is for
  counsel; until answered, keep Places output to the client's own
  analysis and do not publish it as a directory;
- display Places content on a non-Google map.
The Service Specific Terms section 15 allows Places content without a
map, forbids it with a non-Google map, and allows latitude and
longitude to be cached for 30 consecutive calendar days; place IDs may
be cached [S14336]. Places UI Kit may be used with a non-Google map
[S14336].

## Choosing

- Client wants a competitor map: a Google map with the Places content
  on it, live from a fresh call, attribution shown; no export.
- Client wants a spreadsheet of businesses: no. Give place IDs and the
  analysis (counts by district, gap findings) as findings.
- Client wants to train a matching model on Places names: no [S14335].
- Client wants the list for outreach: not a Places use at all; ask
  counsel, and see the compliance pack on contacting businesses.
- Need coordinates for a month-long study: cache 30 days at most
  [S14336].

## More traps

- "Point in polygon" run on Places coordinates against a free-zone
  boundary: named in the terms as not allowed [S14335].
- A Places result drawn on a Mapbox or OpenStreetMap map: not allowed.
- A model-evaluation set built from Places reviews: counts as
  testing a model [S14335].

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
