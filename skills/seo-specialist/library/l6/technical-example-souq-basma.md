# Worked case: Souq Basma (invented), technical brief

Verified: 2026-12-14. The shop and its figures are invented to show
the method.

- Client: online home goods shop, Abu Dhabi, Arabic and English, about
  4,000 products, a CDN in front.
- Route: [technical recipes brief](technical-recipes-brief.md).
- Who: you have no shell, DevTools or phone. The web-developer runs the
  script, traces and crawls; the client's team tests the shares.

## Findings (invented)

| Fault | Evidence | Fix |
|---|---|---|
| Page 2+ canonical to 1 | 140 category rows | own canonical |
| `#page=2` links on phone | crawl, phone agent | `?page=2` links |
| Raw Arabic in canonical | script: 310 errors | encode, redirect |
| Hero 1.8 MB, lazy-loaded | DevTools network | resize, eager |
| Arabic font shifts text | DevTools trace | preload, `optional` |
| Phone menu links on tap | raw HTML lacks them | links in HTML |
| One default `og:image` | crawl extraction | image per template |

## Why not

- Not "view all": 4,000 items will not load.
- Not infinite scroll alone: items past the first screen would not be
  found without paged URLs.
- Not an `m.` site: parity risk with no gain.

## Check after release

Re-crawl, run the script (target 0 errors), compare the two crawls,
read headers on 5 URLs, test five shares in a messaging app.

## Non-expert version

Page numbers, Arabic web addresses, the phone menu and the big picture
were hiding or slowing the shop. We fix them in that order and re-check.
