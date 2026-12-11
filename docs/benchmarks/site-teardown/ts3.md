# Teardown TS3, part 1: Monument, Cartier, Locomotive

Unit TS3, round 30. Technique study only: nothing here is copied from
any site, and nothing describes reproducing a named site's look.
Observed 2026-12-11 with Playwright (headless Chromium, software
WebGL, cloud container, no network throttle, 1440x900 desktop and
390x844 phone, one load and an 8-step wheel scroll per page).

## How to read the numbers

- Lab LCP and CLS come from `PerformanceObserver` in that run. They
  are one run each, from a datacentre, with software GL. Treat them
  as order of magnitude, not as field data. Source: own run,
  2026-12-11.
- Weights are response sizes seen on the wire during load plus the
  scroll (body length when no `content-length`). Streamed video can
  be partly counted. Source: own run, 2026-12-11.
- Library names come from strings found inside loaded script
  bodies and from `html` classes. A string match is weaker than a
  global object. Where only a string matched, it is marked
  "string only". Anything not visible from outside is "not found".
- Awwwards could not be fetched directly from the container; the
  award facts come from a single page read by a fetch helper and a
  web search, both 2026-12-11.

## 1. Monument (monument.tv), by SERIOUS.BUSINESS

Source for credit and award: awwwards.com/sites/monument, read
2026-12-11. Site of the Day 10 Dec 2026, score 7.43 of 10. Dev
scores: animations 8.0, accessibility 7.2, responsive 7.2, semantics
7.0, WPO (speed) 6.6. Tags listed: WordPress, GSAP. Credits: the
studio plus three named individuals. Client: an independent TV
production company (unscripted series, documentaries).

### Stack seen

- WordPress theme (`/wp-content/themes/monument/`), confirmed by
  paths and the Awwwards tag.
- Scripts: a `vendors-main.js` bundle (about 260 KB) plus a main
  bundle. Thirteen scripts, 628 KB on desktop.
- GSAP and ScrollTrigger (string match in bundle, Awwwards tag
  agrees). Lenis (`lenis` class on `html`, set during scroll).
  Swiper (string only).
- No WebGL context. Two 2D canvases only (one is a decorative
  navigation grid, class `navbar__grid`).
- Fonts via Adobe Fonts (Typekit): a narrow display grotesque, a
  text grotesque and a serif. Three files, 86 KB.
- Cloudflare Turnstile challenge script loaded (2.1 MB of
  challenge payload on desktop). Vimeo player present for embeds.

### Notable sections

- Hero: sees very large condensed headline, 180 px, on a deep red. Technique:
  Full-bleed muted looping video behind type. Asset: MP4 loop, 15 s, about 5.3
  MB.
- Navigation: sees grid-lined bar. Technique: 2D canvas grid drawing. Asset:
  none (code).
- Talent / people: sees portrait cards in a long page. Technique: Lazy images,
  scroll reveals. Asset: WebP, 260-290 KB each.
- Project slate: sees film still tiles. Technique: Image tiles with reveal on
  scroll. Asset: JPG about 380 KB.
- Carousel areas: sees sliding rails. Technique: Swiper (string only). Asset:
  images.
- Footer: sees contact block. Technique: Plain layout. Asset: none.

Page height 16,722 px desktop, 8,490 px phone. Source: own run.

### Motion system

- Smooth scroll: Lenis, running during scroll. Scroll-linked
  reveals through ScrollTrigger. Awwwards jury scored animation
  highest (8.0), so motion is the strength.
- Transitions: no page-transition library found. Timing and
  easing values: not found (would need reading minified code).
- Colour moves with scroll sections: body background measured
  `rgb(118,0,0)` at load; Awwwards lists two palette colours,
  a vermilion `#F85E34` and a deep red `#760000`.

### 3D

None found. No WebGL, no model, no shader. The depth comes from
video and type scale. [judgment] This is the cheapest of the six
sites to learn from: award-level feel without 3D.

### Type and colour

Two-colour palette plus cream text (`rgb(238,227,209)`). Display
type very large and condensed, set in capitals; a serif for
editorial lines. Source: own run, computed styles.

### Speed (lab)

| | Desktop | Phone |
|---|---|---|
| LCP | 4.2 s | 3.6 s |
| CLS | 0.00004 | 0.00002 |
| Total on wire | 16.2 MB | 14.0 MB |
| Scripts | 628 KB | 869 KB |
| Video | 10.5 MB (hero fetched twice) | 10.6 MB |

The hero loop is the weight and the LCP. The same 5.3 MB file is
requested twice (range requests). The phone gets the same video,
not a smaller one: a clear improvement point. This agrees with the
jury's low WPO score. Source: own run, 2026-12-11.

### Phone and reduced motion

- Phone: same video, same scripts; the h1 text was empty at the
  moment of reading (type animates in), so first-view text depends
  on a script.
- Reduced motion (`prefers-reduced-motion: reduce`): weights and
  classes identical; Lenis still active and video still autoplays.
  No reduced-motion handling seen. Source: own run.

### Accessibility seen

Landmarks present (5 headers, 4 navs, main, footer). All images had
an `alt` attribute. No skip link found. Jury accessibility 7.2.

### Arabic and right-to-left `[judgment]`

`lang="en-US"`, no `dir`. Display fonts are Latin-only families, so
an Arabic version needs a new type pairing. A WordPress theme with
GSAP is the easiest of the six to mirror: reveals use transforms,
which flip with `dir="rtl"` if written with logical values.

