# Framework: crawling, rendering and indexing

Verified: 2026-12-06 (Google Search Central pages cited).

Use when: auditing why pages are not found, not indexed or indexed
wrongly; specifying robots, sitemap, canonical and status-code changes.
Not for: ranking questions on pages that are already indexed correctly.

## The pipeline, and where each failure lives

Discovery (links, sitemaps) leads to crawling (fetch, bound by robots
rules and server health), then rendering (JavaScript executed), then
indexing (canonical chosen, content stored), then ranking. A page can
fail at any stage; diagnose in that order and stop at the first failure.

## Robots rules

- robots.txt controls fetching, not indexing. A blocked URL can still be
  indexed from links, without a description. [S46][S17]
- Never rely on noindex inside a blocked page: Google cannot fetch the
  page, so it never sees the tag. Unblock first, then noindex. [S16]
- The file is read up to 500 KiB; the rest is ignored. [S2]
- Supported fields: user-agent, allow, disallow, sitemap. Crawl-delay is
  not supported by Google. [S2]
- When rules overlap, the longest matching path wins; on a tie the less
  restrictive rule wins. [S2]
- A 5xx or 429 on robots.txt halts crawling for about 12 hours, then the
  last good copy is used for up to 30 days. A 4xx (not 429) means "no
  restrictions". So a robots.txt that errors can open the site to crawl
  of everything, or stop it. [S2]
- Each subdomain, protocol and port needs its own file. [S2]
- Do not block CSS or JavaScript the page needs to render. [S46]

Rule: block in robots.txt only what wastes crawling (internal search,
filter combinations, cart); use noindex or removal for what must not
appear in results; use authentication for what must stay private.

## Meta robots and headers

- `noindex`, `nofollow`, `nosnippet`, `max-snippet:N`,
  `max-image-preview`, `unavailable_after` are honoured; `noarchive` and
  `nocache` are ignored. The `X-Robots-Tag` header carries the same
  rules and suits PDFs. [S16]
- `nosnippet` also keeps text from use in AI Overviews and AI Mode;
  weigh that cost before applying it site-wide. [S16]
- When two rules conflict, the more restrictive wins. [S16]

## Sitemaps

- Limit: 50,000 URLs or 50 MB uncompressed per file; use a sitemap index
  beyond that. [S3]
- Google ignores `priority` and `changefreq`; `lastmod` is used only if
  it is consistently accurate, so set it to real content changes. [S3]
- List only canonical, indexable, 200-status URLs. A sitemap full of
  redirected or noindexed URLs teaches Google to distrust the file.
- Submit it in Search Console and reference it in robots.txt. [S3]

## Canonicals and duplicates

- Signals ranked: redirects and `rel=canonical` strong; sitemap
  inclusion weak. Combine signals so they agree. [S4]
- Self-referencing canonicals on every indexable page; absolute URLs;
  in the head, in the source HTML, not injected by JavaScript. [S4]
- Never canonicalise with robots.txt or noindex; never canonicalise
  paginated pages all to page 1. [S4][S9]
- Google can ignore your canonical: the report status "Duplicate, Google
  chose different canonical than user" tells you. Fix the conflicting
  signals (internal links, redirects, hreflang) rather than repeating the
  tag. [S4][S17]

## Status codes

- 301 or 308 for permanent moves (strong signal); 302 or 307 weak. [S5]
- Googlebot follows up to 10 redirect hops; keep chains to one. [S5][S12]
- 404 or 410 for removed pages with no replacement; both drop the URL
  over time. A page that says "not found" but returns 200 is a soft 404
  and wastes crawling. [S5][S8]
- 5xx slows crawling; persistent 502 or 503 removes URLs from the index.
  401 and 403 are not ways to limit crawl rate. [S5]

## JavaScript rendering

- Googlebot crawls, queues 200-status pages for rendering in headless
  Chromium, then indexes the rendered result. [S6]
- Links must be `<a href>` elements; fragment URLs (`#/path`) are not
  reliable. [S6]
- Server-side rendering, static rendering or hydration are recommended;
  dynamic rendering is "a workaround and not a recommended solution". [S47]
- Test: compare raw HTML and rendered HTML in a crawler (both modes);
  differences in title, canonical, links or main text are findings.
- Not every other crawler executes JavaScript, which matters for other
  engines and assistants ([other engines](other-engines.md)). [S6]
- JS rendering and soft-404 checks on a client-rendered site are in
  web-developer frameworks/headless-and-spa.md.

## Size limits

Googlebot reads the first 2 MB of an HTML file and each resource has its
own 2 MB limit on uncompressed data; text after the cut is not indexed.
Rare for ordinary pages; check inline scripts and giant data blobs. [S15]

## Crawl budget

- Only large sites need to manage it: about 1 million pages changing
  weekly, or 10,000 pages changing daily, or a large "Discovered -
  currently not indexed" count. [S8]
- Capacity rises with fast, stable responses and falls with slow
  responses and 5xx. [S8]
- Levers: consolidate duplicates, block valueless URL spaces in
  robots.txt, keep `lastmod` honest, return 404 or 410 for removed
  pages, cut redirect chains. [S8]
- Wrong move: reporting a "crawl budget problem" on a 300-page clinic
  site. Its problem is quality or links, not budget.

## Reading the indexing report

- "Discovered - currently not indexed": found, not yet crawled. "Crawled -
  currently not indexed": crawled and judged not worth indexing. The
  second is a quality or duplication signal, the first often a capacity,
  link-depth or low-priority signal. [S17]
- Group by status, then by URL type (template); fix by template.
- "Indexed, though blocked by robots.txt" is a warning to resolve: decide
  whether the page should be indexed, then fix either the block or the
  index state. [S17]

## Worked mini-example

A Dubai clinic site shows 40 of 160 URLs as "Crawled - currently not
indexed". Sample shows doctor bio pages with 90-word text and no
internal links except the footer. Cause: thin, orphaned templates. Fix:
add a 400-word expert profile (doctor-reviewed), link from each service
page the doctor performs, then request inspection of five pages and
recheck the report in 4 weeks. Not the fix: resubmitting the sitemap.

## Removing indexed URLs: noindex, not robots

To remove a URL from the index, Google must fetch it and see the signal.
A `Disallow` stops the fetch, so a `noindex`, a 410 or a canonical on
that URL is never read, and the URL can stay indexed with no snippet.
[S16][S145] Use, in order: a 404 or 410 for pages that are gone; a
`noindex` (meta tag or `X-Robots-Tag`) for pages that exist and should
not be indexed; a login for private pages; the Removals tool as a
stopgap of about 6 months. [S145] Add a `Disallow` last, once the
`noindex` has been seen and the pages have fallen from the index. `noindex`
does not save crawl: Google still fetches to read it, so expect crawl to
fall slowly over weeks. [S110]

## The Indexing API is not for ordinary pages

The Indexing API accepts only pages with `JobPosting` markup or a
`BroadcastEvent` inside a `VideoObject` (livestreams). It is not for
listings, products or articles, and using it that way is outside
Google's guidance. [S143] The default quota is 200 publish requests a
day per project, with 180 metadata reads and 380 requests a minute. [S144]
A listing site's supported alternatives are clean sitemaps with an honest
`lastmod`, strong internal links to new items, fast responses, and
status codes that tell the truth. [S3][S110] Refuse the API for a
marketplace and say why.
