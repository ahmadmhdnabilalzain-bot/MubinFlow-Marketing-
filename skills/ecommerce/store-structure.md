# Store structure and merchandising

Read when designing or auditing navigation, collections, search,
filters and the home page. Thresholds here are judgment unless tagged.

## Navigation and collections

1. Name top-level categories in the words shoppers type, in both
   languages. Pull the words from search-console queries and on-site
   search logs, not from internal product codes.
2. Keep the main menu to 5 to 7 items; put gifting, new and sale in
   as collections only when they hold stock all year. [judgment]
3. Build each collection page as a landing page: an intro of two or
   three lines, filters, a sort default of "best selling", and a
   short buying guide below the grid for search traffic.
4. Limit depth to three clicks from the home page to any product.
5. Done when every product sits in at least one collection a shopper
   would browse to, and no collection holds fewer than 6 products.
   [judgment]

## On-site search

- Treat zero-result searches as a weekly report: each one is either a
  synonym to add, a product to stock or a content gap.
- Support Arabic and English queries, common transliterations and
  misspellings ("qahwa", "kahwa", "قهوة"). Test 20 real queries in
  each language before launch.
- Show suggestions with images and prices after two or three
  characters; mobile shoppers rarely scroll long result lists.

## Filters and sorting

- Offer only filters that decide the purchase (price, size or
  weight, roast or colour, brand, availability). Ten filters on a
  20-product collection is noise.
- Show active filters as removable chips, and keep the product count
  visible. Keep filter state when the shopper goes back.
- Templated filter and listing pages at scale are in seo-specialist
  frameworks/programmatic-seo-guardrails.md.
- Sort options: best selling, price low to high, price high to low,
  newest. Default to best selling, not newest. [judgment]

## Home page

- Above the fold on mobile: one clear promise, one primary action, the
  delivery and payment assurance (free-delivery threshold, pay later,
  delivery time to the main emirates).
- Then: best sellers, category entry points, proof (rating and
  count), a gifting or subscription block, and the brand story short.
- Do not run a rotating carousel as the main banner; static hero
  blocks are read more reliably. [judgment]
- Speed rule: the hero image is usually the LCP element; compress it
  and do not lazy-load it. Targets: LCP within 2.5 seconds, INP 200
  milliseconds or less, CLS 0.1 or less on mobile. [S12]

## Arabic and right-to-left

- Mirror layout, icons that imply direction, and carousels; keep
  numerals and product codes readable.
- A partial Arabic site (Rimal Roastery today) splits trust: shoppers
  who start in Arabic and hit English checkout leave. Translate the
  cart and checkout first, then product pages, then the rest.

## Merchandising rules

1. Put the strongest margin-and-demand products in the first row.
2. Pin out-of-stock items to the end; show back-in-stock alerts.
3. Refresh the first-row selection every week in season; monthly
   otherwise.
4. Done when the weekly review lists conversion by collection and the
   bottom three collections have an action.

## Failure modes

- Duplicate collections with different names split SEO value.
- Faceted URLs indexed in bulk create thin pages: set canonical tags
  and noindex for filter combinations.
- Mega-menus that hide the cart on mobile.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
