# Pagination, load more and URL rules: decision table

Use when a list (products, articles, reviews, comments) is split across
pages, when "load more" or infinite scroll is proposed, or when URL
parameters multiply. Arabic slugs are in
[Arabic URL design](arabic-url-design.md).

Verified: 2026-12-14. Run: `scripts/check-url-design.mjs` (see the end).

Decision rule: every item must be reachable by a crawlable link
(`<a href>`) on a page with its own URL; pick the pattern by list size,
then block variants that add no new items.

Map: table from "Pattern table"; rules from "Rules"; variants from
"Sort and filter"; check from "Check"; choice from "Choosing".

## Pattern table

| List size | Pattern | Why |
|---|---|---|
| under about 50 | one page, all items | one URL |
| 50 to thousands | numbered pages, `?page=n` | link per page |
| app-like, any size | load more plus page links | bots follow `href` |
| feeds | infinite scroll, paged URLs behind | else later items are not found |

Google names the three patterns and their costs: pagination gives
position and needs new page loads; load more uses one page but cannot
hold very large lists; infinite scroll risks fatigue and the same limit.
[S9502] The row boundaries are [judgment]; the principle is Google's.

## Rules

1. Link each page to the next with `<a href>`; consider links back to
   the first page. [S9502]
2. Give each page a unique URL, such as `?page=n`; do not use fragments
   (`#page=2`) for page numbers, because Google ignores fragments and
   may not follow the link. [S9502][S9503]
3. Each page has its own canonical; do not canonicalise page 2 to page 1.
   [S9502] Canonical is a signal, not a command. [S9515]
4. Titles and descriptions of paginated pages may be identical; Google
   tries to recognise the sequence. [S9502] A number in the H1 ("page 2")
   helps people [judgment].
5. Google no longer uses `rel="next"` and `rel="prev"`; other engines
   may, so leaving them is harmless. [S9502]
6. Crawlers do not click buttons or trigger scripts that need user
   action, so a "load more" button without a link behind it hides items.
   [S9502] Back it with a sitemap list or real page links. [S9502]
7. Preload or prefetch the next page for speed. [S9502]

## Sort and filter

- `?order=price` returns the same items reordered: block from indexing
  with `noindex`, or from crawling with robots.txt patterns. [S9502]
  Choose noindex when the pages are linked and you want crawling to
  see the tag; choose robots.txt for endless combinations [judgment].
- Additive filters multiply URLs without limit. [S9503] Allow at most a
  small set of indexable filter pages with search demand; all others
  noindex or blocked (see
  [duplicates](../../frameworks/duplicates-facets.md)).
- Use `=` and `&`, commas for several values of one key. [S9503]
- Do not block a URL with robots.txt and expect its `noindex` to be
  seen; the crawler cannot read the page. [S9516]

## Check

Ask the web-developer to run the script on a crawl export of URLs (you
have no shell):

```
node skills/seo-specialist/scripts/check-url-design.mjs urls.json
```

It flags fragment page numbers, underscore words, upper case, raw
non-ASCII characters, deep parameter counts and pages whose canonical
points at page 1. The crawl itself comes from the
[crawler reference](screaming-frog-reference.md).

Own run on 2026-12-14 on five invented URLs: it reported 4 findings
(raw Arabic, underscore, fragment page number, page 3 canonical to the
list) and exit code 1; the encoded Arabic URL passed.

Trap: a "view all" page offered as the fix for a 10,000 item list; it
will not load, and people will not wait.

## Choosing

- Numbered pages: fit catalogues and archives; do not fit a feed with
  no natural end.
- Load more with links beneath: fits mobile shopping where tapping
  beats paging; does not fit a build that cannot output the links.
- Infinite scroll: fits social and media feeds; does not fit shopping
  where people compare and return to a place.
- View all: fits lists under about 50 items; does not fit large ones.
