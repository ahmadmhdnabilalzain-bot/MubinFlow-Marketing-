# Teardown TS1, part 2: lusion, activetheory, zentry

Continues `ts1.md` (read its method and source keys first: `[P]` probe,
`[S]` script text, `[N]` npm registry, `[L]` GSAP licence page, all
2026-12-11). Technique study only; no copying, no plan to reproduce a
named site's look.

## 4. lusion.co

Pages seen: home, `/about`, `/projects/devin_ai` (3 of 5).

### Stack seen

- Astro site (`/_astro/hoisted.*.js`, 1.25 MB raw, 298 kB wire) with one
  custom engine bundle; assets on a second host `lusion.dev`. `[P]`
- three.js r158: the bundle holds `REVISION="158"` and stamps
  `data-engine="three.js r158"` on the canvas. `[S]`
- Heavy shader use: 100 `ShaderMaterial` and 49 `RawShaderMaterial`
  strings, `EXRLoader`, matcap code, `InstancedMesh`, many `Points`,
  `DeviceOrientation` code (tilt input on phones). `[S]`
- No GSAP and no Lenis strings: motion and scroll are the studio's own
  code. `[S]` No `ScrollTrigger` global. `[P]`
- Fonts: Aeonik (three files, a licensed face), IBM Plex Mono (open
  licence) and a 2 kB `LusionMono` subset. `[P]`
- Newsletter form uses Cloudflare Turnstile; Vimeo embed for the reel
  on project pages. `[P]`
- Google tag only. `[P]`
- Custom binary geometry `.buf` files (20 files, 2.0 MB) and a 589 kB
  EXR matcap. `[P]`

### Notable sections

Home (captured in order): `[P]`

1. Loader: black screen, the logo mark and a 000 to 100 counter in the
   corner.
2. Hero: a rounded window (20 px corners) on a pale lilac page
   (`#f0f1fa`) holding a live WebGL scene of glossy cross-shaped parts in
   black, white and electric blue (cursor response not tested). The pale
   page, the nav pills ("Let's talk", "Menu") and "Scroll to explore"
   sit on the DOM above it. A fixed full-screen canvas (1440x900)
   sits behind everything.
3. Statement: large type "Bold Ideas, Brought to Life" while a blue
   ribbon curve sweeps across the page; a small video card appears in a
   skewed frame.
4. Reel: a "Play reel" label over a card that grows to a full-bleed
   video with perspective warp, then settles; the reel is a 3.3 MB mp4
   loaded on demand.
5. Featured work: a two-column card grid of project covers.

`/about`: a full-screen scene of a figure on a moon-like terrain under
a beam of light with a particle cloud; a giant outlined "LUSION"
wordmark distorts and wipes as you scroll, then settles into a
two-line statement bottom-left and bottom-right. Terrain is a 388 kB
`.buf` plus a 1.09 MB height and shadow texture. `[P]`

Project page: a 3.4 MB hero video, a second 1.3 MB video, Vimeo
player, and the same persistent canvas behind the page. `[P]`

### Motion system

- Native scroll is switched off (`overflow:hidden`, page height 900 px);
  the page moves by its own virtual scroll with a thin custom scrollbar
  on the right. `[P]`
- Transitions between pages happen inside the same canvas (the canvas
  persists across `/about` and project pages). `[P]` `[judgment]`
- Audio: 16 `.ogg` files (1.27 MB) are loaded for sound cues. `[P]`
- Easing and timing values: not found.

### 3D

- three.js r158 with house shaders; matcap lit parts, EXR environment,
  instanced and point-based particles. `[S]`
- Models in compact binary `.buf` format rather than GLB: 20 files,
  2.0 MB. Textures webp (38 files, 5.2 MB) and png. `[P]`
- Post-processing: no `EffectComposer` string; effects are inside the
  custom pipeline. Bloom or depth of field: not found. `[S]`

### Type and colour

- 31 root variables: `--color-off-white:#f0f1fa`, `--color-blue:#1a2ffb`,
  `--color-green:#c1ff00`, `--color-purple:#8832f7`, `--color-black`,
  `--global-border-radius:20px`, a 12-column grid with `--grid-gap:2vw`,
  fluid padding `max(5vw, 40px)`. `[P]`
- Aeonik 400 and 500 for display and body, IBM Plex Mono for labels. `[P]`

### Speed (lab)

| Page | LCP | CLS | Weight | Requests |
|---|---|---|---|---|
| home desktop | 1.34 s | 0 | 23.3 MB | 154 |
| home mobile | 1.33 s | 0 | 9.6 MB | 101 |
| /about | 1.16 s | 0.002 | 5.1 MB | 92 |
| project page | 1.61 s | 0 | 16.2 MB | 93 |

