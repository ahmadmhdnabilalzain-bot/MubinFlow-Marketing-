# Place Details, Photos and Autocomplete (New)

Verified: 2026-12-10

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

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
