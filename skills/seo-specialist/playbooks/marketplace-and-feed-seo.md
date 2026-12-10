# Playbook: marketplace, feed and store search visibility

Trigger: a store selling on its own site and on marketplaces; a client
asking about Amazon.ae, noon or Merchant Center. Inputs: catalogue
export, `keyword-map`, `landing-page-build`. Output: a visibility plan
in a `seo-change-set`. Verified: 2026-12-10. On-site category and
product work is in [store SEO](store-seo.md); marketplace fees, listing
craft and ads are in [ecommerce](../../ecommerce/SKILL.md).

## What a senior does

Decide per product where the buyer searches, then give each surface its
own copy and feed, and never let the surfaces compete.

## Steps

1. Map each product to its surfaces: own site, Google results and
   Merchant Center free listings [S96], marketplaces, social shops.
   Done when each top-20 product has a primary surface.
2. Own site first for brand and margin: product and category pages with
   Product markup and Offer matching the page price. [S37][S61]
3. Feed: titles, GTIN or brand and model, price, availability, shipping
   and returns that equal the page; mismatches cause disapproval and
   lost trust. [S96] Done when a sample of 20 products matches the page.
4. Marketplace titles and attributes follow the marketplace's own search
   logic (`marketplace-listings.md` in ecommerce): write different copy
   from the site. [judgment]
5. Variants and duplicates: one URL per sellable variant only where
   demand differs; canonical otherwise. [S95]
6. Faceted navigation: allow only demand-led combinations
   ([facets](../frameworks/duplicates-facets.md)).
7. Reviews: real ones only, visible on the page before marking up. [S27]
8. Measure per surface: clicks and orders from search, marketplace
   share of sales, feed errors; never add platform impressions.

## Decisions

- Brand search on the marketplace: bid or list there to protect it;
  a performance-lead call.
- Out-of-stock: keep live with back-in-stock; discontinued products
  redirect to the closest equivalent or return 410.

## Failure modes

- Price in feed differs from page. Detect: feed diagnostics.
- Same copy on site and marketplace. Detect: duplicate snippets.
- Parameter URLs flooding the crawl. Detect: crawl count against
  product count.

## Worked mini-example: Rimal Roastery

Whole beans sell on the site and one marketplace. The site page carries
brewing guidance; the marketplace title uses the marketplace's category
words; the feed price matches AED price on the page; filters allow roast
and origin only.
