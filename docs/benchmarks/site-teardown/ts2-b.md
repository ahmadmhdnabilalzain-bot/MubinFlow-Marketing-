# TS2 teardown: raycast.com, vercel.com, shopify.com Editions (part 2 of 4)

Method, limits and tags are in `ts2.md`. Visits 2026-12-11. `[probe]`
= measured; `[judgment]` = my reading; "not found" = not visible from
outside.

## 3. raycast.com (home page)

### Stack seen
- Next.js with Turbopack chunks (`/_next/static/immutable/chunks/`),
  `__next_f` global (app router), 55 script tags. [probe]
- Third parties: Sentry, Vercel Insights, a revenue-analytics tag
  (ProfitWell), PostHog-style first-party config, a performance tag
  (`r.wdfl.co`). YouTube thumbnails (18 requests) for video cards.
  [probe]
- three.js present: two chunks (702 KB and 378 KB) hold `THREE.` and
  shader code (`precision highp float`, `gl_Position`); one uses
  `OffscreenCanvas`. One WebGL2 canvas, 1200x954 on the page. [probe]
- No `gsap` or `Lenis` global; no Lottie or Rive seen. [probe]

### Sections
- Hero ("Your shortcut to everything")
  Technique: Centred headline over a real-time 3D scene: glossy red/black
    angular shards with film grain, slowly moving, in one WebGL2 canvas
  Asset: code plus shader; no model file seen by name
- Hero download area
  Technique: Pill button, install line in mono
  Asset: text
- "It's not about saving time"
  Technique: Copy beside a keyboard drawn in DOM, key chips and small cards
    fade in as it enters view
  Asset: DOM and SVG
- "Take shortcuts" product shots
  Technique: Dark glass cards (`backdrop-filter` on 40 elements) with app
    windows as WebP
  Asset: WebP 5 to 125 KB each
- Extensions grid
  Technique: 124 images, 70 lazy: icon tiles for apps and extensions
  Asset: WebP 5 to 11 KB each
- AI chat panels
  Technique: Typed-text demo with a blinking cursor, list items that stream in
  Asset: DOM, CSS keyframes
- "Don't repeat yourself"
  Technique: Bento grid of four cards (snippets, quicklinks, hotkeys, aliases)
    with a blue glass 3D-looking background
  Asset: PNG/WebP, up to 125 KB
- Footer call to action
  Technique: "Take the short way." headline and download button
  Asset: text

### Motion system
- 36 running animations at rest on desktop, 42 in the phone run
  (so reduced motion did not stop everything; phone effect mixed).
  [probe]
- Easing used most: `ease` (172 rules), `ease-in-out` (38),
  `ease-out` (22), then four named expo-style curves:
  `cubic-bezier(0.23, 1, 0.32, 1)`, `(0.16, 1, 0.3, 1)`,
  `(0.165, 0.84, 0.44, 1)`, `(0.4, 0, 0.22, 0.96)`. Durations 0.3 s
  (96), 0.2 s (70), 0.15 s (29), 0.4 s and 0.5 s for panels. [probe]
- 59 `animation-timeline` rules (scroll or view driven), 56 keyframe
  sets with component-prefixed names (`fadeInUp`, `slideUpAndFade`,
  `loadingSweep`, `nightRider`). [probe]
- `view-transition-name` on 2 rules and the string present in a chunk,
  so route-level view transitions are in use. [probe]
- No smooth-scroll library found; native scroll. [probe]

### 3D
- Engine: three.js (`THREE.` in two chunks). [probe]
- Models: not found by file name; the shards are probably built from
  procedural geometry or a small model inside a chunk. [judgment]
- Shaders: custom GLSL with high-precision floats; grain and chromatic
  edge colour visible in the screenshot. Post-processing: a grain and
  glow look, but no `EffectComposer` string, so it may be done in the
  fragment shader. [probe] [judgment]
- Phone: the canvas still runs at 390x608 with a 2x backing store.
  [probe]

### Type and colour
- Inter variable as UI face (84 KB woff2), Geist Mono (71 KB) and
  JetBrains Mono (114 KB) for code and key caps. [probe]
- 80 custom properties; body `rgb(7,8,10)` with white text, a red hero
  accent, blue and teal glass accents in cards. 251 elements carry a
  gradient background. [probe]

