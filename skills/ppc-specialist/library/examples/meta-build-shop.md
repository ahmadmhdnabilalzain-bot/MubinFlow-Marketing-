# Meta build example: Hessa Home Decor, online shop

Verified: 2026-12-13

Fictional home-decor shop selling across the UAE. Goal: online orders. Budget
AED 12,000 a month, AED 400 a day. Break-even cost per order AED 110; order
value AED 260.

Destination: website (product pages; checkout on the shop)

Figures are invented for teaching (a fictional client), not
benchmarks. Method: [build playbook](../../playbooks/meta-campaign-build.md).

## Every setting chosen

- Objective: Sales, event: begin checkout first (prospecting 300 x 7 / 35 = 60
  a week at AED 35 a checkout; purchases at AED 80 give 26).
- Structure: prospecting and retargeting campaigns (apart
  ([structure](../../frameworks/structure.md))).
- Budget: prospecting AED 300, retargeting AED 100 (pool of retargeting is
  small).
- Bid: highest volume; value goal later ([S146]).
- Audience: Advantage+, suggestion: past buyers (consented) (hint).
- Exclusions: buyers in 30 days (no paying twice).
- Location: whole UAE (ships everywhere).
- Age, gender: 18+, all (gift buyers vary).
- Placements: Advantage+; product reel 9:16, 4:5 (three ratios).
- Pixel: pixel and Conversions API, shared event ID (one purchase once [S12]).
- UTM: on every ad link.
- Enhancements: product overlays on only if the feed is clean (price match).

Checker: no flags. Move to a purchase goal after 4 weeks at 50 a week.

## The non-expert's version

Purchase goal from day one, six ad sets by product category at AED 65
a day each, interests per category, no exclusions, plugin pixel only.

- At AED 110 per order each ad set buys about 4 orders a week: far
  under 50, so all six stay in learning.
- Buyers are shown the ad again after paying: money spent twice.
- Server events missing: fewer matched purchases.

Cost to the client: AED 12,000 spread so thin that none of the six
learns; the account reads "learning limited" for the month, while one
ad set at AED 300 on checkouts would have left learning in week 2.

## Traps in this case

- **Purchase goal on day one.** AED 400 a day at AED 110 an order is
  about 25 purchases a week, under 50; begin checkout reaches 60.
- **Six ad sets by category.** Each buys about 4 orders a week and
  none leaves learning.
- **Retargeting buyers.** Exclude buyers of the last 30 days or pay to
  show ads to people who just ordered.
- **Overlays with a dirty feed.** A price on the overlay that differs
  from the page is a policy and trust problem.
- **Browser pixel only.** Without server events, matched purchases
  fall; share one event ID so an order counts once.

## Choosing

- **When to move to purchase.** After four weeks at 50 a week.
- **Prospecting against retargeting budget.** Retargeting's pool is
  small, so it gets AED 100 and the rest goes to prospecting.
- **Highest volume or value goal.** Volume now; value goal when
  purchase value is passing reliably.
