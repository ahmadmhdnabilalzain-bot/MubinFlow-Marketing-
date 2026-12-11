# TS2 teardown: stripe.com, linear.app (part 1 of 4)

Unit TS2, round 30. Technique study only; nothing here is copied from a
site and nothing describes reproducing a named site's look. Part 2 is
`ts2-b.md` (raycast, vercel, shopify Editions), part 3 `ts2-c.md`
(dropbox brand site, press.stripe, cross-site summary, libraries) and
part 4 `ts2-d.md` (technique catalogue).

## Method and limits (read first)

- Visits: 2026-12-11, Playwright 1.x with the pre-installed Chromium,
  a 1440x900 desktop visit and one 390x844 phone visit with reduced
  motion switched on, per site. At most five loads of a page per site,
  at least two seconds between loads, a slow wheel scroll, no forms,
  no log-ins, no clicks. Pictures stay in the scratch folder.
- Tag `[probe]` = measured in that run. `[judgment]` = my reading.
  "Not found" = cannot be seen from outside.
- Lab numbers come from one cold run on a cloud machine with a fast
  line, no throttling. Treat LCP and CLS as relative, not as field
  data. Sizes are response body bytes (compressed) seen by the
  browser during load plus a scroll of about 6,000 pixels, so images
  below that depth are not counted.
- The phone run is phone viewport plus reduced motion together. I
  could not separate the two without a third visit, so "phone" and
  "reduced motion" findings below are marked where they are mixed.
- Library names come from strings inside loaded scripts, not from
  source maps. A name seen once in a bundle can be a dead branch.
- The Shopify Editions page uses its own scroll; my wheel did not
  move it, so its scroll behaviour is described from code and not seen.

## 1. stripe.com (home page)

### Stack seen
- Next.js (pages router): `__NEXT_DATA__` global, chunks under
  `/_next/static/chunks/`, 73 script tags. [probe]
- Own CDN (`b.stripecdn.com`) for scripts, fonts and images; image
  store `images.stripeassets.com`. [probe]
- Tags: Google Tag Manager, gtag, LinkedIn, Bing, ad-exchange and
  intent-data scripts (about 16 third-party hosts). [probe]
- 89 `hreflang` links: a very wide locale set. [probe]
- No `THREE`, `gsap` or `Lenis` global. Two page chunks (229 KB and
  321 KB) hold shader strings (`gl_Position`, `gl_FragColor`) and a
  `THREE.` substring, but no `WebGLRenderer`, so I do not claim
  three.js; a small in-house GL layer is likelier. [probe]
  [judgment]

