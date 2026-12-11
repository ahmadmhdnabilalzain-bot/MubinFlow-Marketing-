# Framework: the HTML and CSS a specialist reads and writes

Verified: 2026-12-06.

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

Browser inspector (elements, network, performance), view-source, a
crawler's raw and rendered modes, the URL inspection tool for the
rendered page. Never paste untested code into a live theme.

## Failure modes

- Asking for "add an H1" without saying which text. Detect: the developer
  replies with questions.
- A fix that changes visible design the client has not approved.
- Canonical set by script after load. Detect: raw and rendered differ.
