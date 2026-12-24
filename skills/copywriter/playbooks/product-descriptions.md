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
   conditions. Never claim certification or
   approval. Missing facts are listed for the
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
8. **Arabic**, where the client chose it (5bf). Write the Arabic title and
   description from the facts;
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

Facts match the feed; no duplicate text; limits met; every chosen
language present; claims logged; spec list has units.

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

## Feed rules from the vendor (read 2026-12-14)
Field limits for a shopping feed are the vendor's own, in the Merchant
Center help; check the page again before a large load, as limits and
policy change.
- **Title** 1 to 150 characters; a longer title is truncated with a
  warning [S12411]. The title must describe the product on the landing
  page. Put the distinguishing detail of each variant in the title (the
  colour, size, flavour) and in its own attribute [S12411].
- **Not allowed in a title:** all capitals for emphasis, symbols and
  gimmick characters, promotional text, price, sale dates, shipping, the
  business name, extra spaces; the language must match the feed
  [S12411]. Put offers in the sale price and shipping attributes.
- **Description** 1 to 5,000 characters; describe the product only, not
  accessories, compatible items, the business's history or policies;
  keep it consistent with the title and the landing page [S12412].
- **Written with AI.** Text made with generative AI goes in the
  structured title or structured description attribute with its source
  type marked; a title sent both ways uses the plain title [S12411,
  S12412]. Tell the client; check every fact against the product data.
- **The vendor may rewrite a title** to match a query, using the page and
  images. A title that is already the best fit is left alone [S12411].
  Put the key attribute first so a rewrite has less to correct.

## Methods
1. **Title formula by category.** Brand, product type, key attribute,
   size or count, colour or variant: the order a buyer searches. For
   coffee: brand, origin, roast, weight. Rule: the first 70 characters
   must identify the product on their own, as shorter displays cut the
   rest `[judgment]`. Depart for a branded item where the name is the
   search.
2. **Variant titles.** One row per variant with its own distinguishing
   words; do not rely on a selector the feed cannot see.
3. **Arabic feed.** If the shop sells in Arabic, write the Arabic title
   as its own line; a mixed-script title is allowed where the brand name
   is Latin, but the majority of the text follows the feed language
   [S12411].
4. **Description as an answer sheet.** Facts first (material, size,
   origin, care, what is in the box), then the benefit; in prose or a
   list, each fact checked against the product page.
5. **Test one thing.** Change the title order for a group of products
   and compare clicks over two full weeks, not a promotional week.

## Traps
- Putting "Sale", "Free delivery" or "Ramadan offer" in the title:
  disapproval risk [S12411]; use the proper attribute.
- A copy of the supplier description on many sites.
- A feed title that does not match the page after the price or variant
  changed.
- Adjective piles that push the product name past the truncation point.

## Choosing
- Short fact-first description: fits long-tail and commodity items;
  does not fit hero products with a story or a high price.
- Story-led description: fits gifting, craft and luxury, the top 20 per
  cent by revenue; does not fit a feed that must pass strict review.
- Title with benefit words: fits no feed; benefit belongs in the page
  and the ad, not the title [S12411].
- Drafted first, then checked fact by fact: fits a large catalogue with
  clean data; does not fit one with missing or contested facts.
Choose by the product's price and doubt, then the channel's rules.

Sources: [S12411], [S12412].
