# Playbook: product descriptions for a store

## Trigger

A product catalogue, new range or a `landing-page-spec` for a
collection needs descriptions. Inputs: product data feed or sheet,
`creative-brief`, `keyword-map` for category and product terms,
`seo-change-set` (on-page changes asked for),
voice guide, the platform's field limits.

## Steps

1. **Collect the facts.** From the data: name, size, weight, material
   or origin, ingredients, care, compatibility, warranty, delivery
   conditions, certifications. Missing facts are listed for the
   client, never invented. Done when each product has a fact block.
2. **Find the reader's question.** For each product, the top three
   questions from reviews, chats and returns reasons. Returns are a
   copy signal: at Rimal, 14 per cent of cash-on-delivery orders are
   refused at the door, so state size, strength, roast date and the
   delivery call in the copy to cut mismatch. Done when each question has an
   answer in the text.
3. **Write the first line as the benefit and a differentiator**, not
   the product name again. Done when it would not fit another product.
4. **Write scannable body** in [FAB order](../frameworks/copy-structures.md):
   benefit, feature as reason, then a short specification list for
   facts. Done when specs live in a list and prose is under 100 words
   for ordinary items [judgment].
5. **Write the title and meta fields.** Product title in the order
   buyers search: brand, type, key attribute, size. Unique descriptions
   per product; supplier text copied across hundreds of sites ranks
   poorly and, produced at scale without value, risks the scaled
   content policy [S2]. Done when no two products share a first
   sentence.
6. **Handle variants.** One description per product, with variant
   details in the selector; do not duplicate pages per colour.
7. **Add trust details**: delivery time (as the ops team confirms),
   returns, payment methods incl. cash on delivery if offered,
   freshness or shelf dates where relevant.
8. **Arabic.** Write the Arabic title and description from the facts;
   keep the Latin brand and model names as written, with spacing
   rules from [Arabic craft](../frameworks/arabic-craft.md).
9. **Claims check.** Origin, "organic", "single estate", "handmade",
   "clinically tested" need documents. Done when logged.

## Decision points

- **Hero products vs long tail**: write in full for the top 20 per
  cent by revenue; write short, factual, unique text for the rest.
  [judgment]
- **Gifting items**: add occasion cues (Eid, National Day, Christmas
  and New Year gifting) in a short separate line, not in the title.
- **Imported items**: state origin and any Arabic labelling
  expectation; confirm with the client's compliance note.

## Quality gate

Facts match the feed; no duplicate text; limits met; Arabic present
where the store is bilingual; claims logged; spec list has units.

## Output

`copy-deliverable`: a table or sheet of title, short and long
description, bullets, Arabic fields, claims log.

## Failure modes

- Copied supplier text.
- Adjective piles ("premium, exquisite, artisanal").
- Specs only in an image the search engine cannot read.
- Different facts between English and Arabic.

## When results are bad

Low add-to-cart on a page with traffic: the first line and delivery
information. High returns: expectation gap; add size, strength or
freshness facts. Poor search: title order and category match.

## Effort

Twenty hero products with Arabic: one day; the long tail by template
plus unique first lines.