### Speed (lab)
| Metric | Desktop | Phone + reduced motion |
|---|---|---|
| LCP | 0.85 s (H1 text) | 0.80 s |
| CLS | 0.000 | 0.001 |
| Requests | 209 | 174 |
| Total body | 4.2 MB | 5.8 MB |
| Script | 1.1 MB | 1.0 MB |
| Images | 2.6 MB | 4.4 MB |
| Fonts | 332 KB | 332 KB |
The phone run pulled more image weight than desktop (4.4 MB), a sign
that it fetched all lazy cards while the scroll ran, or served larger
variants. LCP stays text, so the 3D does not block first paint.
[probe] [judgment]

### Phone and reduced motion
- No horizontal scroll. [probe]
- 18 `prefers-reduced-motion` rules. [probe]
- Animation count did not fall (36 to 42), so the reduced-motion
  setting did not stop the hero or card animations in this run.
  Mixed with the phone viewport; I cannot say which. [probe]

### Accessibility seen
No `main` and no `nav` landmark in the DOM seen, two `h1`, three
unnamed buttons, no skip link, no image without `alt`. [probe]

### Arabic and right-to-left `[judgment]`
`lang="en"`, no `dir`, 35 logical-property rules. The key-cap art and
typed demos are left-to-right by design; an Arabic build would need
new copy and mirrored layout for the bento cards.

## 4. vercel.com (home page)

### Stack seen
- Next.js with Turbopack, `__next_f` global, 101 script tags in one
  per-site chunk folder. Assets on a Vercel Blob store (customer
  screenshots). Sentry, a first-party analytics script. [probe]
- Libraries by string: a framer-motion style `useScroll` hook (3
  chunks), a text splitter (`splitting`), `swiper`, `cmdk` (command
  menu), Radix UI (4 chunks). [probe]
- One small chunk (33 KB) opens `webgl2` with `OffscreenCanvas`;
  canvases on the page are 2D (1080x720 and 685x280). No three.js.
  [probe]

### Sections
- Hero ("Agentic Infrastructure")
  Technique: Large light headline left, a single black triangle with a soft
    glow drawn on a canvas in the middle, three short lines right, logo
    marquee along the bottom
  Asset: canvas code; SVG logos
- Customer story panels
  Technique: Large tabs, each a browser-frame screenshot with a caption and
    feature list
  Asset: WebP 26 to 79 KB on Blob
- "Recently shipped"
  Technique: List with dated items
  Asset: text
- "Built by you, or your agents"
  Technique: Feature cards
  Asset: DOM, 47 SVGs
- Mega footer
  Technique: Eight-column site map, status pill "All systems normal", theme
    and social icons
  Asset: text

### Motion system
- Zero running animations at rest on both runs: the page sits still
  until the visitor scrolls or hovers. [probe]
- Easing is mostly through variables (`var(--ease-out)`, Tailwind
  `--tw-ease`), plus `ease` (58), `ease-out` (30). Durations 0.2 s
  (31), 0.15 s (25), 1 s (14), 0.5 s (12). [probe]
- 68 `animation-timeline` rules, 87 keyframe sets (`soft-fade-in`,
  `show`, `hide`). 226 container-query rules and 140 `:has()` rules.
  [probe]
- Text splitting for headline reveals; scroll-linked values from the
  motion library. [probe] [judgment]

### 3D
None. The canvas hero is a flat 2D or small WebGL shape: no models,
no textures, no post-processing. [probe]

### Type and colour
- Geist sans (70 KB variable) and Geist Mono, plus five Geist Pixel
  display faces (Square, Grid, Circle, Triangle, Line; 18 to 29 KB
  each) used as an ornamental type system. [probe]
- Tokens in OKLCH: 421 `oklch` / `color-mix` uses; only 3 `:root`
  custom properties in the first rules (the rest are scoped by
  Tailwind v4 layers). Light page `rgb(250,250,250)`, text
  `rgb(23,23,23)`, black and one blue accent. [probe]

### Speed (lab)
| Metric | Desktop | Phone + reduced motion |
|---|---|---|
| LCP | 0.75 s (H1) | 0.55 s |
| CLS | 0.000 | 0.000 |
| Requests | 201 | 174 |
| Total body | 4.5 MB | 3.8 MB |
| Script | 1.7 MB | 1.6 MB |
| Images | 162 KB | 105 KB |
| "Other" | 2.0 MB | 1.4 MB |
Images are tiny. The "other" 2 MB is Next route prefetch of the pages
linked in the menu, an invisible cost for a visitor on a metered
phone. [probe] [judgment]

