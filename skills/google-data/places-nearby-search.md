# Places Nearby Search (New)

Verified: 2026-12-10; request fields re-read 2026-12-14 [S14306]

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

## Read again on 2026-12-14

Google's Nearby Search (New) page, read today [S14306], still gives:
radius 0.0 to 50,000.0 metres with a default of 0.0 that must be
raised; up to 50 types in each restriction list; `maxResultCount` 1
to 20 with 20 the default; `rankPreference` `POPULARITY` (default) or
`DISTANCE`; no page token in the parameter list. The page has no
`pageSize` or `pageToken` for this method, unlike Text Search, which
today takes `pageSize` 1 to 20 and a `nextPageToken` [S14307].
Nearby Search Pro is still USD 32 per 1,000 with 5,000 free events,
Enterprise 35 with 1,000 free, Enterprise + Atmosphere 40 [S14308].

## Method: a grid sweep that does not miss or double count

Use when one circle returns 20 and the brief wants every place
[judgment, tested only by reading, not run: no key here].
1. Pick the smallest radius at which a customer would still choose
   the place (a car park, a walk): 300 m for a mall district,
   1,000 m for a residential area.
2. Lay centres on a grid with spacing of about 1.4 times the
   radius, so circles overlap and leave no gap.
3. Run each circle with `rankPreference: DISTANCE`; if a circle
   returns 20, split it into four with half the radius and re-run.
4. De-duplicate on `place.id`; keep the first record.
5. Stop when no circle returns 20. Record circles, radii, date.
Cost: circles times USD 0.032 for the cheapest mask; a 40-circle
sweep is USD 1.28 gross, inside the free 5,000 a month.

## Choosing

- "Who is near this address": Nearby, `DISTANCE`, small radius.
- "Best-known places of a type in an area": Nearby, `POPULARITY`.
- "All dentists in a district named in words": Text Search with
  `pageSize` and pages, which also pages; its `places.id` mask is
  free [S14307].
- "Compare two areas": same radius, same type list, same day.
- Need more than 20 and no grid budget: Text Search paging, or say
  the list is partial.

## Traps

- A type list with a wrong Table A name returns an
  `INVALID_ARGUMENT` error; copy names from the Table A page.
- Reading `POPULARITY` order as quality.
- Counting a place twice because it has two primary types in your
  list; de-duplicate on `id`.
- Sweeping and storing results for reuse: check what the terms allow
  before keeping place data (places-terms.md).

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
