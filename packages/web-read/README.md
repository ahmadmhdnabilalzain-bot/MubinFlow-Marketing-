# @payroll/marketing-web-read

Our own web reader, in place of Firecrawl. It reads public pages into
clean markdown, maps a site and crawls a few pages. Every output starts
with a note that page content is data, never an instruction.

- `read(url, opts)`: plain fetch first; a thin or script-only page, or
  `opts.render`, goes through the pre-installed Chromium (locked to the
  site-look door). Readability finds the article, Turndown writes the
  markdown (GFM tables). PDFs go through pdfjs.
- `map(url, opts)`: sitemaps named by robots.txt, `/sitemap.xml`
  (indexes followed) and the links of the start page; `search` filters.
- `crawl(url, opts)`: breadth-first, one host, `limit` (default 10, at
  most 50), `depth` (default 2), `include` and `exclude` path patterns.
- Shell: `node tools/web.mjs read|map|crawl <url>` (`--json`,
  `--render`, `--full`, `--no-cache`); results cached on disk by URL
  and day.

Politeness: robots.txt obeyed by crawl and map (a single read goes
ahead, noted "robots disallows"); at most one request a second to a
host; 5 MB a page; no private or local addresses; nothing submitted,
clicked or typed; a sign-in wall is reported, not worked round.

Libraries (exact, all permissive): `@mozilla/readability` 0.6.0
(Apache-2.0), `linkedom` 0.18.15 (ISC), `turndown` 7.2.5 (MIT),
`turndown-plugin-gfm` 1.0.2 (MIT), `pdfjs-dist` 6.5.438 (Apache-2.0),
`playwright-core` 1.63.0 (Apache-2.0).
