# Framework: the HTML and CSS a specialist reads and writes

Verified: 2026-12-14.

Use when: reading a template, writing exact change instructions for the
web-developer, or checking rendered output. Not for: editing a live site; every
edit is released by the client (release level, LEDGER 4a) ([acting
alone](../SKILL.md)).

## What to read in the source

- `<head>`: `<title>`, meta description, `<link rel="canonical">`,
  `<meta name="robots">`, hreflang `<link rel="alternate">`, viewport,
  preloads. Put the canonical and robots tags in the source HTML:
  Google discourages JavaScript-set canonicals, which can be missed.
  [S4][S6]
- `<html lang="en">` or `lang="ar" dir="rtl"`: set for users and
  accessibility; Google does not use it to detect page language. [S11]
- Headings: one `<h1>`, then `<h2>` and `<h3>` in order; style with CSS,
  not by picking a tag for its size [judgment].
- Links: `<a href="...">` with real URLs. A `<div onclick>` or a
  fragment-only link is not a crawlable link. [S6]
- Images: `<img src alt width height loading>`; `srcset` and `<picture>`
  for responsive images, with a plain `src` fallback [S55].
- Structured data: `<script type="application/ld+json">` blocks.
- Robots in headers: `X-Robots-Tag` and `Link` headers are visible in a
  crawler or browser network panel. [S16]

## Reading rendered HTML

View source shows what the server sent; the inspector or the URL
inspection tool shows the rendered DOM. Compare: if the title, main text
or links appear only after scripts run, the page depends on rendering
([crawl and render](crawl-render-index.md)). [S6]

## CSS that matters to SEO

- Hidden text: `display:none` on content you want indexed is risky;
  accordions and tabs are fine when users can open them, but
  keyword-stuffed hidden text breaks the spam policy. [S26]
- Layout shift: images and embeds without `width`, `height` or
  `aspect-ratio`; late-loaded fonts; banners injected above content
  ([Core Web Vitals](core-web-vitals.md)). [S24]
- Render-blocking: large CSS in the head delays LCP; inline critical
  styles and defer the rest [judgment].
- Right-to-left: `dir="rtl"`, logical properties (`margin-inline-start`)
  and mirrored icons; test Arabic titles and buttons in the browser.
- Mobile: no horizontal scroll, tap targets spaced, text readable without
  zoom [judgment].

## Writing a change instruction

Give selector or template file, current code, new code, and the check:

```html
<!-- Before -->
<title>Whole Bean Coffee</title>
<!-- After -->
<title>Fresh Roasted Whole Bean Coffee UAE | Rimal</title>
```

Done when the developer can apply it without a call and you can verify
it in the rendered HTML.

## Checks you run yourself

`web_fetch` for the raw response, `site_look` for the rendered page and
`site_speed` for load and layout figures
([tools](../tools.md)). A browser inspector, a crawler and the URL
Inspection tool are not yours: ask the web-developer for that output.
Never paste untested code into a live theme.


## Settings read from Google, 2026-12-14

- Robots meta and `X-Robots-Tag` rules are case-insensitive, may be
  combined in one comma list or several tags, and other engines may
  not treat them the same: `noindex`, `nofollow`, `none` (both),
  `nosnippet`, `max-snippet:n`, `max-image-preview`,
  `max-video-preview`, `unavailable_after`, `indexifembedded` (only
  with `noindex`) [S14026].
- `nosnippet` and `max-snippet` apply to web search, Images, Discover,
  AI Overviews and AI Mode, and limit direct use of the content as
  input for the AI features; `data-nosnippet` hides one section; if
  `max-snippet:50` and `nosnippet` both appear, `nosnippet` applies
  [S14026].
- Canonical via JavaScript: HTML is the best place. If you must use
  script, set it to the same value as the HTML, never a different URL;
  where no HTML canonical exists, script may add it [S14027].

## Advanced methods

1. Head diff. Save the raw and rendered `<head>` for each template and
   diff them; any change to title, canonical, robots or hreflang
   after rendering is a defect.
2. Header audit. Ask the web-developer for `curl -I` output on five URLs
   per template and read `X-Robots-Tag`, `Link`, cache and content type;
   PDFs and images are controlled only by headers.
3. Rule stack check. List every robots rule on a URL (robots.txt, meta,
   header); the most restrictive path wins, so a stray header can undo
   a clean page.
4. Instruction format. Each change request lists file, selector,
   before, after, the verify command and the expected output.
5. Logical CSS for RTL. Ask for `margin-inline-*` and `text-align:
   start` so one stylesheet serves both directions.
6. Print the check. For each change keep a before and after of the
   rendered snippet in the ticket.

## Choosing

- Brief: a CMS where you cannot edit templates. Ask for the CMS
  setting, not code; why not a hand edit that the next update
  overwrites.
- Brief: SPA that sets titles by script. Ask for server-rendered head
  tags; compare raw and rendered. Why not trusting the browser tab.
- Brief: a PDF to keep out of results. Use an `X-Robots-Tag` header;
  a meta tag cannot be put in a PDF.
- Brief: a premium page that should not feed AI answers. `nosnippet`
  or `max-snippet`, knowing it also removes the snippet in Search.

## Failure modes

- Asking for "add an H1" without saying which text. Detect: the developer
  replies with questions.
- A fix that changes visible design the client has not approved.
- Canonical set by script after load. Detect: raw and rendered differ.
