# Framework: duplicates, pagination and faceted navigation

Verified: 2026-12-14.

Use when: two or more URLs show the same or near-same content; a store
or directory filters by attribute; lists run over several pages.
Not for: translated pages (those are alternates, see
[multilingual](../playbooks/multilingual-seo.md)).

## Why duplicates cost you

Google clusters near-identical pages and picks one canonical; the rest
are not shown. The harm is diluted links, wasted crawling and the wrong
URL ranking, not a "penalty". Detect: the Page indexing statuses
"Duplicate without user-selected canonical" and "Duplicate, Google
chose different canonical than user" [S14000], and crawl clusters by
title, H1 or content hash.

## Decision table for a duplicate URL

- The duplicate has no reason to exist: 301 to the main URL. [S14020]
- It must exist for users (print view, tracking parameter, sort order):
  `rel=canonical` to the main URL, and keep it out of internal links.
  [S14020]
- It is a file such as a PDF copy: canonical in the HTTP header. [S14020]
- It is a language version: not a duplicate; use hreflang. [S12200]
- It is a URL space of near-infinite combinations: block in robots.txt
  (see facets below). [S14021]

Pick one canonical URL per page and signal it the same way everywhere:
Google reads a redirect and `rel="canonical"` as strong signals and
sitemap inclusion as a weak one, and says not to name different URLs
for one page with different methods (for example one URL in the
sitemap, another in the link element). [S14020]

## Common duplicate sources, with the check for each

- Protocol and host variants (http/https, www/non-www): one redirect
  rule to a single version; check all four combinations return the
  canonical in one hop. [S12207]
- Trailing slash and case: URLs are case sensitive, pick one case and
  redirect the rest. [S17045]
- Session and tracking parameters: strip them from internal links;
  canonical to the clean URL. [S17045]
- Printer, AMP-style or mobile copies: canonical to the main version.
- Product variants (colour, size) with separate URLs: see
  [store SEO](../playbooks/store-seo.md).
- Boilerplate-heavy pages (service pages that differ only by suburb
  name): treat as doorway risk, see [link and spam](link-quality-spam.md).

## Pagination

- Google does not use `rel=next` or `rel=prev`. [S9502]
- Each page of a list has its own crawlable URL (`?page=2` or `/page/2/`)
  linked by `<a href>`; do not use fragments or scroll-only loading. [S9502]
- Each page gets its own self-referencing canonical; canonicalising all
  pages to page 1 hides products on later pages. [S9502]
- Infinite scroll needs paginated URLs underneath, or items beyond the
  first screen are not found. [S9502]
- Rule: titles on page 2 and beyond add "Page 2" and carry no unique
  commercial copy; keep the intro text on page 1 only [judgment].

## Faceted navigation

Facets (filters by colour, price, roast level, brand) can create a nearly
infinite set of URLs that slow discovery of new pages. [S14021]

Decide per facet with this rule [judgment]:

1. Does a real search demand exist for the combination (for example
   "light roast coffee beans UAE")? Check volume and the results page.
2. If yes: make it an indexable landing page with a clean URL, a unique
   title and H1, its own copy, self-canonical, listed in the sitemap, and
   linked from the parent category.
3. If no: keep it out. The most effective long-term option is to disallow
   the filter parameters in robots.txt; canonicals and nofollow are
   weaker. [S14021]
4. Either way: use `&` as the parameter separator, keep a consistent
   filter order, and return a 404 for empty or impossible combinations
   rather than redirecting them to a generic error page. [S14021]

Wrong move: blocking filter URLs in robots.txt and also adding noindex
to them: the noindex is never read. [S14026]


## Settings read from Google, 2026-12-14

- Canonical signals, strongest first: a redirect and `rel="canonical"`
  are strong; sitemap inclusion is weak; methods stack, and none is
  required, since Google picks a canonical itself [S14020].
- Do not use robots.txt for canonicalisation (disallowed URLs can
  still be indexed without content); do not use the Removals tool for
  it (it hides every version); do not give different canonicals by
  different methods for one page; fragments are not supported;
  put a self-referencing canonical on the canonical page [S14020].
- Facets: to keep them out, disallow with robots.txt and allow only
  the item pages and one unfiltered listing; fragments have no
  effect on crawling; `rel="canonical"` to the unfiltered URL may cut
  crawl of the variants over time; `nofollow` only works if every
  anchor to that URL has it [S14021].
- Facets you want indexed need clean URLs, a consistent filter order,
  `&` separators, and 404 for empty combinations [S14021].

## Advanced methods

1. Cluster by hash. Crawl, hash the main text, group URLs; clusters
   of 3 or more with different URLs are the duplicate work list.
2. Signal conflict test. For 20 URLs per template, list redirect,
   canonical, sitemap, internal links and hreflang; a canonical that
   disagrees with the sitemap or internal links explains
   "Google chose different canonical".
3. Parameter inventory. Count URLs per parameter from logs and the
   crawl; rank parameters by Googlebot hits; block the top wasteful
   ones first.
4. Landing-page gate for facets: demand check, unique copy,
   product count of at least a few items, stable inventory; a facet
   that fails stays blocked.
5. Faceted rollout order: block the sprawl, build the three to five
   landing pages, fix internal links, then re-crawl; never the
   reverse.
6. Self-check after a change: sample 50 variant URLs and confirm the
   canonical, status and robots rule match the design.

## Choosing

- Brief: shop with 38,000 parameter URLs. Disallow patterns, a few
  landing pages, clean internal links. Why not canonicals alone: crawl
  still wasted [S14021].
- Brief: duplicate across http, https, www. One redirect rule. Why not
  canonicals alone: a redirect is the stronger signal.
- Brief: print or tracking variants. Canonical to main; strip from
  internal links.
- Brief: a directory with sort orders. Canonical to the default sort;
  block sort parameters.
- Brief: multilingual twins. Hreflang, not canonical to one language.

## More traps

- A canonical to a URL that redirects or is noindexed.
- Disallow plus noindex on the same URL: the noindex is never read.
- Using fragment filters and expecting indexable landing pages.

## Worked mini-example

A coffee store has 120 products and 9 filter attributes; the crawl shows
38,000 parameter URLs, 85 per cent of them 200-status. Keyword research
shows demand for three combinations (roast level plus origin). Plan:
create three clean landing URLs, disallow the parameter patterns in
robots.txt, update internal links to clean URLs only, and re-crawl at 4
weeks to confirm the parameter count linked internally is zero. Expected
signal: the "Crawled - currently not indexed" count falls over the
following 4 to 8 weeks [judgment].
