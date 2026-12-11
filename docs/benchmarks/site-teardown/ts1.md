# Teardown TS1: landonorris, igloo, abeto, lusion, activetheory, zentry, apple

Round 30, unit TS1. Technique study only. Nothing of any site (code,
shaders, models, pictures, copy, brand) is copied here, and nothing here
is a plan to reproduce a named site's look. Our client sites are original.

Files: `ts1.md` (method, Lando Norris, Igloo), `ts1-b.md` (Lusion,
Active Theory, Zentry), `ts1-c.md` (Abeto and Messenger, Apple AirPods
Pro page), `ts1-d.md` (libraries and licences, technique catalogue, what
is not done).

## Method and source keys

Every fact carries a key or `[judgment]`.

- `[P]` our own Playwright probe of the live page on 2026-12-11.
  Desktop 1440x900; mobile is an iPhone 13 emulation; "reduced" is
  `prefers-reduced-motion: reduce`. Headless Chromium 1.63 with software
  WebGL (SwiftShader), no network or CPU throttling, one shared 4-core
  container. One page load and a scroll per page, at most five pages per
  site, one page load a second, no forms, no log-ins, no clicks.
- `[S]` text read of the site's own public script or style file,
  2026-12-11. Counts are string matches in minified code: they show a
  library or feature is in the file, not that every path runs.
- `[N]` npm registry `latest` entry, 2026-12-11.
- `[L]` gsap.com/standard-license, read 2026-12-11.

Limits to keep in mind:

- Lab numbers are single runs. LCP and CLS are indicative only. Total
  blocking time is not reported: software rendering inflated it far
  beyond what a real GPU shows, so it would mislead.
- Weights are bytes on the wire (`responseBodySize`) for the page load
  plus the scroll, not a field measurement.
- Screenshots stayed in the scratch folder and are not committed.
- "Not found" means it cannot be seen from outside or our lab could not
  reach it.

## 1. landonorris.com

Pages seen: home, `/on-track`, `/off-track` (3 of 5).

### Stack seen

- Webflow page (`Webflow`, `jQuery 3.5.1` from Webflow's CDN, assets on
  `cdn.prod.website-files.com`, `data-wf-site` attributes) with a large
  custom bundle on top. `[P]`
- The custom bundle is named `lando-by-OFF+BRAND.05.js` and is served
  from `lando.itsoffbrand.io`; 1.32 MB raw, 371 kB on the wire. `[P]`
  The file name credits the studio OFF+BRAND (the same name as the
  site in TS3, `itsoffbrand.com`).
- Inside the bundle (`[S]`): three.js with `WebGLRenderer`,
  `RawShaderMaterial` and `ShaderMaterial`, `InstancedMesh`,
  `GLTFLoader`, `DRACOLoader`, `KTX2Loader`, `MeshoptDecoder`,
  `RGBELoader`, `EffectComposer` and `UnrealBloomPass` strings, GSAP
  3.13.0 with `ScrollTrigger`, `SplitText` and `Flip`, Lenis, and the
  Rive canvas runtime. `WebGPURenderer` is named but WebGL 2 is what
  ran. `[P]`
- Rive runtime `@rive-app/canvas-lite` 2.26.4 loaded from unpkg, plus
  its 198 kB `.wasm`. `[P]`
- Analytics: Google tag only. `[P]`
- Scripts total 596 kB on the wire (10 files) on every page. `[P]`

### Notable sections (home)

1. Hero. A large portrait cut-out with glitching "helmet" fragments
   laid over the face; the portrait is a real-time WebGL scene (a head
   model with baked shadow textures and a helmet model). Technique:
   full-screen fixed WebGL canvas (class `gl`, 1440x900) behind the DOM
   text; draco GLB models 136 kB (helmet) and two others; textures in
   webp 173 to 314 kB each; two 1k HDR environment maps (172 and 378
   kB) for lighting. `[P]`
2. Season story strip. Sage-green panel with scattered photo cards
   (a collage; the drift speeds while scrolling are `[judgment]`).
   Photos are webp from Webflow's CDN, lazy-loaded. `[P]`
3. Full-bleed photo section filling the screen (a scale-to-fill reveal
   on scroll is `[judgment]`, one still seen). `[P]`
4. Helmet gallery grid ("Helmets" and a hall of fame): a grid of cards,
   each a helmet render with year and name; the home page also pulls a
   disco-ball model (351 kB) and a track model (466 kB) for 3D
   moments on the inner pages. `[P]`
