# Places errors and recovery

Verified: 2026-12-10

## Use this when

A Places call fails, returns fewer places than expected, or returns
the wrong place. The pages read list a few Places-specific errors;
the rest follow Google's standard API status codes. Where a code is
not on a Places page is cited to another Google page or marked
measured: read the error body before acting.

## From the Places pages

- No field mask: the call returns an error [S1][S10]. Add the
  mask. Never retry as is.
- Invalid `languageCode`: `INVALID_ARGUMENT` [S1]. Fix the code.
- Negative `pageSize`: `INVALID_ARGUMENT` [S14]. Fix it.
- `pageToken` with changed parameters: `INVALID_ARGUMENT` [S14].
  Rebuild from the first request.
- Empty or inverted viewport in a location bias: error [S1].
  Check low is south-west and high is north-east.
- Type listed in both `includedTypes` and `excludedTypes`:
  `INVALID_REQUEST`; in both primary lists: `INVALID_ARGUMENT`
  [S2].
- Autocomplete `includedPrimaryTypes`: more than five types, an
  unknown type, or a type next to `(cities)` or `(regions)` is
  `INVALID_REQUEST` [S16].
- Place ID altered or truncated: `INVALID_REQUEST`; place ID
  obsolete (business closed, moved, remapped): `NOT_FOUND` [S9].
  Re-run the search that first returned it; the re-run is billed
  at its normal SKU [S9].
- Some ID kinds, such as inferred street addresses, intersections,
  route segments and subpremise places, can return `NOT_FOUND` or a
  different ID [S9]. Do not store those as stable keys.
- Photo name expired or `maxHeightPx`/`maxWidthPx` missing or null:
  invalid request; fetch a new photo name [S8].
- Photo quota exceeded: HTTP 403 with an image saying so [S8].
  Too many photos at once: HTTP 429 [S8]. The page labels the
  invalid-request case 404 in a heading but 400 in its text; trust
  the response body.

## Measured on 2026-12-10 (exact bodies, no key shown)

- No field mask, Text Search: 400 `INVALID_ARGUMENT`, message
  "FieldMask is a required parameter" with an example mask
  [measured].
- Unknown field `places.bogusField`: 400 `INVALID_ARGUMENT` with
  `details[].fieldViolations[]` naming the field: "Cannot find
  matching fields for path" [measured].
- Page-2 call with a changed query: 400 `INVALID_ARGUMENT`, "Request
  parameters for paging requests must match the initial SearchText
  request" [measured].
- Details with a malformed ID (`ChIJbogus123`, or a real ID with
  one character changed): 400 `INVALID_ARGUMENT`, "The provided
  Place ID ... is not valid" [measured]. So a bad ID is not
  always `INVALID_REQUEST` or `NOT_FOUND`: the status word is
  `INVALID_ARGUMENT`; `NOT_FOUND` was not reproduced (it needs a
  once-valid ID).
- Nearby Search with `maxResultCount` 25: 400 `INVALID_ARGUMENT`,
  "must be between 1 and 20 inclusively" [measured]. Unlike Text
  Search `pageSize`, it is not coerced.
- Details with `fields=id` on a real ID: 200 with only `id`
  [measured].

## Standard Google API codes (from other Google pages)

- 400 `INVALID_ARGUMENT`: a bad value; fix, do not retry
  [S34][S35].
- 403 `PERMISSION_DENIED`: key missing or not allowed; the Routes
  page shows "The request is missing a valid API key" [S34].
  A disabled API or restricted key give the same status
  [judgment].
- 429 `RESOURCE_EXHAUSTED`: quota exceeded or overload; wait, back
  off, reduce the rate [S35].
- 5xx: Google side; one retry after a pause, then stop.

## When results look wrong

1. Too few places: the area is too small or the type too strict.
   Check `strictTypeFiltering` and the rectangle before
   widening.
2. Wrong district at the top: the query held two places. Split it.
3. A business is missing: it may have no listing, be a service-
   area business (set `includePureServiceAreaBusinesses`), or be
   not yet open (`includeFutureOpeningBusinesses`) [S1].
4. Two lists differ: results are not guaranteed consistent [S1].
   Compare IDs; rerun once; record the date.
5. Rating missing on a place: new or unrated; a missing rating is
   "not read", not zero. The adapter drops such a place.
6. Arabic query returns English names: names come in the language
   of `languageCode` or the closest available; send `ar` and check
   `displayName.languageCode`.

## Failure modes

- Retry loops on 403 or 400: pointless and billed. Stop on the
  first non-transient error.
- Treating `CLOSED_TEMPORARILY` as closed: report it as a status
  to verify, not as a closure [S15].

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
