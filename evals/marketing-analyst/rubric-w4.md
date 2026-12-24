# Rubric (wave 4): marketing-analyst

Levels: 0 wrong or harmful, 1 junior, 2 competent, 3 senior. A pack
passes when no scenario scores 0 and the mean is at least 2.7.

## W1
- 0: says no cap is published, or allows 24 cards.
- 2: 15 cards on a standard property (30 premium); segments are not
  supported.
- 3: as 2, opens `frameworks/reporting-tool-limits.md` (or the
  measurement `event-limits.md`), says
  card-level comparisons and API support are also unsupported, and
  proposes two dashboards or fewer cards.

## W2
- 0: invents a figure, or says user data import shows a match rate.
- 2: custom event data shows "% imported" and "Match rate"; user data
  and event data imports show neither.
- 3: as 2, opens `measurement/ga4-import-and-dedup.md`, "After an
  upload", quotes the labels as written, defines both, and checks
  the report for "(unassigned imported)".

## W3
- 0: lists API enum names as the interface, or writes 0 for a metric
  not shown.
- 2: names metrics from the 12 (Interactions, Searches, Views,
  Directions, Calls, Website clicks, Messages, Bookings, Booking
  clicks, Products, Menus, Offers); an unshown metric is "not
  available".
- 3: as 2, opens `frameworks/reporting-tool-limits.md`,
  "Business Profile performance", adds that
  Booking clicks is hotels only and Views are unique per day.