5. Champion promo: huge two-weight headline ("World Drivers'
   Champion") with a collage of product shots and a lime button. `[P]`
6. Footer panel: a dark rounded "cockpit" card with the signature
   animated by Rive (30 kB), nav columns, sponsor logos in a strip. `[P]`
7. `/on-track`: live-results style page: stat blocks, a season table
   (year, position, wins), a race-day countdown in oversized condensed
   numerals, helmets grid. 37 canvas contexts created over the page
   (small 2D and WebGL canvases for stat blocks and buttons). `[P]`
8. Page transition: a Rive file `page-transition.riv` (5 kB) is
   preloaded on every page, so internal navigation plays a vector
   transition. `[P]` Playing it was not captured (no clicks).

### Motion system

- Smooth scroll is Lenis: `<html class="lenis">`, native document
  scroll (page height 13 577 px at 1440 wide, 9 429 px at 390). `[P]`
- Scroll-linked motion uses GSAP ScrollTrigger and SplitText. Headings
  appear twice in the DOM (a visible copy and an `aria-hidden` copy, 434
  `aria-hidden` nodes on home), the usual footprint of per-line or
  per-character split text. `[P]`
- Small icon and button animations are Rive state machines
  (`btn-ui.riv` 4 kB, `circuits.riv` 36 kB, `phrases.riv` 67 kB,
  `reef.riv` 71 kB, `mob-landscape.riv` 52 kB; eight `.riv` files,
  275 kB total). `[P]`
- Easing curves and durations: not read (they sit in minified GSAP
  calls). Not found.

### 3D

- three.js with custom shader materials; the scene is a persistent
  fixed canvas, models are small (3 GLB files, 976 kB total).
  `[P]` `[S]`
- Compression stack: Draco geometry, KTX2 textures, Meshopt loader
  present in the file; this page's textures were webp, so KTX2 use on
  these pages is not confirmed. `[P]`
- Post-processing: bloom classes are in the bundle; use not confirmed.
  `[S]`
- WebGPU: not used (named only). `[S]`

### Type and colour

- Type: Mona Sans Variable (164 kB woff2) for body and most headings,
  Brier Bold (23 kB) as display; two font files total. `[P]`
- Tokens are CSS custom properties on the root, 61 of them. Examples:
  `--color--lime:#d2ff00`, `--color--dark-green:#282c20`,
  `--color--white:#f4f4ed`, `--color--black:#111112`, a type scale from
  `--text--h5:1.2rem` to `--text--impact:7.9375rem`, and a 1.25 rem gap
  and container padding. `[P]` This is the pattern our "tokens from
  client colours" work needs: a small named palette plus a scale. `[judgment]`

### Speed (lab)

| Page | LCP | CLS | Weight | Requests |
|---|---|---|---|---|
| home desktop | 0.87 s | 0.010 | 7.0 MB | 126 |
| home mobile | 0.74 s | 0.000 | 7.5 MB | 86 |
| /on-track | 0.76 s | 0.051 | 7.6 MB | 138 |
| /off-track | 0.77 s | 0.156 | 6.8 MB | 103 |

Source `[P]`. Images are 4.2 MB of the home page (68 webp); scripts 0.6
MB; fetches (models, HDR, Rive, wasm) 2.1 MB. The LCP element on home was
button text, so the hero image is not the paint that gates the score.

### Phone and reduced motion

- Phone: the same bundle and models load (scripts 598 kB), the page is
  shorter (9 429 px), 86 requests instead of 126; WebGL still runs. `[P]`
- Reduced motion: byte-for-byte the same transfer (7 018 kB against
  7 017 kB) and the canvases still ran; nothing visible changed. The
  string `prefers-reduced-motion` appears only in the Webflow runtime.
  So reduced motion is not honoured by the custom code. `[P]` `[S]`

### Accessibility seen

- One `main`, no `nav`, `header` or `footer` landmarks, no skip link. `[P]`
- 198 images, none without `alt`; 180 have empty alt (decorative),
  71 `aria-label`s. Canvas has no label or role. `[P]`
- Display headings are real `h1`/`h2`/`h3` but doubled by split text. `[P]`

### Arabic and right-to-left `[judgment]`

- Page has `lang="en"` and no `dir`; no alternate language links. `[P]`
- The huge condensed all-caps display type, per-character split text and
  hand-placed collage would break in Arabic: Arabic does not have
  capitals, letters join, and splitting by character destroys joining.
  Any split-text technique must split by word or line for Arabic. RTL
  would also mirror the collage and the progress counters.

## 2. igloo.inc

Pages seen: home only (single-page site, no links in the DOM) (1 of 5).

### Stack seen

- No framework markup: the page has no text, no landmarks, no links and
  no images in the DOM (`textLen` 0). Everything is drawn in one WebGL 2
  canvas created by a bundle `App3D-d68cb154.js` (1.49 MB raw, 371 kB
  wire). `[P]`
- Inside the bundle (`[S]`): three.js (a `REVISION` constant is
  present; the number is not read), pmndrs `postprocessing` (its
  `EffectMaterial` is defined with a `THREE_REVISION` define; licence
  Zlib), GSAP 3.12.5, `GLTFLoader`, `DRACOLoader`, `KTX2Loader`,
  `MeshoptDecoder`, `InstancedMesh`, many `Points`, `DepthOfField`,
  MSDF text code, `requestVideoFrameCallback`.
- Web Workers: `audioworker`, `exrworker` and a transcoder blob (about
  70 kB each); `basis_transcoder.wasm` and a Draco decoder, 308 kB of
  wasm. `[P]`
- The studio's site abeto.co ships the same file layout (`App3D-*.js`,
  `libs/basis`, `libs/draco`, `assets/audio`) which suggests one shared
  engine. `[judgment]`

