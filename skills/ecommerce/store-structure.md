# Store structure and merchandising

Verified: 2026-12-14.

Read when designing or auditing navigation, collections, search,
filters and the home page. Thresholds here are judgment unless tagged.

## Navigation and collections

1. Name top-level categories in the words shoppers type, in each
   language the client chose. Pull the words from search-console queries and
   on-site search logs, not from internal product codes.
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
- Support queries in each language the client chose, common
  transliterations and misspellings ("qahwa", "kahwa", "قهوة"). Test
  20 real queries in each language before launch.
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

## Advanced methods
1. **Search log audit.** Rank the last 90 days of on-site queries by
   volume and by zero-result rate; the top 20 zero-result queries
   become synonyms, products or pages.
2. **Tree test.** Before changing the menu, render the labels and read
   them back by machine against five target products. A test with real
   people is the client's own step; under 80 per cent success there
   means rename. [judgment]
3. **Collection scoring.** Rank collections by revenue per visit; merge
   or remove the bottom quartile after redirecting its URL.
4. **Faceted URL policy.** Index only filter pages with search demand
   and unique copy; canonical the rest to the parent collection
   (see the seo-specialist pack).

## Choosing
- Catalogue under 100 products: a flat menu of 5 to 7 categories and
  collections for gifts. Not a mega-menu.
- Catalogue over 1,000 products: category tree with filters and
  strong search. Not a carousel-led home page.
- Arabic-first audience: build the Arabic menu from Arabic queries, not
  from translated labels.
- Gift-led store: a gift finder by budget and recipient, above the
  generic category grid.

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

## Traps
- Testing the menu with staff, who know the product names.
- Search tools that treat Arabic letter variants (alif forms, ta
  marbuta) as different words; test them.
- A sale collection that stays up all year and trains discount waiting.

## Vendor basis for the structure rules, read 2026-12-14
- Google's ecommerce URL page [S16628] gives three reasons URL design
  matters: a #fragment variant (/product/t-shirt#black) is one page to
  Google, so colour pages need real URLs; two URLs for one page
  (/product/black-t-shirt and /product?sku=1234) waste crawling; and a
  changing value such as a timestamp looks like endless pages. It adds
  that on a hosted platform most of this is already handled.
- Google's pagination page [S16629] says to link pages sequentially and to
  avoid indexing URLs that hold filters or alternative sort orders;
  that is the source for the faceted-URL trap above, and it also
  covers "load more" buttons, which need crawlable page links.
- Everything on this page about menu depth, default sort and filter
  counts stays a pack method [judgment]; no vendor page sets a number.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S12].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
