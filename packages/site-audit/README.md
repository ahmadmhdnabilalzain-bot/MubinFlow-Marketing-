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
