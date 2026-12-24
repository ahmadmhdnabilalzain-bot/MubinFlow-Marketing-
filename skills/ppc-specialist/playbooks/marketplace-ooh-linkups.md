# Playbook: marketplace ads and outdoor link-ups beside paid search and social

Verified: 2026-12-10

## Trigger

A client sells on noon or Amazon.ae and also buys search and social, or
an outdoor, radio or screen buy runs in the same weeks and the paid
account must be read with it. The detail of each route lives in other
packs; this file decides how paid media works with them.

## Who owns what

- Marketplace ad set-up and bidding: the
  [ecommerce pack](../../ecommerce/SKILL.md)
  (Amazon Ads, noon ads, marketplace advertising and retail-media
  measurement files). Buying outdoor, radio, press and retail media in
  the UAE: the [UAE media buying pack](../../uae-media-buying/SKILL.md)
  (route map, Dubai and Abu Dhabi outdoor, measurement). Outdoor
  permits: the compliance pack.
- This agent owns the pairing: break-even across channels, search
  terms that overlap, link-up timing, the read.

## Steps

1. Put every route on one break-even sheet
   ([break-even](../frameworks/break-even.md)): marketplace referral fees and
   fulfilment come off contribution before the ad cost of sale is set.
   Done when marketplace and own-site orders share one contribution.
2. Decide the role. Marketplace ads capture buyers already shopping
   there; own-site search and social create demand and capture brand
   searches. Do not bid on the brand term in both places at once
   ([brand bidding](../frameworks/brand-bidding.md)): pick the cheaper
   path to the sale after fees [judgment].
3. Feeds: Merchant Center and the marketplace catalogue must agree on
   price and stock ([PMax and Shopping](pmax-shopping.md)); a price
   mismatch sends shoppers to the cheaper listing.
4. Link-up for outdoor and radio: a dated vanity route per execution
   (short URL, QR with its own tag, a phone number or WhatsApp keyword),
   and brand-search and direct traffic read against a matched control
   area (UAE media buying measurement file). Done when each execution has
   one trackable route.
5. Paid search follows the burst: raise brand-term budgets for the
   flight so outdoor interest is captured; cap by the plan.
6. Read at 28 days on business outcomes: new customers, delivered
   orders, marketplace orders, brand searches. Platform return from
   each route is a hint, not a sum
   ([incrementality](../frameworks/incrementality.md)).
7. Record the pairing in the change log: dates, routes, budgets,
   control areas.

## Test design for the read

Use this when the client wants to know whether the outdoor or marketplace
push worked. Every number here is a working rule [judgment] unless a source
is shown.

1. Pick the outcome that cannot come from the other route: brand search
   clicks, direct visits and new-customer orders on the own site, plus
   marketplace orders for the same SKUs.
2. Pick a control: an emirate or city with similar weekly brand search
   over the 8 weeks before the burst. Done when the two weekly series
   move together (a correlation of about 0.8 or higher) and the
   difference between them has a stated normal range.
3. Run the burst for at least 3 weeks. Claim a lift only when the gap
   exceeds twice the normal weekly range of the pre-period difference;
   otherwise write "not proven" and give the range.
4. Stop the account from harvesting the burst for free. A Performance
   Max campaign with no brand exclusion will take credit for the extra
   brand searches; set the exclusion first [S803].
5. Marketplace retail media: ask the rep in writing for
   new-to-brand and incremental sales figures, and compare the
   marketplace's sales against the same weeks of last year, not against
   the week before [judgment].
6. Close the test with one line in the change log: control, dates,
   gap, range, decision.

Done when the report shows the gap with its range beside platform
numbers, which stay a hint only.

## Decision points

- Marketplace sells the same product cheaper: do not drive paid traffic
  to the own site for that SKU; send it to the marketplace or fix price.
- Outdoor under AED 150,000 on one route without a control: do not claim
  a lift; say it is unproven [judgment] (route map in the media pack).
- Retail media offered by a marketplace rep: weigh with the rep
  template ([rep brief](../checklists/rep-meeting-brief.md)).

## Failure modes

- Counting the same order in marketplace reports and own-site reports.
- Outdoor with no tagged route, then crediting search for the lift.
- Bidding on one's own brand in two channels.

## Worked example: Rimal Roastery

Starter set sold on the own site (AED 138) and on a marketplace. Own
site contribution AED 53.59; marketplace contribution lower after fees,
so its break-even cost of sale is computed separately (ecommerce
marketplace-advertising file). A four-week mall-screen burst gets its
own QR code and Arabic and English short links; brand-term search budget
rises 20% for the flight, read against Sharjah as a weak control with
the weakness stated.
