# Category pages, filters, sorting and merchandising

Verified: 2026-12-14. Baymard pages re-read that day; the figures below
match them: 80% of sites with serious product-list problems, 51% lacking
the five essential filters, 69% lacking some of four sorts [S5529]; 42%
lacking category-specific filters [S5542]; 14% not allowing several
values in one filter [S5530]. Samples are mainly US sites.

Use when a store's category pages have high exits, when shoppers
cannot narrow a long list, or when the client asks which products to
show first. Not for search relevance tuning inside a search tool; read
[site search](site-search-analysis.md). Store-wide structure sits in
[store structure](../../../ecommerce/store-structure.md).

Decision rule: fix missing filters and sorts before testing layouts;
test product order only with enough sessions to read revenue per visit.

Map: the basics from "Filters and sorting"; ordering from
"Merchandising rules"; testing from "Tests"; choice from "Choosing".

## Filters and sorting

In large-scale testing, 80 percent of sites had serious product-list
problems [S5529]. The fixes:
1. Five filters wherever they apply: price, user rating, colour, size,
   brand; 51 percent of sites lacked them [S5529]. Add category-
   specific filters (thread count for sheets, fit for trousers); 42
   percent of sites did not [S5542].
2. Allow several values in one filter; 14 percent of sites in one
   benchmark did not [S5530].
3. Show a count by each option ("Black (34)") [S5530].
4. Show applied filters in a visible strip so people can remove them
   [S5529].
5. Four sorts: price, user rating, best-selling, newest; 69 percent
   of sites lacked at least some [S5529].
6. On a phone, filters open in a full-screen panel with an apply
   button and a visible result count.
7. In Arabic, keep numerals and currency formatting consistent and align the
   filter panel right [judgment]; read [Arabic
   evidence](../../frameworks/arabic-rtl-evidence.md). Trap: a filter with an
   attribute missing in the product data; the filter then hides products. Audit
   data completeness first.

## Merchandising rules

1. Default sort: "best-selling" for a new visitor in a mature catalogue;
   "newest" for fashion; "recommended" only if you can state what it
   means [judgment].
2. Out-of-stock items drop to the bottom or are hidden unless the
   page offers restock alerts; check the count shown.
3. Every product tile shows image, name, price (and compare price),
   rating when present, and a size or colour cue.
4. Lead the page with 4 to 8 proven sellers; a banner that pushes them
   below the first screen on mobile has to earn its place.
5. Do not mix margin, stock clearance and demand in one ordering with
   no record; write the rule so a test can compare it.
6. Pagination or "load more": test with scroll position restored on
   back, which often decides the result.

## Tests

1. Add or restructure filters: primary metric: revenue per category
   visit; secondary: filter use, add to cart; guardrail: page speed.
2. Sort default: primary revenue per visit; run two full weeks.
3. Product order by margin or demand: this is an allocation test with
   traffic shared between arms; read it as a normal A/B per visitor.
4. Sample from [test statistics](../../frameworks/test-statistics.md); a
   category with under about 1,500 visits per arm a week is read as a sequence
   and not a test ([low traffic](../../playbooks/low-traffic-pages.md)).
   Starting point: one category with the most traffic. Depart: a store of under
   50 products, where filters are noise and photos matter more.

## Choosing

- Add missing filters and sorts: fits any catalogue of 40 or more items.
- Visual layout test (grid size): fits after filters are fixed; low
  impact otherwise.
- Default-sort test: fits a catalogue of 200 or more.
- Merchandising rule test: fits a client with margin data and a
  developer; owner approves anything that changes what the public
  sees under the brand, such as hiding products.
Failure modes: filters that return zero results with no message; sort
labels in two languages that do not match; tests started during a sale.
First check on high exits: how many sessions open a category and tap
nothing?