### Sections (what the visitor sees, technique, asset)
- Hero
  Technique: Full-bleed animated colour-ribbon backdrop in the hero canvas
    wave__canvas` WebGL2 canvas (1393x761), static `wave-fallback` image
    behind it. The first frame paints from the image, which is the LCP element
  Asset and weight: WebP fallback 34 KB; canvas is code only
- Hero text
  Technique: Headline with a gradient wipe over the second sentence, live "GDP
    running on Stripe" counter
  Asset and weight: text, in page
- Logo strip
  Technique: Endless horizontal marquee of client logos
  Asset and weight: inline SVG
- Solutions
  Technique: Product panel mock-ups (checkout card, accounts table) drawn in
    HTML and SVG with fine line-art gradients behind
  Asset and weight: 270 inline SVGs, WebP 5 to 12 KB palettes
- Issuing and globe
  Technique: Two more WebGL2 canvases (`issuing-graphic__background-canvas`,
    `globe__canvas`, 447x728), started when scrolled near
  Asset and weight: code only
- Case studies
  Technique: Accordion list of customer stories, each row opens a photo
  Asset and weight: JPG/WebP up to 205 KB
- Event banner
  Technique: Large photo card with a link
  Asset and weight: one large image
- Platforms
  Technique: Gradient frame holding a product mock-up and three icon cards
  Asset and weight: CSS/SVG

Four WebGL2 contexts and two 2D canvases are live on the page at the
end of the scroll. [probe]

### Motion system
- 85 running Web Animations at rest on desktop; 11 in the phone and
  reduced-motion run. Scroll reveals use IntersectionObserver and CSS
  or Web Animations, not a scroll library. [probe]
- Native smooth scroll (no Lenis, no `scroll-behavior` override).
  [probe]
- Easing and duration tables are not readable: the stylesheets are on
  another origin, so rules cannot be read. Not found.
- The ribbon animation is time-driven in WebGL; it does not scrub
  with scroll. [judgment]

### 3D
Flat GL: a full-screen shader (gradient ribbons with noise), no
models, no textures beyond the fallback image, no post-processing
seen. No `.glb`, `.ktx2` or `.hdr` requests. [probe]

### Type and colour
- `sohne-var` (Sohne variable, a commercial face from Klim, loaded
  from the CDN, 59 KB woff2) plus Source Code Pro Medium for code.
  [probe]
- No CSS custom properties on `:root` readable (cross-origin sheets).
- Light page, white body, black text; colour comes from the ribbons and
  a violet/orange/pink gradient family. [probe] [judgment]

### Speed (lab, desktop / phone)
| Metric | Desktop | Phone + reduced motion |
|---|---|---|
| LCP | 0.42 s (hero fallback IMG) | 0.54 s |
| CLS | 0.000 | 0.000 |
| Requests | 225 | 218 |
| Total body | 3.5 MB | 4.0 MB |
| Script | 2.2 MB | 2.1 MB |
| Images | 1.1 MB | 1.6 MB |
| Fonts | 69 KB | 69 KB |
The fast LCP is the fallback-image trick: paint a still, then swap to
live WebGL. Script weight is heavy (largest chunk 313 KB). [probe]

### Phone and reduced motion
- No horizontal scroll at 390 px. [probe]
- WebGL canvases still start on the phone, resized to the device
  (780x1120 backing store at 2x). Animation count drops from 85 to 11.
  The cause is mixed (phone plus reduced motion); I cannot split it.
- No `prefers-reduced-motion` rule readable. Not found.

### Accessibility seen
`main` and `nav` landmarks present; two `h1` elements; no skip link;
two buttons without an accessible name; no image without `alt`.
[probe]

### Arabic and right-to-left `[judgment]`
`lang="en-US"`, no `dir`, zero logical-property rules readable. The
fixed pixel panels and the marquee would need a mirrored build. The
site ships Arabic as a locale, so the company handles it, but the
public home page code shows no sign of mirroring. Not proven.

## 2. linear.app (home page)

### Stack seen
- Next.js with hashed chunk names on `static.linear.app/web/_next/`;
  only 4 script tags in the document, the rest load on demand. 606
  requests in one visit, 1,277 KB of it `fetch` (data and inline
  assets). [probe]
- Image delivery through a Cloudflare image path
  (`/cdn-cgi/imagedelivery/`, automatic format). [probe]
- Product analytics (PostHog-style `array/phc_` config) first party.
  [probe]
- One 408 KB chunk calls `WebAssembly.instantiate`; one 702 KB chunk
  uses `OffscreenCanvas`; a 29 KB chunk has a vertex shader. These
  point to a worker-run drawing engine for the app-like demos.
  [probe] [judgment]
- No `THREE`, `gsap`, `Lenis` or canvas in the DOM. [probe]

### Sections
- Top bar
  Technique: Announcement strip above a rounded dark "device" frame
  Asset: HTML
- Hero
  Technique: Headline in the white-to-grey two-tone style; live product UI
    (issue list, composer, code panel) built in HTML/CSS, not video
  Asset: inline SVG, DOM
- "Best place to build with AI"
  Technique: Product panels fade up as they enter; a model list popover
    animates
  Asset: DOM, CSS
- Review and diffs
  Technique: Two card grid with arrow links
  Asset: DOM
- Self-driving operations
  Technique: Automation panels with toggle widgets that animate
  Asset: DOM
- Platform
  Technique: Cards over a faint grid
  Asset: DOM, masks
- Close
  Technique: Large centred two-line headline, two pill buttons
  Asset: text

The product shots are live DOM, so they stay sharp and cost only
script. Images (2.4 MB) are the photos and graphics below the fold.
[probe] [judgment]

### Motion system
- Only 4 running Web Animations at rest: motion is on demand.
  [probe]
- 36 rules use `animation-timeline`, 3 distinct values, including
  `scroll(root)`: native CSS scroll-driven animation for the header
  and fades. [probe]
- `view-transition` string present, `startViewTransition` support in
  the browser true. [probe]
- Easing in the stylesheet (rule counts): `ease` 66, `linear` 12,
  `cubic-bezier(0.32, 0.72, 0, 1)` 11 (a strong out curve),
  `ease-out` 10, `cubic-bezier(0.76, 0, 0.24, 1)` 2 (in-out).
  Durations: 0.5 s (13), 0.4 s (11), 0.15 s (11), 0.2 s (10), 0.12 s
  (5). Short and crisp; long ones only for large panels. [probe]
- 86 keyframe sets, named by component. [probe]
- Native scroll, no smooth-scroll library. [probe]

### 3D
None. No canvas element, no models. The wasm and OffscreenCanvas
code is off-screen drawing for in-page demos or the search index.
`api/search-index` (234 KB) is fetched on load. [probe]

### Type and colour
- Inter Variable (352 KB woff2, self-hosted) as the main face,
  Berkeley Mono Variable (161 KB) for code, Tiempos headline (38 KB)
  and Reenie Beanie (18 KB, handwritten accent). [probe]
- 208 custom properties on `:root`; body `rgb(8,9,10)` on text
  `rgb(247,248,248)`: near-black canvas, off-white text. 59 uses of
  `oklch` / `color-mix`; 73 `@layer` blocks. [probe]
- Colour is almost monochrome; accent colours appear only inside
  product widgets. [probe] [judgment]

### Speed (lab)
| Metric | Desktop | Phone + reduced motion |
|---|---|---|
| LCP | 3.28 s (a DIV with an image background) | 1.12 s |
| CLS | 0.000 | 0.000 |
| Requests | 606 | 601 |
| Total body | 6.1 MB | 6.1 MB |
| Script | 1.5 MB | 1.6 MB |
| Images | 2.4 MB | 2.3 MB |
| Fonts | 556 KB | 556 KB |
The desktop LCP is slow because the large hero background is an
image set on a div, so the browser finds it late. [probe]
[judgment]

### Phone and reduced motion
- No horizontal scroll. [probe]
- 102 stylesheet rules carry `prefers-reduced-motion`, the highest
  count in this unit: motion is designed to be switched off. [probe]
- Animations at rest 4 on desktop, 2 in the phone run. [probe]

### Accessibility seen
One `h1`, `main`, `nav`, no skip link, one unnamed button, no image
without `alt`. [probe]

### Arabic and right-to-left `[judgment]`
168 rules use logical properties or `dir` selectors, the most of the
unit, so the CSS is partly direction-aware. `lang="en"`, no Arabic
build seen. Product-frame mock-ups would need translated UI text.
