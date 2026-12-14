# Screaming Frog configuration reference

Use when setting up a desktop crawl of a client site, extracting custom
fields (schema, prices, `og:image`), comparing two crawls, or deciding
if the free tool is enough. Crawl settings and limits are also in
[crawl audit settings](../../playbooks/crawl-audit-settings.md); this
file holds the configuration recipes.

Verified: 2026-12-14. Not run here: the tool is a desktop program with
a licence; the vendor's user guide returned no readable text to this
session, so settings below are from the pack's earlier tool notes and
the author's knowledge [judgment]. Check each menu on the version in
hand. The licence beyond the free 500 URLs needs the owner.

Decision rule: set the crawl to answer one question, with a stated
scope, then export; do not crawl everything with default settings.

Map: set-up from "Before the crawl"; modes from "Modes"; extraction from
"Custom extraction"; reports from "Read"; compare from "Compare";
choice from "Choosing".

## Before the crawl

1. Question and scope: one sentence (for example "which category pages
   have no indexable products linked").
2. Permission and window: agreed with the client; speed set low
   (about 2 to 5 threads) on shared hosting [judgment].
3. Robots: respect robots.txt unless the owner agrees otherwise; never
   ignore it on a live site without a reason.
4. Storage and memory: use database storage for large sites; the free
   version stops at 500 URLs.
5. User agent: one test as a smartphone Googlebot string to compare with
   desktop ([mobile parity](mobile-first-parity.md)).

## Modes

- Spider: follows links from a start URL; shows what a crawler finds by
  links, and orphan pages are missed.
- List: crawls a given URL list; use for sitemaps, redirect maps and
  migration checks.
- Configuration choices: crawl all subdomains only if in scope; include
  or exclude URL patterns with regular expressions (case sensitive, as
  URLs are [S9503]); limit depth; follow `nofollow` only when testing.
- JavaScript rendering: switch on only when the raw HTML lacks content;
  compare raw and rendered ([JavaScript
  diagnostics](../../playbooks/javascript-rendering-diagnostics.md)).

## Custom extraction

Use XPath, CSS path or regular expression to pull fields into columns.

| Field | Method | Example |
|---|---|---|
| `og:image` | XPath | `//meta[@property='og:image']/@content` |
| Canonical | XPath | `//link[@rel='canonical']/@href` |
| JSON-LD types | regex | `"@type"\s*:\s*"([^"]+)"` |
| Price text | CSS path | `.price` |
| hreflang values | XPath | `//link[@rel='alternate']/@hreflang` |

Test each extractor on three pages first. Extraction reads the HTML you
told it to read (raw or rendered).

## Read

- Tabs to read first: response codes (4xx, 5xx, 3xx), indexability,
  titles, canonicals, directives, hreflang, images, structured data
  validation.
- Filter "non-indexable with inlinks" to find linked pages that are
  blocked or noindex.
- Redirect chains: export the chain report; fix to a single hop.
- Crawl depth and inlinks: find pages deeper than 3 clicks.

## Compare

Save a crawl before and after a release; compare the two to see changed
titles, canonicals and status codes. This is the change-set test (see
the [change-set review](../../checklists/change-set-review.md)).

Trap: reading the free 500-URL crawl of a 6,000-page store as the whole
site.

## Choosing

- Desktop crawler: fits sites under about 100,000 URLs and one analyst;
  does not fit a continuous cloud monitor.
- `tools/web.mjs crawl`: fits a few pages; does not fit full audits.
- Cloud crawler (paid, needs the owner): fits large, scheduled crawls;
  does not fit one-off small sites.
- Search Console only: fits indexing facts; does not show links or
  missing tags by itself.
