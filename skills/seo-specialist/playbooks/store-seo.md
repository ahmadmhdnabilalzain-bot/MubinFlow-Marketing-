# Playbook: store SEO (category, product and filter pages)

Trigger: an online store (Rimal Roastery). Inputs: `landing-page-build`
(templates), catalogue export, platform (Shopify, WooCommerce), `keyword-map`.
Outputs: audit section, templates in a `seo-change-set`. General store practice
lives in the [ecommerce pack](../../ecommerce/SKILL.md).

Verified: 2026-12-14.

## Steps

1. Map the catalogue to demand: which categories and sub-categories
   match searched needs (roast level, origin, brew method), which
   products compete as head terms. Done when each category has a
   cluster and each product a page-type decision.
2. Category pages are the main ranking asset: unique intro copy above or
   below the grid (short), clear H1, filters accessible, crawlable
   pagination, internal links to subcategories and a buying guide.
   Done when each target category passes the intent check
   ([intent](../frameworks/search-intent-serp.md)).
3. Product pages: unique title pattern, description written for the
   product (not the supplier text), images with alt text, price, stock
   status, delivery and returns details, reviews if genuine, Product
   markup with Offer ([structured data](../frameworks/structured-data.md)).
   [S17033]
4. Variants: Google asks that each variant be identifiable by a
   separate URL, as a path (`/t-shirt/green`) or a query parameter
   (`/t-shirt?color=green`), grouped with variant markup [S17042]. Give
   each variant its own URL where search demand differs, or keep one
   URL with a variant selector; whether separate variant URLs canonical
   to the main product URL is a choice per catalogue [judgment].
5. Facets and filters: decide which become landing pages and block or
   neutralise the rest ([facets](../frameworks/duplicates-facets.md)).
   [S14021]
6. Pagination: each page its own canonical, never the first page as
   canonical, no fragment page numbers, crawlable links; Google no
   longer uses `rel=next/prev` [S9502].
7. Out-of-stock and discontinued: temporary out of stock stays live
   with a back-in-stock option; permanently gone products redirect to
   the closest equivalent or return 410; empty categories noindex or
   404 [judgment]; Google's Search Central pages were searched on
   2026-12-14 and name no rule for these cases [unverified]. In the
   feed, `availability` is a real-time status; to hide a product
   temporarily pause it, do not delete it, since a re-added offer takes
   a long time to show; `preorder` is only for unreleased products,
   `backorder` for existing ones taking orders [S17043].
8. Merchant Center free listings: feed accuracy matches the page (price,
   availability); this is a separate surface and a ranking support for
   product searches; coordinate with the performance lead. [S17044]
9. Reviews and user content: only real reviews are marked up; mark
   user-generated links `ugc`. [S14058]
10. Speed on product and category templates
    ([Core Web Vitals](../frameworks/core-web-vitals.md)).
11. Internal search results: `noindex` and keep out of crawl paths.

## Decision points

- Thin category pages with 3 products: merge into the parent unless
  demand exists.
- Copy for 500 products: write templates with real attributes plus
  hand-written copy for the top 20 by revenue; do not create
  boilerplate-only pages at scale. [S17040]
- Cash on delivery and returns: details on the page serve buyers and
  reduce friction; the SEO job is to make sure they are crawlable text.
- Marketplace listing duplicates the store copy: write different copy
  for each to avoid competing with yourself [judgment].


## Settings read from Google, 2026-12-14

- Product markup has two classes: product snippets for pages where
  people cannot buy directly, and merchant listings for pages where they
  can; merchant-listing properties also make the page eligible for
  snippets; add as many properties as you have; display is at the
  discretion of each experience [S14071].
- Google recommends structured data for shipping and return policies
  nested under the organisation, and variants markup to show which
  products belong to one parent [S14071].
- Merchant Center: title 1 to 150 characters, description up to 5,000
  [S14043][S14044].
- Faceted URLs: disallow sprawl, build a few landing pages, use
  canonicals toward the unfiltered page [S14021].

## Advanced methods

1. Category demand test: a category page exists only if the query set
   has demand and at least a handful of products; else merge into the
   parent.
2. Variant policy: a URL per variant only when searches differ (colour
   names in Arabic, sizes); else one URL with selectable variants and
   markup that groups them [S14071].
3. Template attributes: write each product page from real attributes
   (size, material, origin) and add hand-written copy for the top 20 by
   revenue.
4. Feed-to-page diff weekly: price, stock, title, image.
5. Review markup only for reviews shown on the page and collected by the
   store.
6. Out-of-stock rule per product type: keep live with back-in-stock,
   redirect discontinued items, or 410.

## Choosing

- Brief: small catalogue, 100 products. Hand-written copy and manual
  checks.
- Brief: 5,000 SKUs. Rules-based templates and exception handling for
  the top sellers.
- Brief: marketplace-first brand. Own-site pages for brand and margin,
  different copy from marketplaces.
- Brief: a client with only imported supplier text. Rewrite the top 50
  first; noindex the rest until rewritten if the sets are duplicates.

## Failure modes

- Parameters creating 30,000 URLs. Detect: crawl count against product
  count (should be within about 2 to 3 times) [judgment].
- Price in markup differs from page price. Detect: crawl extraction.
- Subscription and gift pages thin. Detect: no text beyond the form.

## Effort

Audit 3 to 5 days; templates 1 to 2 weeks with the developer
[judgment].
