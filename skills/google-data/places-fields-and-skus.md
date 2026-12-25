# Places fields and SKUs: how a field mask sets the price

Verified: 2026-12-10; every field and tier compared with the data-fields
page on 2026-12-14 [S14340]

## Use this when

Before any Places call. The field mask is the price list.

## The rule

Each request is billed once, at the highest SKU any requested
field belongs to [S5]. Ask for one Enterprise field and the whole
page is Enterprise. Field names and tiers by endpoint are on the
data-fields page [S4]. Tiers: Essentials (IDs Only, then
Essentials), Pro, Enterprise, Enterprise + Atmosphere [S6].

## Fields by tier, Text Search and Nearby Search

IDs Only (Text Search, free and unlimited) [S1][S4][S6]:
`places.id`, `places.name`, `places.attributions`,
`places.consumerAlert`, `places.movedPlace`, `places.movedPlaceId`,
`nextPageToken`. On Nearby Search the same fields are billed Pro
[S4].

Pro (the first paid tier) [S1][S4]: `displayName`,
`formattedAddress`, `shortFormattedAddress`, `location`,
`types`, `primaryType`, `primaryTypeDisplayName`,
`businessStatus`, `googleMapsUri`, `googleMapsLinks`,
`photos`, `addressComponents`, `postalAddress`, `plusCode`,
`timeZone`, `utcOffsetMinutes`, `viewport`, `openingDate`,
`accessibilityOptions`, `pureServiceAreaBusiness`,
`containingPlaces`, `subDestinations`, `navigationPoints`,
`entrances`, `iconBackgroundColor`, `iconMaskBaseUri`.

Enterprise [S1][S4]: `rating`, `userRatingCount`, `websiteUri`,
`nationalPhoneNumber`, `internationalPhoneNumber`, `priceLevel`,
`priceRange`, `regularOpeningHours`, `currentOpeningHours`,
`regularSecondaryOpeningHours`, `currentSecondaryOpeningHours`,
`transitStation`.

Enterprise + Atmosphere [S1][S4]: `reviews`, `reviewSummary`,
`generativeSummary`, `neighborhoodSummary`, `editorialSummary`,
`evChargeAmenitySummary`, `delivery`, `dineIn`, `takeout`,
`curbsidePickup`, `reservable`, `outdoorSeating`, `liveMusic`,
`servesBreakfast`, `servesBrunch`, `servesLunch`, `servesDinner`,
`servesCoffee`, `servesBeer`, `servesWine`, `servesCocktails`,
`servesDessert`, `servesVegetarianFood`, `goodForChildren`,
`goodForGroups`, `goodForWatchingSports`, `allowsDogs`,
`menuForChildren`, `parkingOptions`, `paymentOptions`, `restroom`,
`evChargeOptions`, `fuelOptions`, `routingSummaries`.

## Place Details differs

On Place Details these are Essentials, cheaper than on search:
`formattedAddress`, `shortFormattedAddress`, `location`, `types`,
`viewport`, `addressComponents`, `postalAddress`, `plusCode`
[S4]. These are IDs Only there: `id`, `name`, `photos`,
`attributions`, `consumerAlert`, `movedPlace`, `movedPlaceId`
[S4]. These stay Pro: `displayName`, `businessStatus`,
`primaryType`, `googleMapsUri`, `timeZone`, `openingDate` [S4].
Cost a Details call from the Details column of the data-fields
page; never reuse the search tiers.

## What each SKU costs (global list, USD per 1,000, first tier)

- Text Search: IDs Only free unlimited; Pro 32 (5,000 free);
  Enterprise 35 (1,000 free); Enterprise + Atmosphere 40 [S6].
- Nearby Search: Pro 32; Enterprise 35; Enterprise + Atmosphere 40
  [S6].
- Place Details: IDs Only free unlimited; Essentials 5 (10,000
  free); Pro 17; Enterprise 20; Enterprise + Atmosphere 25;
  Photos 7 [S6].
- Free caps are per SKU per month, volume tiers apply across the
  billing account; see places-cost-and-quota.md.

## Mask recipes

- Candidate list only: `places.id` (free) [S6].
- Candidate list with names to show: `places.id,places.displayName,
  places.formattedAddress` (Pro).
- Competitor table: add `places.rating,places.userRatingCount,
  places.websiteUri` (Enterprise, one page of 20 for USD 0.035).
- Closed or moved check on a stored ID: Details with
  `id,businessStatus,movedPlaceId`: `businessStatus` makes it Pro.
- ID refresh: Details with `id` only: free [S9].

## Failure modes

- Asking for `*` in production: pulls in every field and can
  jump to Enterprise + Atmosphere; Google discourages it [S10].
- Adding "just the website" to a Pro mask: the price rises from
  32 to 35 per 1,000 and the free cap falls from 5,000 to 1,000.
- Asking for `reviews` to get five sentences: moves the request
  to the most expensive tier [S4].
- Reading `places.name` as the business name: it is the resource
  path `places/ID` [S1]. Business name is `displayName`.

## Compared again on 2026-12-14

Every field on Google's data-fields page [S14340] was checked against
the lists above by script: tiers for Text Search match in all cases.
Three fields were missing here and are now added:
- `addressDescriptor` and `adrFormatAddress`: Essentials on Place
  Details, Pro on Text Search and Nearby Search.
- `googleMapsTypeLabel`: Pro on all three endpoints.
The page lists 82 fields; a new field may appear at any time, so
re-run the comparison before a costly run.

## Choosing

- Candidate list: `places.id` on Text Search, free.
- Name and district for a shortlist: `places.id,places.displayName,
  places.formattedAddress` is Pro; on Details, `formattedAddress`
  alone is Essentials at USD 0.005.
- Competitor table: rating and count move the call to Enterprise;
  add nothing from the Atmosphere group unless a brief needs it.
- Amenity questions (outdoor seating, parking): Atmosphere only,
  and only for the shortlist.
- Unsure of a field: look it up before the call; name each field
  in the mask.

## Traps

- One Atmosphere field in a 60-place sweep prices all 60 at
  Atmosphere.
- Copying a Text Search mask to Nearby Search: IDs Only fields are
  Pro there.
- A field renamed or retired: the call returns an error, not a
  silent empty value.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
