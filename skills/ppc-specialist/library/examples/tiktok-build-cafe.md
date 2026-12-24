# TikTok build example: Noor Beach Cafe, weekend brunch

Verified: 2026-12-13

Fictional cafe on Dubai's Jumeirah beach road. Goal: weekend table
requests on the site's booking page. Budget AED 3,000 a month. Break-even
cost per booking request AED 25; target AED 10.

Destination: booking link on the website

Figures are invented for teaching, not benchmarks. Method:
[build playbook](../../playbooks/tiktok-campaign-build.md).

The client chose Arabic and English for this order (5bf).

## Every setting chosen

- Objective: Sales, website destination, Smart+ off (placement control
  for a beach-facing brand) [S4205][S4271].
- Structure: 1 campaign, budget No Limit, 1 ad group at AED 100 a day
  [S4204]. 100 x 7 / 10 = 70 results a week on
  the AED 10 cost goal; 100 >= 10 x 10 [S4202].
- Event: booking request; pixel plus Events API, one event_id [S4208].
- Bid: Maximum Results for 7 days, then Target Cost per Result at the
  3-day CPA [S4203].
- Audience: broad, UAE, no interests, past bookers excluded [S4218].
- Age, language: 18+, language open; Arabic and English ads [S4216].
- Placements: TikTok only [S4271].
- Creative: 4 at 1080 x 1920, each from its script: plate (locals:
  want brunch), view (tourists: pick the beach), group (friends: book),
  offer (waverers: come this weekend);
  Arabic safe zone checked [S4212].

## The build as JSON (the checker passes it)

```json
{ "platform": "tiktok", "client": { "sector": "cafe" },
  "destination": "website", "objective": "Sales",
  "budget": { "adGroupDaily": 100, "targetCpa": 10,
    "bid": "max_results" },
  "tracking": { "pixel": true, "eventsApi": true, "eventId": true },
  "audience": { "share": 0.9 },
  "creative": { "ratio": "9:16", "width": 1080, "height": 1920,
    "languages": ["ar", "en"], "rtlSafeZone": true } }
```

## The non-expert's version

Interests "brunch" and "coffee", 5 km pin, one 16:9 photo, Pangle on,
AED 40 a day, Target Cost per Result at AED 5 "to save money".

- AED 40 is under the AED 74 floor and under 10 times the CPA.
- A cost cap far under the market stops spend within a day [S4202].
- A horizontal photo sits outside the vertical safe zone [S4212].

Cost to the client: AED 3,000 buys a dribble of impressions and no
learning. The expert build aims at about 70 booking requests a week.

## Traps in this case

- **Pangle and partners on.** For a beach-facing brand, placement
  control keeps ads in TikTok only [S4271].
- **A target of AED 5 "to save money".** Far under what a booking
  costs; delivery stalls.
- **Interests and a 5 km pin.** Narrows a small pool; broad UAE with
  past bookers excluded learns faster.
- **One 16:9 photo.** Vertical 1080 x 1920 video only; check the
  Arabic safe zone.
- **Two event sources without one ID.** Pixel and Events API need one
  event_id or bookings count twice [S4208].

## Choosing

- **Maximum Results then target.** Seven days of volume first, then a
  target at the three-day cost.
- **Smart+ or manual.** Manual here for placement control; Smart+
  when speed matters more than control.
- **Budget level.** Ad group, not campaign, so the cap is visible.