### Phone and reduced motion
No horizontal scroll; 22 reduced-motion rules; nothing runs at rest,
so there is little to stop. [probe]

### Accessibility seen
`main`, `nav`, one `h1`, no unnamed buttons, no missing `alt`, no skip
link. The cleanest of the seven pages. [probe]

### Arabic and right-to-left `[judgment]`
`lang="en"`, 3 logical-property rules: little RTL preparation. The
flat grid and variable fonts would port well; the Geist faces have no
Arabic glyphs, so a fallback Arabic face must be chosen.

## 5. shopify.com Editions (shopify.com/editions)

### Stack seen
- A Remix-style route bundle (the name pattern is Remix's flat route
  naming; I do not claim Hydrogen): one 1.57 MB script named
  `(_locale).editions._index-…js` (446 KB over the wire). Inside it,
  by string: three.js, React Three Fiber (`react-three`), Lenis
  (smooth scroll), Draco and KTX2 loaders, a wasm decoder, a shader.
  [probe]
- 12 `hreflang` links; tag stack of TikTok, Meta (two pixels),
  LinkedIn, Google Tag Manager and gtag. [probe]
- Assets on Shopify's own file CDN (`cdn.shopify.com/s/files/…`) and
  `shopify-brochure2-assets` for video. [probe]

### Sections
The page is one full-viewport scene, scroll height 900 px, so it is
an app, not a long page. [probe]
- Scene
  Technique: A 3D white shelf wall holding ten record-sleeve covers in two
    rows (one per past edition, 2022 to 2026), soft baked shadow under each
  Asset: GLB shelf 48 KB (file name says baked shadow catcher), GLB sleeve 2
    KB, one WebP cover per edition 55 to 80 KB
- Top bar
  Technique: Title, search, link out, "Start for free"
  Asset: DOM
- Corner
  Technique: Sound on/off toggle button (speaker icon)
  Asset: audio not seen loading
- Footer timeline
  Technique: Ten year / season / name labels along the bottom
  Asset: text
- Intro text
  Technique: "Everything new across Shopify. Every six months."
  Asset: text
- Video
  Technique: Two MP4 clips (441 KB and 330 KB)
  Asset: MP4

### Motion system
- Smooth scroll and camera moves from Lenis plus R3F; wheel input
  did not scroll the page in my run, so the interaction is probably
  drag or click on the shelf. Not seen. [probe] [judgment]
- Only 4 running Web Animations at rest on desktop, 0 on the phone
  run. `view-transition` is used for route changes (3 chunks).
  [probe]
- No readable easing tables: the style sheet has 14 rules; styling is
  inside script. [probe]

### 3D
- Engine: three.js through R3F. Models: tiny GLBs (2 KB and 48 KB)
  with baked shadows, so the lighting costs almost no GPU. Textures:
  per-edition WebP covers on flat planes. Compression: Draco and
  KTX2 support loaded. Post-processing: not found. [probe]
- One WebGL2 canvas filling the viewport (1440x900 desktop,
  390x844 phone at 2x). [probe]

### Type and colour
Inter Variable (66 KB); body background `rgb(205,205,205)`, white
text on the top bar; colour comes from the album-style covers, so the
interface is neutral grey. [probe] [judgment]

### Speed (lab)
| Metric | Desktop | Phone + reduced motion |
|---|---|---|
| LCP | 0.53 s (H1) | 0.55 s |
| CLS | 0.000 | 0.000 |
| Requests | 98 | 120 |
| Total body | 3.1 MB | 3.8 MB |
| Script | 1.4 MB | 1.4 MB |
| Images | 0.9 MB | 1.6 MB |
| Video | 0.76 MB | 0.76 MB |
Text paints first, 3D follows; the heavy part is the one 1.4 MB
script. [probe]

### Phone and reduced motion
Same scene on a 390 px screen, no horizontal scroll, the canvas keeps
running; no `prefers-reduced-motion` rule readable. [probe]

### Accessibility seen
`main`, `nav`, two `h1`, no unnamed buttons, no skip link. A 3D
canvas needs a keyboard route and a text list of editions; the page
has the edition names as headings (`h2`, ten of them), which gives a
screen reader the content. [probe] [judgment]

### Arabic and right-to-left `[judgment]`
Not visible in the scene itself (it is a picture). The edition list,
labels and top bar would need Arabic copy and mirrored order; the
shelf, being a spatial picture, can stay as it is.
