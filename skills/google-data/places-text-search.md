# Places Text Search (New)

Verified: 2026-12-10; request fields re-read 2026-12-14 [S14307]

## Use this when

You search by words: a category in an area ("pizza in Business
Bay"), a named business, or an address. Not for coordinates as
text, vague queries or non-geographic questions [S1].

## Request

`POST https://places.googleapis.com/v1/places:searchText` with a
JSON body and the field mask header [S1].

- `textQuery` (required): the words. Keep one place and one
  concept per query. Google lists what it handles badly: several
  places or roads in one query, P.O. boxes and "care of" lines,
  a chain in a city where it does not trade, ambiguous terms,
  retired names, non-location questions, vanity names, and raw
  latitude and longitude [S1].
- `pageSize`: 1 to 20, default 20. Larger values are set to 20;
  a negative value is `INVALID_ARGUMENT`. `maxResultCount` is
  deprecated; if both are sent `pageSize` wins [S1][S14].
- `pageToken`: from `nextPageToken`. On later pages every other
  parameter except `pageSize` must equal the first call, or the
  call is `INVALID_ARGUMENT` [S14].
- `languageCode`: default `en`; an invalid code is
  `INVALID_ARGUMENT`. It lightly changes which places and what
  order [S1]. For Arabic names send `ar`; see places-recipes.md.
- `regionCode`: a two-letter CLDR code; no default. It formats
  the address (the country name is dropped when it matches) and
  can bias results. Use `ae` for the UAE [S1].
- `includedType`: one type from Table A as a bias; add
  `strictTypeFiltering: true` to make it a filter [S1].
- `locationBias` or `locationRestriction`, never both. Bias: a
  circle (radius 0 to 50,000 m) or a rectangle; results may fall
  outside. Restriction: a rectangle only, and only for category
  queries; outside results are dropped [S1].
- `minRating`: 0 to 5 in steps of 0.5, rounded up to the next
  half; results below it are removed [S1][S14].
- `openNow`: only places open at query time; places with no
  hours are returned only when it is false [S1].
- `priceLevels`: only for Food and Drink, Services and Shopping
  types; other types are excluded when it is set [S1].
- `rankPreference`: `RELEVANCE` (default for category queries) or
  `DISTANCE`; leave unset for a named place or an area [S1].
- `includePureServiceAreaBusinesses`: adds businesses with no shop
  front that visit or deliver (plumbers, caterers) [S1].
- `includeFutureOpeningBusinesses`: adds businesses due to open;
  ask for `businessStatus` and `openingDate` to tell them apart
  [S1].
- `evOptions`, `routingParameters`, `searchAlongRouteParameters`
  exist for charging and route work; not used in marketing [S14].

## Response

`places[]`, each a Place with only the masked fields, plus
`nextPageToken` and `searchUri` [S14]. No token means no more pages.

## How many results can you get

The pages read give 20 per page and a token for more, but do not
state a total cap [S1][S14]. Measured on 2026-12-10: the query
"dentist in Dubai" with an IDs-only mask returned 20, 20 and 20
places, 60 distinct IDs, and the third page had no
`nextPageToken` [measured]. So 60 is the practical cap per query.
It is "subject to change" in the adapter's notes; re-measure once
for a new category before relying on it.
Also measured: `pageSize` 25 returned 20 places without error
(coerced, as the reference says) [measured][S14]. A second-page
call with a different `textQuery` failed 400 `INVALID_ARGUMENT`:
"Request parameters for paging requests must match the initial
SearchText request" [measured].

## Decision rules

- Want ranked competitors for a category: Text Search, a
  location restriction around the district, `includedType` with
  strict filtering, 1 to 3 pages. [judgment]
- Want to know a business by name: query "Name, City" with
  `pageSize` 1 and only `id` plus the fields you need. Check the
  returned `displayName` before trusting the match.
- Results are sorted by Google's relevance, not by quality.
  Never present rank as "best".
- Want more than 60: split the area into smaller rectangles
  (places-recipes.md) rather than paging deeper.

## Failure modes and checks

- Query mixes two places, so the top hit is in the wrong
  district. Check `formattedAddress` for the district asked.
- Chain with no branch nearby: the search returns look-alikes.
  Check the name before accepting.
- Same query gives different lists on two days [S1]. Store the
  date and the IDs; compare IDs, not positions.
- `INVALID_ARGUMENT` on page 2: a parameter differs from page 1
  [S14]. Rebuild the body from the first call.
- Pagination multiplies cost: each page is one billed request
  (places-cost-and-quota.md).

## Worked mini-example

Query "dentist in Al Barsha, Dubai", `regionCode` `ae`,
`includedType` `dentist`, `strictTypeFiltering` true, mask
`places.id,places.displayName,places.rating,places.userRatingCount`.
Rating fields set the Enterprise SKU for each page, so three
pages cost three Enterprise requests (about USD 0.105 at the
first price tier) [S4][S6]. If the aim is only a candidate list,
drop the rating fields: `places.id,places.displayName` is Pro
(USD 32 per 1,000) and `places.id` alone is free and unlimited
[S6].

## Read again on 2026-12-14

Every parameter above matched Google's page today [S14307]. Points the
page makes that this file did not yet state:
- With neither `locationBias` nor `locationRestriction`, the API
  biases by the caller's IP address. A server in Frankfurt then
  biases "pharmacy" toward Germany. Always send one of the two, or
  put the area in the words [S14307].
- An explicit place in `textQuery` ("Market in Barcelona") overrides
  `locationBias`; the bias is ignored [S14307]. Do not count on a
  bias to move a query that already names a place.
- `locationRestriction` takes a rectangle only; `locationBias` takes a
  rectangle or a circle [S14307].
- `pageSize` replaces `maxResultCount`; 0 or unset gives 20, and above
  20 is cut to 20 [S14307].
- `priceLevels` drops places of unsupported types when set; places
  with no hours are dropped by `openNow` [S14307]. A strict filter
  may leave fewer than 20 on a page; check before paging [judgment].

## Choosing

- Known business, want its ID: `textQuery` "Name, Area", `pageSize`
  1, mask `places.id,places.displayName,places.formattedAddress`.
- Category in a district: `includedType` plus `strictTypeFiltering`,
  `locationRestriction` rectangle around the district.
- Category across the emirate: split into rectangles; one query is
  capped near 60 results [measured above].
- Arabic-speaking audience: run `languageCode` `ar` and `en` as two
  runs and join on `id`; the lists differ [S14307].
- Service-area trades (plumbers, caterers): set
  `includePureServiceAreaBusinesses`, or they are absent.
- Cheapest candidate list: `places.id` only, free; then Details for
  the shortlist.

## More traps

- IP bias: a run from a cloud job returns local-to-the-server places.
- `strictTypeFiltering` with a wrong `includedType` returns zero, not
  an error; check the Table A name.
- Rank taken as quality, or a page-one change taken as a ranking
  move: lists vary by day, so compare ID sets.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
