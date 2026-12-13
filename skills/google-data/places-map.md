# Places API (New): the map of endpoints

Verified: 2026-12-10

## Use this when

You need local business facts for a UAE city: who exists in a
category, how Google users rate them, what a listing says. Start
here to pick the endpoint. The product calls Text Search today
(adapter-today.md); the others are for later work.

## The five calls

All on `https://places.googleapis.com/v1/`. The key travels in the
`X-Goog-Api-Key` header; the field list in `X-Goog-FieldMask`. A
call with no field mask fails; there is no default list [S10].

- **Text Search**: `POST places:searchText`. A words query such as
  "dentist in Dubai Marina". Pages of up to 20, a `nextPageToken`
  for more [S1][S14]. Read places-text-search.md.
- **Nearby Search**: `POST places:searchNearby`. A circle of 0 to
  50,000 m (set it above 0) and type filters; at most 20
  results; its parameters list no page token, query text or rating
  filter [S2].
  Read places-nearby-search.md.
- **Place Details**: `GET places/PLACE_ID`. One known place, any
  field [S3]. Read places-details-photos.md.
- **Autocomplete**: `POST places:autocomplete`. Typed input to
  predictions, billed by session [S16]. For forms, not research.
- **Place Photos**: `GET NAME/media`. An image from a photo name
  [S8]. Not needed for analysis; see places-terms.md first.

## Which call answers which question

- "Who are the dentists in Al Barsha?" Text Search, with a
  location restriction and the Enterprise fields you need.
- "What is within 1 km of this mall?" Nearby Search, a 1,000 m
  circle, `includedTypes`, ranked by distance.
- "Is this client's listing still open, and what rating has it?"
  Place Details on the stored place ID, mask limited to
  `id,businessStatus,rating,userRatingCount`.
- "Is my stored place ID still valid?" Place Details with the mask
  `id` only: no charge (places-fields-and-skus.md) [S9].
- "Which place did the user mean?" Autocomplete, with a session
  token, then one Place Details.
- "How many competitors in the whole city?" Neither. Every search
  returns a ranked sample, not a census (places-text-search.md).

## What the data is

- A place is a Google listing, not a legal entity. The same
  business can have two IDs, and IDs can change [S9].
- `rating` is the mean of Google users' reviews, 1.0 to 5.0;
  `userRatingCount` counts reviews with or without text [S15].
- `businessStatus` is `OPERATIONAL`, `CLOSED_TEMPORARILY` or
  `CLOSED_PERMANENTLY`; operational does not mean open now [S15].
- Reviews: at most 5 per place; photos: at most 10 per place
  [S15]. Never treat them as the full set.
- Results for the same request are not guaranteed to be consistent
  between calls [S1]. Two runs a day apart can differ; record the
  date and never diff runs as if they were a census.

## Old and new

The legacy Places API still has its own prices (a Legacy
table on the pricing page) [S6]. The product uses the New API; do
not mix field names (`place_id` is legacy, `id` is New).

## Failure modes

- Empty field mask: error. Fix the mask; do not retry.
- Using legacy field names against the New API: unknown field
  error. Use the names in places-fields-and-skus.md.
- Reading a result list as a market size. See places-recipes.md.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
