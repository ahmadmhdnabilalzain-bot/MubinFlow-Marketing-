# Image, font and script recipes, with image search

Use when pages are heavy with images, Arabic fonts shift the layout,
third-party scripts slow the page, or the client wants image search
traffic. Core Web Vitals method is in
[core-web-vitals](../../frameworks/core-web-vitals.md); here are the
recipes.

Verified: 2026-12-14.

Decision rule: ship the smallest image that looks right, load the font
without moving the text, and load a script only if its job is worth its
cost.

Map: images from "Images"; image search from "Image search"; fonts from
"Fonts"; scripts from "Scripts"; choice from "Choosing".

## Images

- Use `<img src>` (also inside `<picture>`); Google does not index CSS
  background images. [S9504]
- Formats Google supports in `img`: BMP, GIF, JPEG, PNG, WebP, SVG,
  AVIF; make the extension match the file type. [S9504]
- Responsive: `srcset` and `sizes` with a `src` fallback; in `<picture>`
  an `<img src alt>` fallback is required. [S9504]
- Set `width` and `height` so the browser reserves space (layout shift).
- Hero image: do not lazy-load the largest image above the fold
  [judgment]; lazy-load the rest. Primary content must not wait for a
  user action to load. [S9505]
- Starting point: JPEG or WebP at about 1600 px for a hero, 800 px for
  cards [judgment]; depart for retina product zoom.

## Image search

- Landing page matters: text near the image, captions, title, the page
  topic. [S9504]
- Filename short and descriptive; translate filenames for Arabic pages,
  keeping percent-encoding rules. [S9504]
- Alt text: useful, specific, no stuffing. [S9504] Write the Arabic alt in
  Arabic.
- Preferred image: `og:image` or `primaryImageOfPage`; avoid logos,
  text-heavy and extreme-ratio images. [S9504]
- Image sitemap lists images and may include other domains, so a CDN
  works; verify the CDN host in Search Console. [S9504]
- Use the same image URL across pages so Google can cache it. [S9504]
- Structured data with `image` makes a badge in Google Images possible.
  [S9504]

## Fonts

- `font-display` sets block and swap periods: `swap` shows fallback text
  at once and swaps whenever the font arrives; `optional` has a very
  small block period and no swap period; `fallback` swaps only within a
  short window. [S9509]
- Layout shift comes from the swap. `link rel=preload` with
  `font-display: optional` is the most effective way to avoid layout
  jank. [S9510]
- Arabic web fonts are large; subset to the glyphs used, serve WOFF2,
  and choose a system fallback with similar metrics [judgment].
- Recipe: self-host, preload only the one or two faces used above the
  fold, `font-display: swap` for body if the brand font must appear,
  `optional` where layout stability beats brand fidelity.

## Scripts

- List every script by owner, size and job (tag manager, chat, maps,
  consent). Remove any with no named owner.
- `defer` or load after interaction for chat and widgets; load maps on
  click.
- Ask the web-developer to test with the browser's throttle and
  request-blocking to see the cost of each script
  ([DevTools workflow](devtools-rich-results-workflow.md)).

Trap: inlining big images as data URIs; this inflates the page. [S9504]

## Choosing

- `font-display: swap`: fits brand-critical headlines; does not fit
  pages where shift hurts (forms, long text).
- `optional` plus preload: fits stable layout and speed; does not fit
  a logo-type headline that must show the brand face.
- WebP or AVIF with fallback: fits photo-heavy sites; does not fit
  clients whose tools cannot export them (use optimised JPEG).
- Image sitemap: fits image-led sites or CDN hosts; does not fit a
  five-page site where `<img>` tags are found anyway.
