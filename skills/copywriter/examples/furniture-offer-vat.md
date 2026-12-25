# Worked example: VAT applies to the selling price (invented client)

Method: [paid ad copy](../playbooks/paid-ad-copy.md), decision point
"Offer ad". Client: Majlis Corner, a furniture shop in Ajman. The
supplier's recommended price (RRP) for a sofa is AED 5,000, shown
without VAT. The brief says "30 per cent off". All invented.

## The arithmetic

1. Every price on what the customer pays, with 5 per cent VAT.
2. VAT applies to the selling price, never to the recommended price.
   Sale: 5,000 x 0.70 = 3,500, plus VAT = AED 3,675.
3. The shelf price the customer would have paid is what the shop
   charged until the offer: AED 3,990 with VAT, on file from 1 to 30
   November. The RRP is not a price anyone paid.
4. Apply by reading `scripts/price-base.mjs '{"list":5000,"percentOff":30,
   "shelf":3990}'`: sale 3675, shelf 3990, saving 315 (7.89%), restate
   or drop.

The true saving is AED 315, 7.9 per cent, not 30 per cent.

## Step 5 and the restated line

The "was" price keeps its dated proof: the shelf price list for November.

- Dropped: "30% off the recommended price".
- Run: "Sofa now AED 3,675 including VAT. Was AED 3,990, 1 to 30
  November. Offer ends 31 December 2026."
- Arabic: "الأريكة الآن 3,675 درهماً شاملة الضريبة. كانت 3,990 درهماً من
  1 إلى 30 نوفمبر. العرض ينتهي في 31 ديسمبر 2026."

If the client insists on the percentage, it goes on the VAT-inclusive
basis: 7.9 per cent, which is no headline.
