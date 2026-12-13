# The product page standard

Read when writing or auditing a product page. Facts about markup and
feeds are in [product feeds](product-feeds.md).

## Components in order of importance

1. **Title**: what it is, brand, key variant. Keep the brand and the
   first words stable across store, feed and marketplace so the same
   product is recognised. Feed titles may hold up to 150 characters.
   [S9]
2. **Price and offer**: final payable price clearly shown (price display rule in
   [compliance](../compliance/SKILL.md)); 
   instalment price if pay later is on; the saving as a number.
3. **Images**: main image on a clean background, then in-use, scale,
   detail and pack shots. Marketplaces and Google require the main
   image to show the product accurately; Google asks for at least
   500 by 500 pixels, enforced from 31 January 2027. [S9]
4. **Video**: 10 to 30 seconds, in-use, no sound required. Place it
   after the first two images. [judgment]
5. **Description**: lead with the benefit and who it suits, then
   specifications in a scannable list. Google allows up to 5,000
   characters in a feed description. [S9]
6. **Specifications**: weight or volume, ingredients or materials,
   dimensions, origin, shelf life, warranty. State the exact units.
7. **Proof**: rating and review count, photo reviews, press or
   certification mentions only if verifiable ([reviews](reviews-ugc.md)).
8. **Delivery and returns**: promised delivery time to the shopper's
   emirate, cost or free threshold, return window and who pays.
   Put it on the page; shipping speed and cost are among the most
   common reasons shoppers abandon. [S10]
9. **Add to cart**: sticky on mobile, always visible.

## Writing rules

- Say what the product does for the buyer in the first sentence.
- Use the shopper's words from reviews and search queries.
- One idea per bullet; no all-caps; no unverifiable superlatives.
- Arabic copy is written for the product, not translated word by word; check
  names, units (grams, millilitres) and tone through the gulf-reader's
  attested-usage check (`../gulf-reader/frameworks/attested-usage.md`).

## Structured data

Add Product and Offer markup with price, currency, availability and
return policy so the page is eligible for merchant listing features.
Values must match what the shopper sees. [S30][S9]

## Quality gate

- Price, availability and delivery on the page equal the feed.
- Mobile load meets LCP 2.5 seconds or better. [S12]
- No claim a customer could not check on the page.
- Done when a stranger can answer "what is it, what does it cost, when
  does it arrive, how do I return it" in 10 seconds. [judgment]

## When the standard move is wrong

- Long descriptions hurt high-consideration electronics less than
  they hurt impulse items: for a AED 40 item cut to five lines.
- Do not show a countdown timer unless the deadline is real; a fake
  timer is misleading under consumer rules and erodes trust.

## Rimal Roastery worked example

Product: 250 g single-origin beans, AED 62. Title "Rimal Ethiopia
Yirgacheffe, 250 g Whole Beans". Lead line: "Floral, citrus, light
roast: roasted in Al Quoz and at your door within five days." Spec
list: roast date, grind options, origin, altitude, tasting notes,
brew guide. Delivery line: "Order by 2 pm for next-day delivery in
Dubai". Reviews: filter to this origin, show the five newest.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