Source `[P]`. Note: about 7.7 MB of the desktop home figure is five
1.5 MB Cloudflare challenge responses, not site assets, so the site's
own weight is nearer 15 MB. Scripts 529 kB on the wire.

### Phone and reduced motion

- Phone: a different, lighter set (9.6 MB), still full WebGL; the big
  files are the character textures (about 450 kB each) and a tunnel
  model. `[P]`
- Reduced motion: no `prefers-reduced-motion` in CSS or script; the
  scene and audio load as usual (19.4 MB against 23.3 MB is run
  variance, not a saving). `[P]` `[S]`

### Accessibility seen

- No `main`, `nav` or `footer`; one `header`; one `h1` (a long
  descriptive sentence, 36 px) and a few headings; 12 buttons, 5 aria
  labels, no skip link, no canvas label. `[P]`
- 96 images on `/about`, all with empty alt. `[P]`

### Arabic and right-to-left `[judgment]`

- `lang="en"`, no `dir`, no alternate pages. The slanted frames, the
  scroll-to-explore rail on the right and the per-letter outlined
  wordmark are direction-bound; RTL would need mirrored layout and a
  new wordmark treatment.

## 5. activetheory.net

Pages seen: home only, which returned the "not supported" screen in our
lab (1 of 5). Everything below is from the unsupported screen and from
the site's own script file.

### Why the lab saw no site

- Our lab GPU is software rendering (SwiftShader). The site's script
  contains a graphics-card list and grade system: `GPU.TIER`,
  `GPU.M_TIER` (mobile tier), `GPU.BLOCKLIST`, letter grades from "A++"
  down to "F", and block-list entries such as `swiftshader`,
  `basic render driver`, `mali-4`, `sgx543`. Blocked devices see "Your
  browser is not supported" over a still background. `[S]`
- Result: no sections, no motion, no 3D could be observed. All of the
  following is from file text only. Both desktop and phone runs got the
  same screen. `[P]`

### Stack seen

- A proprietary engine: the script `app.<hash>.js` (1.82 MB raw, 341 kB
  wire) is built on a framework called `Hydra` (178 mentions,
  `Hydra.ready`, `Hydra.LOCAL`) with a class-registration pattern, and
  has no `WebGLRenderer` string. So it is not three.js-based. `[S]`
- Loaders for Draco and glTF, KTX2 through the Basis `KTX2File` class,
  `OffscreenCanvas` (6), a worker file `hydra-thread.js` (13 kB), an
  `AudioWorklet`, one bloom pass class, fluid and curl-noise code,
  `requestVideoFrameCallback`. `[S]`
- Google tag, a Google Cloud function endpoint, a font `NB Architekt`
  (19 kB woff2, a licensed face). `[P]`

### Asset manifest (a rare direct view)

The script lists its own files: 351 entries, 183.8 MB in all. `[S]`

| Type | Files | Size |
|---|---|---|
| JSON (geometry data) | 63 | 115.1 MB |
| PNG | 97 | 31.5 MB |
| BIN (particle and mesh data) | 61 | 18.5 MB |
| JPG | 75 | 15.6 MB |
| KTX2 | 52 | 3.2 MB |

Folders by file count: `tree_room` 91, `pbr` 83, `room` 66, `hexgrid` 20,
`panels` 16, `work` 16, `particles` 11, `logo_animation` 10. The largest
single file is a 33 MB tree geometry JSON. This is the whole experience,
not one page load; the loader streams rooms as the visitor moves. `[judgment]`
It shows the scale of a top studio piece: hundreds of megabytes of
authored 3D, loaded in parts.

### Motion, 3D, type, colour

- Not found. The unsupported screen is white mono caps on near-black
  with a faint blue particle image (`unsupported-bg.jpg`, 188 kB). `[P]`

### Speed (lab)

Unsupported screen only: 0.75 MB, 19 requests, LCP 0.18 s, CLS 0. `[P]`
Not the experience.

### Phone, reduced motion, accessibility

- Phone: same unsupported screen. `[P]` The grade system has a separate
  mobile tier, so a phone with a real GPU would get a graded build. `[S]`
- Reduced motion: no `prefers-reduced-motion` string in the script. `[S]`
- Accessibility: the fallback is one `h1` and no alternative content: a
  visitor on a blocked device gets nothing about the studio. `[P]`
  `[judgment]` Our builds must carry a real fallback.

### Arabic and right-to-left `[judgment]`

- `lang="en"`; own engine and text renderer, so Arabic would be a
  custom text pass. Not ready.

## 6. zentry.com

Pages seen: home, `/about` (2 of 5). The site has changed since its
well-known earlier form: it is now a Nuxt (Vue) site about an "agentic
OS". `[P]`

### Stack seen

