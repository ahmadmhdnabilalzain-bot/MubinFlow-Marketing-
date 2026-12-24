# Meta build example: Nour Salon and Spa, ladies' salon

Verified: 2026-12-13

Fictional women-only salon in Sharjah. Goal: first-visit bookings. Budget AED
4,500 a month, AED 150 a day. Target AED 20 per booking-page start; break-even
AED 35.

Destination: booking link (the salon's booking page, chosen at intake)

Figures are invented for teaching (a fictional client), not
benchmarks. Method: [build playbook](../../playbooks/meta-campaign-build.md).

## Every setting chosen

- Objective: Leads, event: booking started (deep enough, 150 x 7 / 20 = 52 a
  week on the AED 20 cost goal).
- Structure: 1 campaign, 1 ad set (one budget funds learning).
- Bid: highest volume (no cost goal yet).
- Audience: Advantage+, suggestion: past clients and engagers (hint, not wall).
- Exclusions: clients booked in 60 days, staff (acquisition).
- Location: radius 8 km from the salon, Sharjah districts (catchment 7 km).
- Gender: women as a suggestion only [S176] (the ads and photos speak to
  women; a hard limit is not needed).
- Age: 18+ (65 max is fixed) [S176] (open).
- Language: open; the brief asks for both; Arabic first ad.
- Placements: Advantage+; 9:16 and 4:5 (3 ratios). The reel shows
  women comparing salons the real work, so they book; from its script.
- Pixel: pixel and Conversions API on the booking page (event once [S12]).
- UTM: campaign name = utm_campaign (site analytics).
- Special category: none (a beauty offer is not one).

Checker: no flags. Do not touch the
settings for 7 days; refresh creative in week 3
([frequency](../../frameworks/frequency-placements.md)).

## The non-expert's version

Women 25 to 45, interests "beauty", "hair", a 3 km radius, manual
placements (feed and Stories) with one 1:1 image, goal "landing page
views", no pixel on the booking page.

- Radius cuts the 7 km catchment: half the neighbourhoods are unreached.
- Landing page views are not bookings; nothing is counted.
- No pixel, so the system never learns who books.

Cost to the client: AED 4,500 buys visits that cannot be tied to a
single booking; the salon finds out in week 4. The expert build
counts bookings from day 1 and keeps the 50-a-week target in view.

## Traps in this case

- **No pixel on the booking page.** Without the event the system never
  learns who books; the pixel and Conversions API go in first, with
  the event counted once.
- **Landing page views as the goal.** Visits are not bookings.
- **A 3 km radius on a 7 km catchment.** Half the neighbourhoods are
  missed.
- **Gender as a wall.** Women as a suggestion only; the creative
  already speaks to them.
- **Touching settings in week 1.** Seven quiet days, then refresh the
  creative in week 3.

## Choosing

- **Booking started or booking completed.** Started: at AED 20 it
  reaches 52 a week; completed would be too few to learn.
- **Highest volume or a cost goal.** Volume while there is no cost
  history; a cost goal after a stable month.
- **Women-only creative.** Suits a women-only salon; a mixed venue
  needs mixed creative.
