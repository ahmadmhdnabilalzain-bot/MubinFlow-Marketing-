# Playbook: marketplace, feed and store search visibility

Trigger: a store selling on its own site and on marketplaces; a client
asking about Amazon.ae, noon or Merchant Center. Inputs: catalogue
export, `keyword-map`, `landing-page-build`. Output: a visibility plan
in a `seo-change-set`. Verified: 2026-12-14. On-site category and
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


## Feed settings read from Google, 2026-12-14

- Merchant Center `title`: 1 to 150 characters; use `structured_title`
  when a title was made with generative AI; avoid all caps, symbols,
  HTML tags and promotional text; correct grammar [S14043].
- `description`: 1 to 5,000 characters [S14044].
- Google says Merchant Center feeds and Business Profiles help products
  appear in AI responses and other Search results [S14056].
- Dynamic rendering is a workaround; Google points to server-side
  rendering, static rendering or hydration instead, and other engines
  may ignore script [S14045].

## Advanced methods

1. Feed-to-page diff. Fetch the feed and 50 product pages weekly;
   compare price, availability, title, image and GTIN; any gap is a
   disapproval risk.
2. Title formula by category: brand, product type, key attribute, size
   or colour; tested on the 20 best sellers; no keyword stuffing.
3. Identifier hygiene. Unique GTIN per variant, brand and model where no
   GTIN, one item ID per variant.
4. Marketplace copy matrix: site copy, feed copy and each marketplace
   copy have different first lines; none copies another.
5. Stock rules: out-of-stock stays live with a back-in-stock path; a
   discontinued item redirects to its closest equivalent or returns
   410.
6. Query-to-surface report: for the top 30 queries, which surface wins
   the click (site, shopping unit, marketplace) from Search Console and
   the feed's report.

## Choosing

- Brief: brand with margin on its own site. Own site and Merchant
  Center first; marketplaces for reach with different copy.
- Brief: low-margin commodity. Marketplace presence matters; the site
  serves repeat buyers.
- Brief: 50 products. Manual feed from the platform's export; check
  weekly.
- Brief: 5,000 products. Rules-based feed with a daily diff and an alert
  on price or stock mismatch.
- Brief: Arabic and English catalogue. Separate feeds per language and
  country setting.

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
