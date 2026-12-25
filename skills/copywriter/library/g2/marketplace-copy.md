# Playbook: marketplace titles, bullets and descriptions

Advice only: not a service we sell.

Verified: 2026-12-13

## Trigger

A brief asks for listings on Amazon.ae, noon or a similar marketplace.
Fees, ranking, fulfilment and the listing procedure are in
[marketplace listings](../../../ecommerce/marketplace-listings.md); this
file teaches how to write the words.

## Inputs

The product facts sheet (size, count, material, model, certification,
what is in the box), the category style guide from the seller account,
the keyword list from the SEO side, two competitor listings, reviews
from the product and its nearest rivals, and the claims log.

## Steps

1. Read the category style guide in the seller account; it overrides
   this file. Amazon: titles may not exceed 75 characters including
   spaces in all categories except media; item highlights add 125
   characters; the characters ! $ ? _ { } ^ are not allowed in titles;
   avoid repeating words [S5708][S5713]. noon and other marketplaces:
   read the seller help for the category and the date; noon's title rules
   need a seller account we do not have, so our judgement is to use the
   client's seller account for them. Done when limits and banned characters
   are listed with the date read.
2. Build the title in this order: brand, product type, key attribute,
   size or count, variant (colour, model number where the category
   asks). Done when the title reads as a label, not a sentence.
3. Put the buyer's words first. From reviews and search, find the term
   buyers use ("coffee beans", not "specialty roast offerings"); use it
   once.
4. Write five bullets. One benefit or fact per bullet, in order of
   buyer concern: what it does, what it is made of, what size or
   count, what is in the box, what backs it (warranty, certification).
   Start each with the fact, then the reason.
5. Write the description for the buyer who is still unsure: use, fit,
   care, what is not included. No promises that the platform or the law
   bars ([policy wording](../../frameworks/policy-safe-wording.md)).
6. Write the Arabic listing as its own text; buyers search in Arabic
   with different words ([social search
   words](../../frameworks/social-search-words.md) and the SEO pack).
7. Read [`scripts/title-check.mjs`](../../scripts/title-check.mjs) on every
   title; fix every finding or note why not.
8. Compare with the two competitor listings: what do they answer that
   yours does not?

## Title rules in short

- Brand first, then the product type. Do not stuff keywords.
- No promotion, price, shipping or "best seller" words in the title.
- No repeated words; no decorative symbols; no all capitals.
- Numbers and units as buyers write them: "250 g", "12 pack".
- Variants (colour, size) differ in the child title only.
- The most important term sits inside the first 60 characters,
  because mobile cuts earlier than desktop [judgment].

## Bullets: starting patterns

- "Whole beans, medium roast: roasted in Dubai within 5 days of
  delivery." (fact, then reason)
- "250 g bag; makes about 13 cups at 18 g a cup." (size, then use)
- "Contents: one bag, one brewing card." (box)

## Quality gate

- Title within the limit and free of banned characters.
- Every number matches the facts sheet; every claim is in the log.
- Bullets non-overlapping; no bullet longer than the field allows.
- Arabic and English hold the same facts.
- Competitor comparison done; the gap is closed or noted.

## Failure modes (traps)

- A title that repeats the keyword four times and is suppressed.
- Claims about health or "number one" with no basis.
- Bullets that are one sentence broken in five.
- Copying a competitor's bullets (a rights and quality problem).

## Choosing

- Branded product, known brand: brand first, model number where asked,
  few words. Not keyword-led.
- Unbranded or new brand: product-type words carry the search; keep
  the brand short and first.
- Many variants: parent and child titles; keep colour and size out of
  the parent.
- Premium or gift: bullets sell the use and the occasion; the title
  stays plain.
- Regulated goods (supplements, cosmetics): only the wording the
  category allows, and the permit line
  ([food supplements and
  cosmetics](../../../compliance/food-supplements-cosmetics.md)).

Why not a keyword string: the platform suppresses it and the buyer
cannot tell what the product is.

## Worked example

[Marketplace listing for Rimal Roastery beans](g2-marketplace-rimal.md).

Output: title, five bullets, description, Arabic version, the check
output, the claims log. Effort: one hour a product after the facts sheet.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
