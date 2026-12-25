# The product page standard

Verified: 2026-12-14.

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
   certification mentions only if verifiable
   ([reviews](reviews-and-user-content.md)).
8. **Delivery and returns**: promised delivery time to the shopper's
   emirate, cost or free threshold, return window and who pays.
   Put it on the page; shipping speed and cost are among the most
   common reasons shoppers abandon. [S10]
9. **Add to cart**: sticky on mobile, always visible.
10. **Variants and stock**: show size, colour or pack as visible
    options, with the chosen one stated in words (not colour alone).
    An unavailable variant stays visible, marked "out of stock", with
    a back-in-stock route (ask for phone or email, consent apart).
    Show stock state ("in stock", "only 3 left" only if true, "ships
    in N days") before the add button, not after the cart. The picker
    works by keyboard and in Arabic. [judgment]

## Re-read 2026-12-14 [S14454]

Google's merchant listing markup page still lists Product with Offer,
return policy and shipping details as supported properties, and the
feed minimums (title 150, description 5,000, image 500 x 500 from
2027-01-31) were confirmed on the Merchant Center specification.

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
- Done when an automated cold reader shown the page can answer "what is
  it, what does it cost, when does it arrive, how do I return it".
  [judgment]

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

## Advanced methods
1. **Question mining.** Pull the top 20 questions from customer
   service, chat and reviews; each must be answered on the page above
   the fold or in a short block under the price [judgment].
2. **Image set by job.** Hero (what it is), scale (size), use (how),
   proof (detail), trust (pack, certificate). Count the jobs covered;
   fewer than four is a gap.
3. **Markup test.** Run Google's Rich Results Test on one page per
   template; mismatch between markup price and page price is a fix
   priority [S30].
4. **Mobile first-screen test.** On a mid-range phone check that
   title, price, delivery to the shopper's emirate and the add button
   sit in the first two screens [judgment].

## Choosing
- Low-price impulse item: short page, five-line description, a strong
  image, one proof. Not a long spec table.
- High-consideration electronics: spec table, comparison, video,
  warranty detail and returns above the fold.
- Perishable or gift item: delivery cut-off time on the page, as in
  the worked example; not a general "ships in 2 to 5 days".
- Arabic-first audience: Arabic title and bullets written fresh; units
  in grams and millilitres shown as the shopper writes them.

## Traps
- Markup price in AED excluding VAT while the page shows the tagged
  price including it.
- One image sized for desktop that crops on phones.
- A review widget loaded late, causing layout shift beyond CLS 0.1.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S9] [S10]
[S14454] [S30] [S12].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