- Nuxt 3 (`__NUXT__`, `/_nuxt/` chunks): 95 scripts, 3.2 MB on the wire,
  the heaviest script weight of the seven. Largest: `entry` 959 kB, a
  `physics` chunk 711 kB, a Spline component chunk 557 kB, a player
  wrapper 193 kB. `[P]`
- three.js in its own 178 kB chunk. `[S]`
- Spline scenes: `B1.splinecode` 892 kB and `A1_update.spline` 1.0 MB
  from the site's CDN, plus `@splinetool/modelling-wasm` (182 kB) from
  unpkg. Spline is a hosted 3D editor and runtime. `[P]`
- Rive: `sting.riv` (2 kB) with `rive.wasm` (387 kB) from unpkg. `[P]`
- GSAP 3.13.0 (licence banner "Subject to the terms at gsap.com/
  standard-license"), `ScrollTrigger` global, `SplitText`, `Draggable`,
  `Flip`. `[P]` `[S]`
- Lenis smooth scroll: `<html class="lenis lenis-smooth">`. `[P]`
- A `ScrollyVideo` chunk (162 kB): scroll-scrubbed video. `[P]`
- Three wasm files, 654 kB in all. `[P]`
- 43 stylesheets (38 kB), a Cloudinary-style image CDN. `[P]`

### Notable sections

Home headings (the home visuals were not captured, see below): zApp
layer "zTERMINAL", Agentic AI layer "zAI", Data layer "zDATA", "zApp
RADIANT", "ZIGMA", "Redefine reality", "Human life powers AI", "Who we
are", "Key metrics", "World-class backers". `[P]` 8 `section`s. `[P]`

- In our lab the Z-mark preloader stayed on screen for the full 15
  seconds (software GL could not finish the scenes) although the DOM
  held the full content. A loader that gates on 3D readiness is a risk
  on weak devices. `[P]` `[judgment]`
- 15 `<video>` elements (mp4 and webm, loop, muted, playsinline, no
  `autoplay` attribute, poster frames), used as product loops and
  scrubbed clips; 1.0 to 1.3 Mpx each. `[P]`

`/about` (captured): `[P]`

1. A giant condensed black "ABOUT ZENTRY" headline over pale lilac, with
   a violet 3D-tilted card carrying the logo mark.
2. A dark section where oversized words slide in from the left edge
   ("DATA LAYER") beside a small mono paragraph.
3. "Zentry at a glance": staggered dark stat cards with oversized
   italic numerals (500K+, 24B+, 970GB+).
4. Careers and contact cards, then a violet-to-lilac gradient footer
   with link columns.

### Motion system

- Smooth scroll by Lenis on native scroll; section choreography by GSAP
  ScrollTrigger; split text for the headings; scroll-scrubbed video. `[P]`
- Easing and timing values: not found.

### 3D

- Spline-authored scenes in the Spline runtime plus a physics chunk and
  Rapier-style wasm (names only; engine not confirmed). three.js is
  present for the rest. Models and textures are inside `.splinecode`
  files, so they cannot be inspected. `[P]` `[S]`
- Post-processing: not found.

### Type and colour

- Display face `ZENTRY` (8 kB woff2, a tiny custom subset, extra
  condensed, all caps). Body Roboto Mono (33 kB woff2, 14.4 px). `[P]`
- Palette: violet `#5542FF` page, lavender `#DFDFF2` text, black cards,
  lilac gradients. Tokens are few: `--sideMargin:1.6rem`,
  `--headerMargin:8rem`. `[P]`

### Speed (lab)

| Page | LCP | CLS | Weight | Requests |
|---|---|---|---|---|
| home desktop | 1.10 s | 0.108 | 6.1 MB | 173 |
| home mobile | 0.91 s | 0.001 | 5.0 MB | 140 |
| /about | 3.83 s | 0.44 | 44.8 MB | 179 |

Source `[P]`. `/about` carries six PNGs of 3.1 to 13.0 MB each (41.7 MB
of images); the LCP is a 7.6 MB PNG. This is a clear case of an
unoptimised image set: a good lesson in what our build must not do.
`[judgment]`

### Phone and reduced motion

- Phone: 5.0 MB, same 3.2 MB of script, two canvases, scrolls natively
  (11 928 px). `[P]`
- Reduced motion: one `prefers-reduced-motion` CSS rule exists; the
  transfer and the 15 videos were unchanged. Weakly honoured at most. `[P]`

### Accessibility seen

- One `main`, seven `nav`, one `footer`, no skip link. 15 images, all
  with alt. Every display title is an `h1` (19 on the home page, 25 on
  `/about`), which breaks the heading outline. 26 buttons, 12 aria
  labels. `[P]`

### Arabic and right-to-left `[judgment]`

- `lang="en"`, no `dir`. The Latin-only condensed display face and the
  mono body have no Arabic glyphs; stat cards with italic numerals would
  need an Arabic-capable pairing and mirrored staggering.
