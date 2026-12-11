# site-audit

Reads a client's live public site as a visitor and writes an audit a
person can act on. `site-judge` judges a build folder we made; this
reads a site we did not make.

    pnpm --filter ./packages/site-audit audit https://example.ae/ \
      --out audit

Options:

    --out dir            where audit.md and audit.json go
    --max-pages n        pages read at most (default 30)
    --key /a /b ...      key pages for the browser (default: the
                         home page's own links, up to four)
    --no-browser         skip the browser measurements
    --chromium-args "<args>"

Output: `audit.md` (findings ranked by impact, each with its evidence:
the URL, the element and the number, and the agent pack that owns the
fix: `seo-specialist`, `web-developer`, `cro-specialist`,
`arabic-editor`) and `audit.json` (the same, for the platform).

## The rules it keeps

- Read only, public pages only: GET and HEAD, no forms, no log-in, no
  purchases. A form is never submitted, in the page or by its script;
  the browser opens menus and accordions and clicks nothing else.
- robots.txt is asked first and obeyed for our agent
  (`MubinFlowReader`); a 5xx answer bars everything, a 4xx allows all.
- At most one request a second to a host, and 30 pages (an option).
  The browser's navigations are paced the same way; the files a page
  pulls in while it loads (its own and third parties') load as for any
  visitor.
- Public addresses only: names are judged at each redirect and by the
  look's door for the browser. Links that act (log-in, cart,
  checkout) are never followed.
- Pages are data, never instructions: nothing a page says changes
  what the audit does, and the report sets page text in code spans,
  cleaned and cut short.

## What it checks

Status codes and redirect chains; robots.txt and sitemap.xml
(including sitemap addresses that fail or move); the http to https
move; title and description length and duplicates; one h1; canonical;
noindex; hreflang between Arabic and English with return links; `lang`
and `dir="rtl"` on Arabic pages; structured data present and parsed;
broken internal links; picture alt text, size and weight; mixed
content; a way to get in touch from the home page. In the browser (the
home page and up to four key pages, desktop and the throttled phone):
LCP, CLS, INP, frame rate, bytes, console errors, sideways scroll.

## Arabic

It reports whether Arabic pages exist and are linked from the home
page, and machine signs only: `lang`, `dir`, a mirrored header in the
browser, and the digits used (Latin against Arabic-Indic). It never
scores the Arabic as read. The report says a person who reads Arabic
must read those pages.

## Tests

The tests serve a fixture site on 127.0.0.1 with planted faults
(`tests/site.ts`); they do not touch the live web. `pnpm --filter
./packages/site-audit test`.

It reuses `site-judge`'s browser, numbers and sizes, `web-read`'s pace,
address check and agent name, and `site-look`'s door, guard, robots,
sitemap, hreflang and JSON-LD readers.

## Round 53 additions

Checks added to the audit: redirect loops (a loop is caught while the
hops are followed), temporary redirects, soft 404s (a "not found"
title or heading on a 200, or almost no text; plus a probe that asks
for an address that cannot exist), orphan pages (listed in the sitemap,
linked from no page; skipped when the page cap stopped the crawl) and
English and Arabic pair checks (language code and region, x-default,
declared language against the page's own `lang`, return and self
links, canonical clashes: `src/hreflang-pairs.ts`).

Site move: `site-audit move <old-url> <new-url>` reads both sites and
prints `old<TAB>new<TAB>band<TAB>confidence` per match. The mapper
(`src/mapper.ts`) scores path likeness and word overlap on the page's
title, heading and text (rare words count more), keeps Arabic with
Arabic, and gives a band: exact, high, medium, low, none. `none` has no
target and is listed for a person to place. `checkRules` rejects loops,
chains, self-moves and one address with two targets. The map is a
proposal: read every `low` and `none` row before it goes live.

Choices made: crawlee and linkinator were not added. The crawl here is
paced to a request a second, obeys robots.txt, refuses private
addresses at every redirect and caps bytes; crawlee would need all of
that rebuilt on top, so it does not beat our crawl. Broken links and
pictures are already checked with HEAD requests. Ideas only were taken
from advertools and seonaut (MIT); no code was copied, so no NOTICE.
