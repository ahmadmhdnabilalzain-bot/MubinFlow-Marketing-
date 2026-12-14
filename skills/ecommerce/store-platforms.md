# Choosing a store platform

Verified: 2026-12-14. Prices change: re-check the pricing pages.

## Shopify

- Plans on the UAE pricing page: Basic USD 24 a month billed yearly
  (USD 32 monthly), Grow USD 69 (92), Advanced USD 299 (399), Plus
  from USD 2,300. Card rates are 2.9 per cent plus AED 1 on Basic,
  2.8 on Grow, 2.7 on Advanced and 2.5 on Plus. [S1]
- Using a third-party gateway instead of Shopify Payments adds a
  third-party transaction fee: 2 per cent on Basic, 1 on Grow, 0.6 on
  Advanced, 0.2 on Plus. [S1]
- Shopify Payments is listed for the United Arab Emirates. [S2]
- The first three months start at USD 1 a month after a three-day
  free trial. [S1]

## Re-read 2026-12-14 [S14450]

The UAE pricing page still lists Basic USD 24, Grow USD 69, Advanced USD
299 and Plus from USD 2,300 a month on yearly billing, card rates from
2.9, 2.8, 2.7 and 2.5 per cent plus AED 1.00, and a three-day trial then
USD 1 a month for three months. New on the page: each plan returns 1
per cent of sales as subscription credits, 0.5 per cent when a
third-party gateway is used. The WooCommerce pricing page was also
re-read; its hosting and extension ranges stand.

## WooCommerce

- No platform fee; you pay hosting (the vendor quotes USD 25 to 350 a
  month for most stores) and extensions (USD 29 to 299 a year each).
  You choose and change payment processors freely. [S6]
- Cost sits in build, maintenance, security and speed. Budget a
  developer retainer; a cheap host is the usual cause of slow pages.
  [judgment]

## Webflow, Framer, Wix, Squarespace, Adobe Commerce, BigCommerce

For these builders see web-developer playbooks/site-builders.md.

## Decision rule

1. Choose Shopify when the team is small, the catalogue is under a few
   thousand products, launch speed matters and nobody will maintain
   servers. It handles checkout, hosting and apps. [judgment]
2. Choose WooCommerce when the business already runs WordPress and
   content drives sales, when checkout or product logic is unusual,
   or when owning the stack matters more than speed. [judgment]
3. Check that the local gateways and pay-later providers the client
   needs have a maintained plugin or app before deciding
   ([payments](payments.md)).
4. Check Arabic and right-to-left support in the chosen theme with a
   live product page and checkout, not the demo.
5. Done when the decision note states cost over 24 months, who
   maintains it, and the payment and Arabic checks passed.

## What a platform choice does not fix

- Speed: the thresholds that matter are LCP within 2.5 seconds, INP
  of 200 milliseconds or less and CLS of 0.1 or less, at the 75th
  percentile of page loads. [S12] Heavy themes and app stacks break
  these on either platform. Measure the live store on mobile.
- Tracking: both need server-side or consent-aware tracking; see
  [measurement](../measurement/SKILL.md).

## Failure modes

- App sprawl: each Shopify app adds script weight and a monthly fee.
  Audit apps quarterly; remove any with no measured effect.
- Migration without redirects: map every old URL to its new one or
  the organic traffic is lost.
- Choosing by plan price alone: Rimal at AED 210,000 a month pays far
  more in card fees (about 2.9 per cent) than in the plan. Compare
  total fees, not the subscription. [S1]

## Alternatives

Hosted marketplaces-as-store tools and custom builds exist; choose
them only when a stated requirement rules out both platforms above.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Advanced method: 24-month total cost
Build one sheet per option: plan fees x 24, card fees at the client's
monthly sales and mix (card, wallet, pay later, COD), gateway
surcharge if a third-party gateway is used, apps, theme, developer
retainer, and the credit the platform gives back. Compare the totals
and the break-even sales where the cheaper plan overtakes
[judgment, arithmetic from [S1]]. Worked at AED 210,000 a month on
Shopify Basic at 2.9 per cent: about AED 6,090 in percentage fees
plus AED 1 per card order, against a plan of about AED 88; the fee
dominates, so test Grow (2.8 per cent) once sales justify its USD 69.

## Choosing
- Founder with a catalogue under 200 products and one language to
  start: Shopify Basic. Not WooCommerce; the hosting and security
  work is a cost the founder will not carry.
- Content-led store with a WordPress blog that already ranks:
  WooCommerce, with a speed budget and a developer retainer.
- Marketplace-only seller (noon, Amazon.ae): no store yet; build one
  when repeat customers justify owning the relationship.
- B2B store with price lists and approvals: neither by default; test
  the platform's B2B features or custom, and say why in the note.

## Traps
- Comparing USD plan prices with AED turnover without converting.
- Counting the 1 per cent credit as profit; it only offsets the plan.
- Choosing the theme from its demo and finding checkout right-to-left
  is broken.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S1] [S2]
[S14450] [S6] [S12].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
