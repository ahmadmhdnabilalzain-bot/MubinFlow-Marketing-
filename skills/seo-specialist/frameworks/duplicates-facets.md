# Framework: duplicates, pagination and faceted navigation

Verified: 2026-12-06.

Use when: two or more URLs show the same or near-same content; a store
or directory filters by attribute; lists run over several pages.
Not for: translated pages (those are alternates, see
[multilingual](../playbooks/multilingual-seo.md)).

## Why duplicates cost you

Google clusters near-identical pages and picks one canonical; the rest
are not shown. The harm is diluted links, wasted crawling and the wrong
URL ranking, not a "penalty". Detect: the Page indexing statuses
"Duplicate without user-selected canonical" and "Duplicate, Google
chose different canonical than user" [S17], and crawl clusters by
title, H1 or content hash.

## Decision table for a duplicate URL

- The duplicate has no reason to exist: 301 to the main URL. [S4]
- It must exist for users (print view, tracking parameter, sort order):
  `rel=canonical` to the main URL, and keep it out of internal links.
  [S4]
- It is a file such as a PDF copy: canonical in the HTTP header. [S4]
- It is a language version: not a duplicate; use hreflang. [S11]
- It is a URL space of near-infinite combinations: block in robots.txt
  (see facets below). [S10]

Pick one canonical method per page: either the link element or the
header, not both. [S4]

## Common duplicate sources, with the check for each

- Protocol and host variants (http/https, www/non-www): one redirect
  rule to a single version; check all four combinations return the
  canonical in one hop. [S12]
- Trailing slash and case: URLs are case sensitive, pick one case and
  redirect the rest. [judgment]
- Session and tracking parameters: strip them from internal links;
  canonical to the clean URL. [judgment]
- Printer, AMP-style or mobile copies: canonical to the main version.
- Product variants (colour, size) with separate URLs: see
  [store SEO](../playbooks/store-seo.md).
- Boilerplate-heavy pages (service pages that differ only by suburb
  name): treat as doorway risk, see [link and spam](link-quality-spam.md).

## Pagination

- Google does not use `rel=next` or `rel=prev`. [S9]
- Each page of a list has its own crawlable URL (`?page=2` or `/page/2/`)
  linked by `<a href>`; do not use fragments or scroll-only loading. [S9]
- Each page gets its own self-referencing canonical; canonicalising all
  pages to page 1 hides products on later pages. [S9]
- Infinite scroll needs paginated URLs underneath, or items beyond the
  first screen are not found. [S9]
- Rule: titles on page 2 and beyond add "Page 2" and carry no unique
  commercial copy; keep the intro text on page 1 only [judgment].

## Faceted navigation

Facets (filters by colour, price, roast level, brand) can create a nearly
infinite set of URLs that slow discovery of new pages. [S10]

Decide per facet with this rule [judgment]:

1. Does a real search demand exist for the combination (for example
   "light roast coffee beans UAE")? Check volume and the results page.
2. If yes: make it an indexable landing page with a clean URL, a unique
   title and H1, its own copy, self-canonical, listed in the sitemap, and
   linked from the parent category.
3. If no: keep it out. The most effective long-term option is to disallow
   the filter parameters in robots.txt; canonicals and nofollow are
   weaker. [S10]
4. Either way: use `&` as the parameter separator, keep a consistent
   filter order, and return a 404 for empty or impossible combinations
   rather than redirecting them to a generic error page. [S10]

Wrong move: blocking filter URLs in robots.txt and also adding noindex
to them: the noindex is never read. [S16]

## Worked mini-example

A coffee store has 120 products and 9 filter attributes; the crawl shows
38,000 parameter URLs, 85 per cent of them 200-status. Keyword research
shows demand for three combinations (roast level plus origin). Plan:
create three clean landing URLs, disallow the parameter patterns in
robots.txt, update internal links to clean URLs only, and re-crawl at 4
weeks to confirm the parameter count linked internally is zero. Expected
signal: the "Crawled - currently not indexed" count falls over the
following 4 to 8 weeks [judgment].
