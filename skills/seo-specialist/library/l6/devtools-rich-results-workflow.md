# DevTools and Rich Results workflow

Use when checking a page by hand: what the crawler gets, which scripts
slow it, whether markup is valid and eligible, and what Google saw.

Verified: 2026-12-14. Header and source checks run with `curl` (see
"Run"); the Rich Results Test and DevTools are browser tools whose
panels were read from vendor pages, not run in this session.

Decision rule: check the raw HTML first, then the rendered page, then
the markup, then Google's own view of the URL; stop at the first stage
that shows the fault.

Map: five stages from "Workflow"; DevTools panels from "Panels"; run
from "Run"; choice from "Choosing".

## Workflow

You have `web_fetch` and `site_look`; DevTools, `curl` and the testers are
the web-developer's to run for you.

1. Raw HTML: `web_fetch` (or their `curl`) for title, canonical, robots meta,
   headings, main text, links, `og:image`. If the text is missing here,
   it needs script to appear; see
   [JavaScript
   diagnostics](../../playbooks/javascript-rendering-diagnostics.md).
2. Rendered DOM: DevTools Elements shows the page after scripts run.
3. Network: status codes, redirects, headers, blocked resources.
4. Markup: Rich Results Test on the URL or the code; follow Google's
   guidelines and fix errors before warnings. [S9512]
5. Google's view: URL Inspection shows the indexed version and a live
   test, with rendered HTML and resource errors. [S9517]

## Panels

From Chrome's Network reference [S9513] and general practice:

- Network: reload with the cache disabled; filter Doc, JS, Img, Font;
  read the request's headers and response.
- Throttling: set a slow connection and a mid-range phone profile to
  feel what a customer on mobile data gets [judgment].
- Request blocking: block one script or font to see the cost.
- Elements and Console: errors that stop markup or menus from loading.
- Lighthouse and Performance: for Core Web Vitals work (see
  [Core Web Vitals](../../frameworks/core-web-vitals.md)).
- Device mode: view the phone page, then compare its source with the
  desktop ([mobile parity](mobile-first-parity.md)).

## Rich Results Test

- Paste a URL for the live page or code for a draft. [S9512]
- Reads: detected types, eligibility, errors (block rich results),
  warnings (optional fields).
- Eligibility is not a promise of display. [S9512]
- Then check the markup matches visible content (see
  [structured data](../../frameworks/structured-data.md)).

## Run

```
curl -s https://example.com/ | head -60
curl -sI https://example.com/page/ | head -15
```

Raw HTML and headers; compare with the DevTools Elements view for the
same URL. Record: status, canonical, robots, main text present yes or
no, markup types present.

Trap: trusting the rendered DOM when Google may not have rendered the
page yet; check raw HTML as well.

## Choosing

- `curl` and view source: fit checking what a crawler gets in seconds;
  do not fit rendered-only faults.
- DevTools: fits one page, one fault, speed and scripts; does not fit
  hundreds of pages (crawl).
- Rich Results Test: fits markup before launch; does not show what is
  indexed (use URL Inspection).
- URL Inspection: fits what Google has; does not fit pages you do not
  own in Search Console.
