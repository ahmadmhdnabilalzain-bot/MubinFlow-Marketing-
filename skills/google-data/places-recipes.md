# Places recipes for UAE work

Verified: 2026-12-10

## Use this when

Mapping competitors, sizing a local category, auditing a client's
own listing, or scoping a city sweep. Costs refer to
places-cost-and-quota.md; terms to places-terms.md.

## 1. Competitor map for one district

1. Fix the question: "who competes for walk-in or search demand
   within X minutes of the client". Done when the district and
   category are written down.
2. Query: "<category> in <district>, <emirate>", `regionCode` `ae`,
   `includedType` set and strict when the type is clean,
   `locationRestriction` as a rectangle of the district, no
   `rankPreference` for a category query [S1].
3. Mask: `places.id,places.displayName,places.rating,
   places.userRatingCount,places.websiteUri,places.businessStatus`
   (Enterprise). One page first; take a second only if the first
   returned a full 20.
4. Remove non-operational places and chains outside the district.
   Done when each row has an ID and a status.
5. Report ratings with their counts. A 4.8 from 12 reviews is not
   better than 4.5 from 900. Sort by count first, then rating.
   [judgment]
6. Store only IDs and the date; show figures as "Google, read
   <date>" with attribution (places-terms.md).

## 2. Grid sweep for a whole city

Use when one query is saturated (a full 20 on every page, three
pages deep).

1. Cover the area with rectangles; start at roughly 1 km on a
   side in dense districts and 3 km elsewhere [judgment].
2. Run the same query per rectangle with `locationRestriction`
   (category queries only) [S1].
3. De-duplicate by place ID.
4. If a rectangle is still full, halve it. Done when no rectangle
   returns a full last page.
5. Cost it first: rectangles x pages x price. A 40-rectangle
   sweep at 2 pages is 80 Enterprise requests, USD 2.80 gross.

A sweep gives a sample large enough to reason about density; it is
still not a census, and results can vary day to day [S1].

## 3. Audit a client's own listing

1. Find it: Text Search "<name>, <city>", `pageSize` 1, mask
   `places.id,places.displayName,places.formattedAddress`. Done
   when the address matches what the client confirms.
2. Pull the record: Details with `id,displayName,businessStatus,
   rating,userRatingCount,websiteUri,regularOpeningHours,
   primaryType,types,googleMapsUri` (Enterprise).
3. Check: status operational; hours match the client's; website
   is the live one; primary type is the true category (a clinic
   typed as `establishment` loses category searches).
4. Report gaps as actions for the client. Editing the listing is
   done by the owner in their business profile, not through this
   API; the API here is read-only.

## 4. Arabic and bilingual queries

- Send `languageCode` `ar` to get Arabic names where Google holds
  them; if not, the closest language is used [S1]. Run English and
  Arabic queries separately when the category is Arabic-led
  (bakeries, barbers, tailoring) and compare IDs.
- Measured on 2026-12-10: an Arabic query ("bakery in Jumeirah",
  in Arabic) with `languageCode` `ar` and `regionCode` `ae`
  returned names with `displayName.languageCode` `en`, so Arabic
  names exist only where the business has one [measured]. Do not
  assume `ar` yields Arabic text; read the returned language.
- The same business can show different names by language; match on
  ID, never on name.
- A query in Arabic script with an English district may mis-rank;
  test both before a sweep. [judgment]

## 5. Refresh a stored list

1. For each stored ID run Details with `id` only. Free; also
   proves the ID is alive [S9].
2. `NOT_FOUND`: obsolete; re-run the original query and match by
   name and address; the new search is billed [S9].
3. Where fresh figures are needed, run Details with the Enterprise
   fields for the shortlist only.

## 6. Reading the numbers

- Review count is the best proxy for how established a place is on
  Google, not for sales. [judgment]
- Rating is Google users only; tourists review hotels and
  attractions far more than neighbourhood services, so compare
  within a category, never across.
- Price level is a coarse bucket [S1]; do not turn it into AED.
- `businessStatus` `OPERATIONAL` is not proof of trading.
- A new place has few reviews: do not call it weak.

## Failure modes

- Treating the top five as "the competitors" when the client's
  real rival is a hotel kiosk or home business with no listing.
- Counting two IDs for one business as two competitors.
- Reporting rank positions that change on the next call.
- Pricing a sweep to a client (our price is the catalogue's), or
  failing to record that it used the free cap.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
