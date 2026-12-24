# TS2 teardown: dropbox brand site, press.stripe, catalogue (part 3 of 4)

Method, limits and tags are in `ts2.md`. Visits 2026-12-11. `[probe]`
= measured; `[judgment]` = my reading; "not found" = not visible from
outside.

## 6. brand.dropbox.com (Dropbox brand guidelines site, home page)

Only the home page was loaded; the guideline chapters are separate
pages I did not open.

### Stack seen
- Webflow (`<meta name="generator" content="Webflow">`, `Webflow` and
  `jQuery` globals, classes `w-mod-js w-mod-ix`). Webflow
  interactions (IX2) drive motion; two Webflow script chunks contain
  Lottie player code. [probe]
- Dropbox's own consent bundle (`privacy_consent.bundle`) shows a
  cookie panel bottom left on first load; it contains a
  `WebGLRenderer` string that is most likely browser-fingerprint
  code, not a 3D scene. [probe] [judgment]
- 54 requests, 3.6 MB; the heaviest group is fonts, 2.1 MB. [probe]

### Sections
- Intro
  Technique: One blue sentence ("our Brand Guidelines help us infuse
    everything we make with identity") on a faint square grid whose lines draw
    in; a double-chevron scroll cue bottom right
  Asset: SVG lines, `drawIn` keyframes
- Chapter index
  Technique: Bento grid of eight colour tiles that each show their chapter:
    Framework (navy, node diagram), Voice and Tone (yellow, quote marks), Logo
    (cyan, logo mark), Typography (orange "Aa"), Color (orange), Iconography
    (lime), Imagery (maroon, picture glyph), Motion (lilac, a drawn easing
    curve with two handles)
  Asset: 35 inline SVGs, no photos
- Footer
  Technique: Not reached in the run
  Asset: not found

The tile for Motion draws a Bezier curve: the guide teaches by
example. [probe] [judgment]

### Motion system
- 4 running animations at rest. [probe]
- Custom cubic-bezier curves with a pronounced out-ease:
  `(0.5, 0, 0.3, 1)`, `(0.2, 0.1, 0, 1)`, `(0.5, 0, 0.05, 1)`,
  `(0.15, 0.5, 0.05, 1)`; durations 0.4 s, 0.7 s, 1.25 s and 1.5 s
  for line-drawing and tile reveals. Two keyframe sets only
  (`drawIn`, `scaleToClose`). [probe]
- One `animation-timeline` rule; scroll-triggered reveals come from
  Webflow IX2, not from a scroll library. Native scroll. [probe]

### 3D
None. [probe]

### Type and colour
- Atlas Grotesk Web (400 and 500) as text face and Dropbox Sharp
  Grotesk variable (weights 250 to 900) for display, Noto Sans Mono
  for labels. Fonts weigh 2.1 MB, the largest font cost of the
  seven pages. [probe]
- 95 custom properties (a token set): eight saturated brand hues on
  a white page; body text `rgb(30,25,25)`. [probe]

### Speed (lab)
| Metric | Desktop | Phone + reduced motion |
|---|---|---|
| LCP | none recorded (page is SVG and text) | none recorded |
| CLS | 0.183 (poor; over 0.1) | 0.118 (poor) |
| Requests | 54 | 53 |
| Total body | 3.6 MB | 3.6 MB |
| Script | 1.45 MB | 1.46 MB |
| Fonts | 2.1 MB | 2.1 MB |
The layout shift is probably web fonts swapping in; a font preload
with matched fallback metrics would remove it. [probe] [judgment]

### Phone and reduced motion
No horizontal scroll; no `prefers-reduced-motion` rule readable; the
cookie panel covers a third of the phone width. [probe]

### Accessibility seen
`nav` present, no `main`, no `h1` and no `h2` in the DOM seen (the
headline is not a heading), no skip link. Weak. [probe]

### Arabic and right-to-left `[judgment]`
`lang="en"`, no `dir`, no logical properties. A tile grid is easy to
mirror; the drawn-in grid and bezier art are direction-neutral.

## 7. press.stripe.com (redirects to stripe.press)

### Stack seen
- `press.stripe.com` redirected to `stripe.press`. Next.js (pages
  router, `__NEXT_DATA__`), 45 scripts. [probe]
- three.js across 14 chunks, React Three Fiber (`react-three`), Draco
  and KTX2 loaders in 7 chunks, wasm decoders in 11 chunks, a WebGL2
  context, shader strings in 5 chunks, `OffscreenCanvas`. [probe]
- View transitions (`startViewTransition`) for route changes. [probe]

### Sections
- Top bar
  Technique: Bracketed small caps labels, cart count, region, light/dark
    toggle
  Asset: text, SVG
- Title carousel
  Technique: A row of book titles in a large serif that glides sideways, the
    current one highlighted; titles tied to the 3D scene
  Asset: text
- Hero scene
  Technique: A hardcover book floating and turning over a painted landscape;
    spine, foil stamping and cloth grain react to light; captions "Open book"
    and "View details" under the frame; the painting changes per book
  Asset: one GLB (85 KB), KTX2 textures per book, JPG painting about 480 KB
- Multimedia
  Technique: Large serif heading, then film stills in a two-column grid
  Asset: video (1 tag), JPG
- Library and Sections
  Technique: Lists of titles
  Asset: text
- Footer
  Technique: Long statement in serif, mailing-list field (not touched), social
    links
  Asset: text

### Motion system
- 73 running animations at rest; 45 to 71 elements with `will-change`.
  [probe]
- Easing: `ease` (99 rules), `cubic-bezier(0.22, 1, 0.36, 1)` (10, an
  expo out), `cubic-bezier(0.4, 0, 0.2, 1)` (6), `steps(12)` (2, a
  frame-by-frame sprite). Durations 220 ms, 200 ms, 500 ms, 560 ms.
  [probe]
- 27 `animation-timeline` rules; 5 reduced-motion rules. [probe]
- Native scroll; the 3D camera, not the page, carries the motion.
  [probe] [judgment]

### 3D
- Engine: three.js through R3F. [probe]
- Models: one shared book GLB (85 KB) reused for every title. [probe]
- Textures: KTX2 (GPU-compressed) per book: diffuse, bump, foil,
  gloss, glitter, plus shared cloth-bump (422 KB) and paper-bump
  (379 KB) maps; per-title diffuse from 24 KB to 634 KB. The
  physical-feel material is in the textures, not the geometry.
  [probe]
- Backdrops: a painted landscape JPG per title (about 465 to
  494 KB each); the phone run asks for square crops
  (`backgrounds-sq`), i.e. art-directed images. [probe]
- Post-processing: none by name; the colour shimmer on the painting
  looks like a screen-space effect or a blend in the material.
  [judgment]

### Type and colour
Cardinal Fruit (serif, 300 and 400 italic), Suisse (sans) and Suisse
Mono, all commercial families `[judgment]`. Black page; colour comes
from each book's cover and painting. No custom properties. [probe]

### Speed (lab)
| Metric | Desktop | Phone + reduced motion |
|---|---|---|
| LCP | 4.66 s (the hero painting, an IMG) | 3.52 s |
| CLS | 0.015 | 0.074 |
| Requests | 117 | 114 |
| Total body | 9.8 MB | 4.6 MB |
| Script | 1.0 MB | 1.0 MB |
| Images | 2.9 MB | 0.7 MB |
| "Fetch" (KTX2) | 5.7 MB | 2.4 MB |
The most expensive page of the seven, and the slowest LCP: the
large painting is the LCP element and competes with the textures.
The phone run saves 5 MB by serving square images and fewer
textures. [probe] [judgment]

### Phone and reduced motion
No horizontal scroll; canvas runs at 390x844 (2x); 73 animations
still at rest, so the reduced-motion setting did not quiet it in
this run (mixed with phone). Five reduced-motion rules exist.
[probe]

### Accessibility seen
`main` present; no `nav`; no `h1` (title list are `h2`); `lang` empty;
no skip link; no missing `alt`. A visible text list of books lets a
screen reader read the catalogue. [probe]

### Arabic and right-to-left `[judgment]`
Two Latin-only commercial families, empty `lang`, bracketed small-caps
labels and a sideways title row that assumes left-to-right. A hard
case: the type system and the carousel would be redesigned, not
mirrored.

## 8. Cross-site summary

| Site | LCP d/p (s) | CLS d/p | Total d/p (MB) | Script d (MB) | 3D |
|---|---|---|---|---|---|
| stripe.com | 0.42 / 0.54 | 0 / 0 | 3.5 / 4.0 | 2.2 | flat GL x4 |
| linear.app | 3.28 / 1.12 | 0 / 0 | 6.1 / 6.1 | 1.5 | none |
| raycast.com | 0.85 / 0.80 | 0 / 0.001 | 4.2 / 5.8 | 1.1 | three.js |
| vercel.com | 0.75 / 0.55 | 0 / 0 | 4.5 / 3.8 | 1.7 | none |
| shopify Editions | 0.53 / 0.55 | 0 / 0 | 3.1 / 3.8 | 1.4 | R3F |
| brand.dropbox | none | 0.18 / 0.12 | 3.6 / 3.6 | 1.5 | none |
| stripe.press | 4.66 / 3.52 | 0.02 / 0.07 | 9.8 / 4.6 | 1.0 | R3F |
Source: probe 2026-12-11, one cold lab run, desktop (d) and phone with
reduced motion (p). Script weight is high everywhere (1 to 2 MB):
these sites are not light. [probe]

## 9. Libraries seen, licence and price

Licence and version read from the npm registry on 2026-12-11.
Rule: only MIT, ISC, BSD or Apache-2.0 may become a dependency.
- three
  Seen on: raycast, shopify, press
  Licence: MIT (0.187.0)
  Price: free
  Verdict: may use
- @react-three/fiber
  Seen on: shopify, press
  Licence: MIT (9.8.2)
  Price: free
  Verdict: may use
- @react-three/drei
  Seen on: helper set
  Licence: MIT (10.7.9)
  Price: free
  Verdict: may use
- lenis
  Seen on: shopify
  Licence: MIT (1.3.30)
  Price: free
  Verdict: not used (no smooth-scroll library; native scroll is read)
- motion (framer-motion)
  Seen on: vercel style
  Licence: MIT (15.0.2)
  Price: free
  Verdict: may use
- lottie-web
  Seen on: dropbox
  Licence: MIT (5.13.0)
  Price: free
  Verdict: may use
- @rive-app/canvas
  Seen on: not seen here
  Licence: MIT (2.59.0)
  Price: free runtime; editor has paid plans
  Verdict: may use runtime
- draco3d
  Seen on: shopify, press
  Licence: Apache-2.0 (1.5.9)
  Price: free
  Verdict: may use
- split-type
  Seen on: vercel style
  Licence: ISC (0.3.4)
  Price: free
  Verdict: may use
- gsap
  Seen on: not found on these 7
  Licence: "Standard no charge" licence (3.15.1)
  Price: $0
  Verdict: not used (owner: no GSAP on any site)
- ogl
  Seen on: not seen
  Licence: Unlicense (1.0.11)
  Price: $0
  Verdict: owner decision
- postprocessing
  Seen on: not seen
  Licence: Zlib (6.39.6)
  Price: $0
  Verdict: owner decision
- Webflow
  Seen on: dropbox
  Licence: hosted service
  Price: paid plans
  Verdict: owner decision, not a dependency
GSAP is not used: the owner's no covers every site. Its price is $0,
but its licence also limits use in tools that compete with Webflow.
[judgment, verify at gsap.com/standard-license]
Not licensable here and so not listed: the commercial type families
seen (Sohne, Suisse, Cardinal Fruit, Atlas Grotesk, Dropbox Sharp,
Berkeley Mono, Tiempos). Our sites must use open faces or ones the
client owns.

