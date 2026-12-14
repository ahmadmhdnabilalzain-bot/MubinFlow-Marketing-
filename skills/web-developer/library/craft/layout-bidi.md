# Bidi and RTL: Latin names inside Arabic

Verified: 2026-12-14

## Technique

Wrap every Latin run (brand, acronym, price, phone number) in an
isolate, and set direction on the document, not on pieces. The
page lives in `lab/craft-layout/7-rtl.html` and every other demo loads
with `?lang=ar`.

## The failure

Plain text, `خدمات SEO و GEO لـ Google Ads` renders with the neutral
words (و, لـ, brackets) pulled into the wrong run: "SEO and GEO" turns
into "GEO and SEO" order, brackets flip, `2026` lands after its word.
Builds garbled "SEO and GEO" this way.

## Fix

```html
<html lang="ar" dir="rtl">
<p>خدمات <bdi dir="ltr">SEO</bdi> و <bdi dir="ltr">GEO</bdi> لـ
<bdi dir="ltr">Google Ads</bdi></p>
<p><bdi dir="auto">Al Noor Bakery</bdi>: ٤٫٨ من ٥</p>
```
```css
.ltr { direction: ltr; unicode-bidi: isolate; }
bdi { unicode-bidi: isolate; }
```
- Known Latin: `<bdi dir="ltr">`.
- Text from data or users (name, review): `<bdi dir="auto">`; the
  browser reads the first strong letter.
- Never use `unicode-bidi: bidi-override` on content.
- Prices: `<bdi dir="ltr">AED 1,614.40</bdi>`; phones likewise.

Inserting values from data: build nodes with `createElement` and
`textContent`, or let the server escape them. Never put URL or user
input into HTML strings; use DOM APIs or `textContent`. [judgment]

## Type

IBM Plex Sans Arabic 400, 500, 600, 700 (self-hosted, `@fontsource`).
Body 16 px, line height 1.75, `letter-spacing: 0`; display 40 to 80 px,
line height 1.22, weight 700; labels not uppercased. Lab values:
display 96 to 80 px max in Arabic, h2 30 to 52. [S39210]

## Mirroring

- Use logical properties everywhere: `margin-inline-start`,
  `inset-inline-end`, `padding-inline`, `text-align: start`.
- One variable: `[dir='rtl'] { --dir: -1 }`. Arrows: `.mirror {
  transform: scaleX(var(--dir)) }`; slide offsets `calc(4px * var(--dir))`.
- Do not mirror: product screenshots, logos, numerals, media controls,
  code, charts' time axes.
- Sticky columns, rails and tabs mirror by grid order, free.

## Failure prevented

Scrambled acronyms, brackets and prices; spaced Arabic that no longer
joins; arrows that point away from the action.

## Phone

Check at 375 with `?lang=ar`: Arabic lines run 10 to 20 percent taller;
re-run the phone audit (`node scripts/audit-phone.mjs --ar`).

## Sources

[S39210] demos `7-rtl.html`, `src/rtl.css`, `src/i18n.js`. The HTML
`bdi` element and `unicode-bidi` behaviour are [unverified] against the
specification pages; the lab run in Chromium is the evidence.
