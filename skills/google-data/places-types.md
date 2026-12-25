# Place types: Table A, Table B and how to filter

Verified: 2026-12-10

## Use this when

Choosing `includedType` (Text Search), `includedTypes` or
`includedPrimaryTypes` (Nearby Search, Autocomplete), or reading what
a returned place is.

## The tables

- Table A: filterable types, in groups: Automotive, Business,
  Culture, Education, Entertainment and Recreation, Facilities,
  Finance, Food and Drink, Geographical Areas, Government, Health
  and Wellness, Housing, Lodging, Natural Features, Places of
  Worship, Services, Shopping, Sports, Transportation [S11].
- Table B: extra values that can appear in responses and in
  Autocomplete `includedPrimaryTypes` only (`establishment`,
  `point_of_interest`, `food`, `finance`, `health`, `premise`,
  `neighborhood`, `route`, `street_address`, and the
  `administrative_area_level_3` to `7` family) [S11].
- Table C: collections `(cities)` and `(regions)`, Autocomplete
  only, never combined with any other type [S11].
- Table A values in a response appear only if the mask holds
  `places.types` or `places.primaryType` [S11].
- The page marks some Table A types with an asterisk and, as read on
  2026-12-24, shows no legend for it. Our judgement: when filtering on a
  starred type, test it on one free IDs-only query and check that results
  are not empty [judgment].

## Single primary type versus many types

A place has one `primaryType` (it can be missing if the primary
type is not a supported one) and several `types`; a primary type,
when present, is always in `types` [S11]. A restaurant may carry
`seafood_restaurant`, `restaurant`, `food`, `point_of_interest`,
`establishment` [S11].

- Use primary types to get "places that are mainly X"; use plain
  types to get "places that also offer X".
- A general type also returns more specific primary types under
  it (`restaurant` returns `chinese_restaurant`) [S2].

## Types likely to matter for UAE clients

Names read from Table A [S11]; confirm the exact string on the page
before use.

- Food and drink: `restaurant`, `cafe`, `coffee_shop`, `bakery`,
  `dessert_shop`, `bar`, `fast_food_restaurant`,
  `indian_restaurant`, `lebanese_restaurant`,
  `middle_eastern_restaurant`, `pakistani_restaurant`.
- Health: `dentist`, `dental_clinic`, `doctor`, `medical_clinic`,
  `hospital`, `pharmacy`, `skin_care_clinic`, `physiotherapist`,
  `spa`, `wellness_center`.
- Beauty and services: `beauty_salon`, `hair_salon`, `barber_shop`,
  `nail_salon`, `real_estate_agency`, `lawyer`, `tailor`,
  `laundry`, `moving_company`, `tour_agency`.
- Sport: `gym`, `fitness_center`, `yoga_studio`, `sports_club`,
  `swimming_pool`.
- Shopping: `shopping_mall`, `supermarket`, `jewelry_store`,
  `clothing_store`, `electronics_store`, `furniture_store`,
  `car_dealer`, `car_repair`.
- Education: `school`, `university`, `preschool`.
- Lodging: `hotel`, `resort_hotel`, `guest_house`.

Check each against the live table; the list grows between visits.

## Decision rules

- A client category rarely maps to one type. Run the query with
  the closest type, then read `types` of the top results and
  widen or narrow. [judgment]
- Free-zone companies, consultancies and trading offices often
  carry only `establishment` or `corporate_office`; a type filter
  will lose them. Use words in the query instead. [judgment]
- Do not use `point_of_interest` or `establishment` as a filter:
  they match almost everything.

## Failure modes

- A type string with a typo returns an error or nothing; copy it.
- Filtering on a Table B value in Text Search: the page names
  Table A as the source for `includedType` [S11]; expect an error.
- Assuming a mosque, church or temple type is a business; it is
  under Places of Worship [S11].

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
