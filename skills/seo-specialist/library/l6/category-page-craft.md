# Category and listing page craft

Use when a shop's category pages are thin lists, when filters create
thousands of URLs, or when a page-one rival has a richer category page.
Facets and duplicates are in
[duplicates and facets](../../frameworks/duplicates-facets.md) and
[pagination](pagination-and-urls.md); this file is the page itself.

Verified: 2026-12-14.

Decision rule: a category page serves a buyer choosing among products;
give it the choices, the proof and the links, and keep text that does
not help that choice off it.

Map: parts from "The page"; copy from "Copy"; links from "Links";
test from "Check"; choice from "Choosing".

## The page

- Title and H1 carry the category term as shoppers type it, in the
  page's language. One category, one main term [judgment].
- Above the grid: a short intro (50 to 120 words) saying what is here
  and how to choose; a long block above products pushes them down.
- The grid: crawlable links to product pages with `<a href>`; Google does
  not click buttons or load content that needs a user action [S9502].
- Sort and filter controls: useful to people; the variants must not all
  be indexable (see [pagination and URLs](pagination-and-urls.md)).
- Below the grid: a longer guide (150 to 400 words) with sizes,
  materials, delivery to the emirates, returns, answers to questions
  buyers ask. Real facts, not keyword text.
- Images: product thumbnails as `<img>` with alt, see
  [image recipes](image-font-script-recipes.md).
- Markup: `BreadcrumbList` on the page; `ItemList` only if it matches
  the visible list; product markup belongs on product pages.

## Copy

- Write for the choice: price bands, key differences, who each suits.
- Arabic page written as Arabic (see
  `../../frameworks/arabic-english-search-craft.md`), not translated
  line by line.
- State delivery and payment facts that are true on the day; the shop
  confirms them.

## Links

- Breadcrumbs up; subcategories as links with descriptive text; the
  best sellers or key products as links; related categories at the end.
- Depth: any product within three clicks of the home page [judgment].

## Check

1. Crawl the category with the [crawler reference](screaming-frog-reference.md);
   count indexable URLs against the intended number.
2. View source: are product links in the HTML without script?
3. Search Console: impressions and clicks per category page before and
   after, same weeks of the month [judgment].

Trap: stuffing a 1,500-word block above the products to chase a term;
buyers leave, and the page no longer serves the choice.


## Settings read from Google, 2026-12-14

- Faceted URLs: disallow the filter parameters with robots.txt when they
  need not be indexed; fragments do not affect crawling; canonicals to
  the unfiltered page may reduce crawl over time; indexable facets need
  clean URLs, a fixed filter order and 404 for empty sets [S14021].
- Canonical signals: redirect and rel canonical are strong, the sitemap
  weak; one canonical per page across methods [S14020].
- Product markup: merchant listings for pages where people can buy;
  policies nested under the organisation; variants markup [S14071].
- Titles: avoid boilerplate titles that vary by one detail; site name at
  one end [S14069].

## Advanced methods

1. Category tree from demand: list category queries with impressions,
   build levels only for terms with demand, and cut the rest.
2. Intro and footer text rule: one short intro above the products and
   one buying guide below; no keyword wall.
3. Sort and filter controls as links only if the URL set is designed;
   otherwise script controls with no crawlable URLs.
4. Pagination: self-canonical pages with crawlable links; no rel
   next or prev needed.
5. Merchandising by data: order products by margin and demand, with the
   best sellers in the first row.
6. Breadcrumb markup that matches the visible trail.

## More traps

- A category with three products and a 600-word essay.
- Indexable sort orders.
- Canonical on page 2 to page 1.

## Choosing

- Short intro plus guide below: fits most categories; does not fit a
  category of two products (merge into the parent).
- Faceted landing pages (colour plus type) indexed: fits combinations
  with real search demand; does not fit every combination, which is
  the duplicates problem.
- Editorial hub page: fits a broad topic where buyers research; does not
  fit a narrow product list, which needs the grid first.
- Category page versus a blog post for the same term: the page fits
  transactional terms; the post fits questions (see
  `../../frameworks/search-intent-serp.md`).