## 2. Cartier (cartier.com)

### Access result

The main site returned "Access Denied" (HTTP 403, 383 bytes) to
a normal browser load from the container, on both desktop and
phone. Source: own run, 2026-12-11. I did not try to get around
the block. Everything about the live main site is therefore
"not found": stack, sections, weights, speed.

### What public sources say about Cartier-branded builds

These are campaign sites by outside studios, not the main shop, so
they show technique level, not the store. Source: web search
2026-12-11, Awwwards and Codrops result pages.

- "365, A Year of Cartier" (Site of the Day, 4 Mar 2022): standard
  HTML and CSS with a progressive WebGL layer for image distortion
  and interactive 3D jewellery; WebGL images converted to KTX2 for
  GPU memory, at the cost of larger downloads. Tags: WebGL, Three.js.
- "Watches & Wonders" experience (case study, Oct 2025, Immersive
  Garden): Three.js for WebGL, Blender for 3D assets, GSAP for
  motion, Web Audio API for sound, Sass for styles.
- "Cartier Yearbook 2024" (Codrops write-up): digital storytelling
  that won Site of the Day on three award sites.
- Main-site build: not found in any source I could read.

### Technique read-across `[judgment]`

Luxury sites at this level use a few moves done very well:
a progressive WebGL layer over real HTML, compressed textures,
Blender-made product models, sound that is off until asked, and
slow, heavy easing. The HTML must still work without the 3D.

### Speed, phone, reduced motion, accessibility, Arabic

Not found for cartier.com (blocked). For Arabic: the brand ships
`/en-ae/` paths, so a UAE English store exists; whether it has an
Arabic route: not found.

## 3. Locomotive (locomotive.ca)

Observed `/en`. The bare domain redirects (HTTP 301) to it.

### Stack seen

- Custom build, not a page builder. Two bundles: `vendors.js`
  and `app.js` (710 KB). Twelve scripts, 1.4 MB total.
- Lenis (class on `html`) and, by name, their own open-source
  scroll library (string match on "locomotive"). GSAP and
  ScrollTrigger (strings). Three.js (a WebGL2 context plus
  `.glb` models, string `WebGLRenderer`). Swiper, Barba and a
  text-splitting helper (strings only). Draco and KTX2/Basis
  decoders (strings only).
- `data-` attributes `scroll`, `scrollCall`, `moduleVideoInview`:
  module-based code that starts and stops things when they enter
  view. A `window` `Vue` global was not found.
- Self-hosted analytics (Matomo), Google Tag Manager, reCAPTCHA
  and Cloudflare Insights.
- Fonts: a licensed grotesque (Helvetica Now Display) and a
  custom display face. Two files, 109 KB.

### Notable sections

- Hero: sees huge studio name over a looping reel. Technique: Autoplay muted
  video, poster image. Asset: Vimeo MP4 1080p, 7-8 MB, poster PNG 554 KB.
- Rotating 3D ring: sees a 3d object in a card. Technique: Three.js,
  compressed GLB. Asset: `ring.compressed.glb` 711 KB.
- Team: sees rigged 3d character. Technique: Three.js, rigged GLB loaded on
  demand. Asset: 1.04 MB GLB.
- Portrait cards: sees tall tiles with canvas. Technique: Two canvases, one
  flagged `is-inview`. Asset: canvas + models.
- Menus, footer: sees large type links. Technique: Module JS. Asset: none.

Source: own run, 2026-12-11. The ring and the rigged character
were loaded by `fetch`, which fits "load 3D only when near view".

### Motion system

Smooth scroll with Lenis; scroll-call modules (play when in view);
text splitting for headings (string only); a loader that sets
`is-loaded` then `is-ready` classes on `html` (seen). Page
transitions: Barba string present, not confirmed in use.
Easing and timing: not found.

### 3D

Three.js, not post-processed that I could see. Models are
Draco-compressed GLB, each about 0.7-1 MB. Textures: KTX2
string present, file not seen. Shaders: not found.

### Type and colour

Mixed: grotesque body, expressive display face; emoji used inside
the headline text (seen in the h1). Palette: neutral, content
driven. [judgment] Emoji in an h1 reads badly to screen readers.

### Speed (lab)

| | Desktop | Phone |
|---|---|---|
| LCP | 1.1 s | 0.5 s |
| CLS | 1.06 | 0.05 |
| Total on wire | 20.6 MB | 19.8 MB |
| Scripts | 1.4 MB | 1.4 MB |
| Video | 15.4 MB | 15.9 MB |

The desktop CLS of 1.06 is very high. I cannot say whether it is
the loader reveal or a scripted-scroll artefact; reduced-motion
run gave 0.92, so it is not motion preference. Treat as "possible
real problem, check in a field tool". Source: own run.

### Phone and reduced motion

Phone: same video weight (about 16 MB) and same bundles; canvas
shrinks to 340x476. Reduced motion: video not set to autoplay
(`autoplay=false` in that run), Lenis still on, 3D still loaded.
Partial handling at most. Source: own run.

### Accessibility seen

Header, 3 navs, main, footer landmarks; `js-focus-visible`
polyfill class (focus rings handled); no inline SVG; all images
have `alt`; no skip link found.

### Arabic and right-to-left `[judgment]`

Site has an `/en` route, so French and English exist; no `dir`.
The custom display face is Latin-only. Module code that measures
pixels from the left will need an RTL pass.

## Technique catalogue, part 1

See `ts3-b.md` for the full catalogue across all six sites.
