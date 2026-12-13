# Places Nearby Search (New)

Verified: 2026-12-10

## Use this when

You have a point and a radius and want places of given types
around it: competitors near a store, services near a mall. For a
named business or a district described in words, use Text Search
(places-text-search.md).

## Request

`POST https://places.googleapis.com/v1/places:searchNearby` [S2].

- `locationRestriction` (required): a circle with `center` and
  `radius` in metres, 0.0 to 50,000.0. The default radius is 0.0,
  so set it above zero [S2].
- `includedTypes`, `excludedTypes`, `includedPrimaryTypes`,
  `excludedPrimaryTypes`: Table A types, up to 50 per list. A
  place has many types but one primary type [S2][S11].
- A general type such as `restaurant` also returns places whose
  primary type is more specific (`chinese_restaurant`) [S2].
- Several restrictions combine with AND: a place must meet them
  all. A type in both an include and an exclude list is
  `INVALID_REQUEST`; the same clash in the primary lists is
  `INVALID_ARGUMENT` [S2].
- `maxResultCount`: 1 to 20, default 20 [S2].
- `rankPreference`: `POPULARITY` (default) or `DISTANCE` [S2].
- `languageCode` (default `en`) and `regionCode`: as in text
  search [S2].
- `includeFutureOpeningBusinesses`: as in text search [S2].

The parameters on the page include no page token, so one call
returns at most 20 places [S2]. To see more, shrink the circle and
move it (grid sweep, places-recipes.md).

## Billing

Nearby Search has no IDs-only SKU: even a mask of `places.id` is
billed as Nearby Search Pro (USD 32 per 1,000 at the first tier,
5,000 free a month) [S4][S6]. Rating, count, price level, website,
hours and phone move it to Enterprise (USD 35); atmosphere fields
to Enterprise + Atmosphere (USD 40) [S6]. Text Search with a
`places.id` mask is free; if you only need IDs and can phrase the
need in words, prefer it [S6].

## Decision rules

- Radius: pick it from how a customer travels, not from the
  maximum. Dense Dubai districts return 20 places inside a few
  hundred metres, so the cap hides places beyond the 20th.
  [judgment]
- If the result count equals `maxResultCount` (20), the circle is
  saturated; split it before concluding anything.
- Popularity ranking favours busy places, not good ones; rank by
  distance when the question is "who is nearest".

## Failure modes

- Radius left at 0: no results or an error. Always set it.
- Circle centred on a mall: results are tenants of that mall
  plus neighbours; check addresses before calling them
  competitors.
- Comparing counts between two circles of different radius.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
