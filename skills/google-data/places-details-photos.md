# Place Details, Photos and Autocomplete (New)

Verified: 2026-12-10; Details and Photos pages re-read 2026-12-14
[S14338][S14339]

## Use this when

You hold a place ID and want its record, a refresh, a photo, or you
are building a typed lookup. Read places-fields-and-skus.md first
for the price of each field.

## Place Details

`GET https://places.googleapis.com/v1/places/PLACE_ID` with a field
mask in `X-Goog-FieldMask` (or `fields=`) [S3][S10].

- Response top-level fields are the Place fields themselves; the
  mask path is `rating`, not `places.rating` (that prefix is for
  search) [S10].
- Optional: `languageCode`, `regionCode`, `sessionToken` (to close
  an Autocomplete session) [S3].
- `name` is `places/PLACE_ID`; `id` is the bare ID. The text name
  of the business is `displayName` (Pro) [S3].
- `reviews[]` returns at most 5, ordered by relevance; `photos[]`
  at most 10 [S15].
- `movedPlace` and `movedPlaceId`, when a closed place moved,
  hold the new place; they are free (IDs only) on Details and
  Text Search [S4][S15].
- Errors for IDs: `INVALID_REQUEST` means a truncated or altered
  ID; `NOT_FOUND` means obsolete (closed, moved, remapped) [S9].
- A stored ID older than 12 months should be refreshed: a Details
  call with only the ID field costs nothing [S9].

## Place Photos

`GET https://places.googleapis.com/v1/places/ID/photos/REF/media`
with `maxHeightPx` and/or `maxWidthPx`, each 1 to 4800; the
smaller edge decides, aspect ratio kept, and an image smaller than
asked is returned at its size [S8]. `skipHttpRedirect=true` returns
JSON with a `photoUri` instead of an image [S8].

- A photo name can expire; fetch a new one from Details or a
  search (`400 invalid request`) [S8].
- Loading many at once can return 429; load on demand [S8].
- If `authorAttributions` is not empty it must be shown beside
  the image [S8][S7]. Photos on a client deck need attribution and
  may not be stored (places-terms.md).
- Billing: `photos` in a Details mask costs the Place Details
  Essentials IDs Only rate, in a Text Search or Nearby mask it is
  Pro [S4]. Fetching the image itself is billed under the
  Photos SKU (USD 7 per 1,000, Enterprise tier, 1,000 free) [S6].

## Autocomplete (New)

`POST https://places.googleapis.com/v1/places:autocomplete` [S16].
Required `input`; optional `languageCode` (BCP-47), `regionCode`,
`includedRegionCodes` (up to 15), `includedPrimaryTypes` (up to 5
types, or one of `(cities)` or `(regions)`), `locationBias` or
`locationRestriction`, `origin`, `inputOffset`,
`includeQueryPredictions`, `sessionToken` [S16].

- Billing: a session is requests plus one Details (or Address
  Validation) call sharing a token. An abandoned session is billed
  per request; a token reused after selection makes the session
  invalid and is billed per request [S5].
- Google advises sessions when users make more than 12 requests
  per selection or monthly volume is 100,001 to 500,000 [S5]. For
  address-only needs and four or fewer requests per selection it
  advises per-request Autocomplete plus Geocoding [S16].
- In research, Autocomplete is the wrong tool: it returns
  predictions, not a market. Use it only to confirm which listing a
  client means during onboarding.

## Failure modes

- Wrong ID format: copied with spaces or truncated. Re-read it.
- Asking for `reviews` to measure sentiment: five reviews, sorted
  by relevance, are not a sample. Do not infer sentiment.
- Storing `photoUri` or photos: see places-terms.md.

## Read again on 2026-12-14

- Details: asking for `reviews` or `reviewSummary` (an AI-written
  summary) triggers the Enterprise + Atmosphere SKU, USD 25 per
  1,000; the response holds up to five reviews [S14338]. Do not add
  `reviews` to a mask for a count; `userRatingCount` and `rating`
  are in the cheaper Enterprise group (places-fields-and-skus.md).
- Photos: each call returns up to 10 photo references per place; a
  photo name must not be cached and may expire, so always take it
  from a fresh Details, Text Search or Nearby response; the page
  points to section 3.2.3(b) of the Maps Terms for no caching
  [S14339][S14335]. If the element carries `authorAttributions`
  they must be shown; many photos need none or carry it in the
  image [S14339].
- `maxHeightPx` and `maxWidthPx` accept 1 to 4800; an image larger
  than the limits is scaled to the smaller one with aspect ratio
  kept; a smaller image comes back as it is [S14339].

## Choosing

- Confirm which listing a client means: Text Search with `pageSize`
  1 and an IDs mask, then Details with `displayName,formattedAddress`.
- Refresh stored IDs yearly: Details with `id` only (free); a
  `NOT_FOUND` means retire the ID [S9].
- Need rating and count for 30 places: Details Enterprise per place
  at USD 0.020, or one Text Search page; price both (places-cost-and-
  quota.md).
- Want a photo in a client slide: do not; link the place on Google
  Maps through `googleMapsUri`.
- Want sentiment: not from five reviews; ask for a review export from
  the client's own profile, with consent.

## More traps

- A mask with `reviews` added "just in case": the whole call is
  priced at the Atmosphere tier.
- Saving photo names for later: they expire and may not be cached.
- Autocomplete tokens reused after a selection: billed per request
  [S5].

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