### Notable sections

The page is one continuous scroll-driven film in 3D (the scroll steps
drive a camera and scene timeline; native scroll is off, page height
900 px, `overflow:hidden`). `[P]` Captured in order:

1. Loading hold: plain grey-blue field (`#A0A5B1`) with a soft vignette. `[P]`
2. Line-art igloo assembles from points and wires over the grey. `[P]`
3. The igloo fills in with a bright rim and a grid of floating wire
   cubes appears. `[P]`
4. Camera drops to a mountain ground with caustic light and fog; the
   igloo becomes textured blocks. `[P]`
5. The igloo explodes into separate blocks (exploded-view texture
   `igloo_exploded_color.ktx2` 823 kB exists), with a UI chip appearing
   top right. `[P]`
6. Later scenes (cubes with normal maps, a "shattered ring", logos,
   a character-like mesh) are loaded but were not reached in our
   scroll. Not found beyond step 5.

### Motion system

- Wheel input is captured by the app (virtual scroll), mapped to a
  timeline; GSAP present for tweens. `[P]` `[S]`
- Audio: 18 `.ogg` files, 2.87 MB, the largest a 1.49 MB music track,
  with an audio worker. Sound is part of the experience. `[P]`
- Timing and easing values: not found.

### 3D

- Engine: three.js plus postprocessing library; WebGL 2. `[S]`
- Models: 20 Draco meshes, 538 kB total (igloo 217 kB, ring 42 kB,
  floor 39 kB). `[P]`
- Textures: 45 KTX2 (Basis) files, 10.7 MB, many 500 to 1 100 kB:
  colour maps for ground, mountain, igloo; normal maps; "datatexture"
  files that hold UI glyph atlases and scroll markers; 64-pixel volume
  textures. One EXR environment map, 253 kB. `[P]`
- Shaders: many custom (`RawShaderMaterial` 9, `ShaderMaterial` 18
  strings), noise and curl-noise functions, bokeh and depth-of-field,
  caustics, MSDF text. Source not copied. `[S]`
- Post-processing: depth of field and effect passes through
  postprocessing; bloom not confirmed. `[S]`

### Type and colour

- UI type is rendered in WebGL (IBM Plex Mono as MSDF/datatexture) so
  no web font loads. DOM fonts: none loaded. `[P]`
- Palette in the scene is cold grey-blue, white and ice; the page
  background token is `--bgColor:#A0A5B1`. `[P]`

### Speed (lab)

| Mode | LCP | CLS | Weight | Requests |
|---|---|---|---|---|
| desktop | 0.94 s | 0 | 15.2 MB | 101 |
| mobile | 1.68 s | 0 | 15.2 MB | 101 |
| reduced | 1.64 s | 0 | 15.2 MB | 101 |

Source `[P]`. LCP is a near-empty paint (tiny element), so it says
nothing about when the scene is usable. 14.8 MB of the 15.2 MB are
`fetch` calls for models, textures and audio. Scripts: 419 kB.

### Phone and reduced motion

- Phone: identical bytes to desktop (15.2 MB). No lighter asset set
  was served at 390 px wide. `[P]` A 15 MB first load is heavy on a
  mobile connection. `[judgment]`
- Reduced motion: no change in bytes or behaviour; no
  `prefers-reduced-motion` string in the bundle. Not honoured. `[P]` `[S]`

### Accessibility seen

- No text, headings, landmarks, links, buttons or labels in the DOM.
  Canvas has no role or label. A screen reader meets an empty page. `[P]`
- Only the meta description carries text. `[P]`

### Arabic and right-to-left `[judgment]`

- `lang="en"`, text lives in baked glyph atlases, so Arabic would need
  a new shaped-text pipeline in WebGL (MSDF does not shape Arabic by
  itself). Not ready.
