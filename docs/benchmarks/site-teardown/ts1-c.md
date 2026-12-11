# Teardown TS1, part 3: abeto and Messenger, apple AirPods Pro page

Continues `ts1.md` and `ts1-b.md` (source keys `[P]` probe, `[S]` script
text, `[N]` npm registry, `[L]` GSAP licence page, all 2026-12-11).
Technique study only; no copying, no plan to reproduce a named site's
look.

## 3. abeto.co and Messenger

Pages seen: `abeto.co` home, `messenger.abeto.co` intro (2 of 5).

### Stack seen

- Same engine pattern as igloo: `App3D-290a0be4.js` (1.23 MB raw, 379
  kB wire), `libs/basis` and `libs/draco` wasm (310 kB), blob workers.
  `[P]` Inside: three.js, pmndrs postprocessing (`EffectMaterial`),
  GSAP 3.11.5, `InstancedMesh`, curl and simplex noise, bokeh. `[S]`
- Messenger: `App3D-DwM1eiaC.js` (1.93 MB raw, 494 kB wire) plus a
  `glyphworker` (92 kB) and a custom `.font` file (217 kB) for 3D text. `[P]`
- No DOM text or landmarks on either page. `[P]`

### Notable sections

abeto.co home is one screen. `[P]`

1. A yellow brush-stroke shape grows from a point and wipes the white
   page to yellow (a shader mask driven by a layered simplex-noise
   texture, `noise-simplex-layered.ktx2` 25 kB). `[P]`
2. A hand-drawn style peony fills the centre; the headline "We craft
   interactive realtime experiences" sits in the middle in a rounded
   sans (the headline is a baked texture, `headline.ktx2` 36 kB). `[P]`
3. Leaves and petals (instanced low-count Draco meshes, 1 to 2 kB each)
   drift across the screen; a framed border and a small email mark sit
   in the corners (`email.ktx2` 7 kB). `[P]`

Messenger intro: an illustrated planet of houses, trees, water and
cables with a chunky 3D title and a yellow "BEGIN" button. The planet
mesh is 329 kB; clouds, trees, waterfalls and splash effects are
separate small Draco files; water uses a 207 kB noise texture. `[P]`
Beyond "BEGIN" not seen (we do not click). The start button also gates
music (a 2.26 MB `.ogg`), the usual way to satisfy the browser sound
rule. `[judgment]`

### Motion system

- Scene timeline in GSAP; all motion is real time in the canvas; no CSS
  animation at all (`getAnimations()` empty). `[P]`
- Easing and timings: not found.

### 3D

- Stylised look comes from textures and shaders, not mesh weight:
  abeto.co total 957 kB; Messenger 5.8 MB. `[P]`
- 4 Draco meshes (5 kB) and 5 KTX2 textures (101 kB) on abeto.co. `[P]`
- Messenger: 15 Draco meshes (about 500 kB), 11 KTX2 (about 560 kB),
  lookup-table texture (`lut.ktx2`, 94 kB) for colour grading. `[P]`

### Type and colour

- abeto.co: warm yellow field, orange peony, brown leaves; headline in
  a soft geometric sans baked to a texture. Messenger: teal field,
  cream title blocks, yellow button. `[P]`
- No CSS tokens (one variable `--default-font`). `[P]`

### Speed (lab)

| Page | LCP | CLS | Weight | Requests |
|---|---|---|---|---|
| abeto.co desktop | n/a | 0 | 0.96 MB | 22 |
| abeto.co mobile | n/a | 0 | 0.96 MB | 21 |
| messenger desktop | n/a | 0 | 5.8 MB | 117 |

Source `[P]`. No LCP is reported because no DOM element paints. abeto.co
is the lightest experience of the seven: a good proof that a stylised
look can be under 1 MB.

### Phone and reduced motion

- Phone: same files; canvas resizes. Same 0.96 MB. `[P]`
- Reduced motion: no change, no handling found. `[P]` `[S]`

### Accessibility seen

- Empty DOM: no headings, links, landmarks, labels. The email link is
  drawn inside the canvas. `[P]`

### Arabic and right-to-left `[judgment]`

- Headline is a baked texture (English only). Messenger uses a custom
  glyph font. Both would need new art and shaped-text work for Arabic.

## 7. apple.com (AirPods Pro page)

Pages seen: `/airpods-pro/` (the page is now titled "AirPods Pro 3"),
and the head of the Arabic version `/ae-ar/airpods-pro/` (2 of 5).

### Stack seen

- No WebGL canvas and no framework globals. Apple's own modules:
  `main.built.js` for the page (881 kB raw), `ac-films` 7.5.2 for
  video sections (551 kB raw), a local nav module, a global header and
  footer module, `ac-analytics`, and `hls.js` 2.920 (882 kB raw) for
  adaptive video streaming. 15 scripts, 969 kB on the wire. `[P]`
- Videos: 16 `<video>` elements, three mp4 (8.8 MB) and two webm
  (2.3 MB) on desktop; separate `small_2x` files on mobile. `[P]`
- Images: 102 (jpg 45 files 2.2 MB, png 28 files 4.9 MB). `[P]`
- Fonts: SF Pro Text, Display and Icons, five woff2 files, 418 kB (a
  proprietary face, not for reuse). `[P]`
- Only Apple's own host plus one metrics host; no third-party scripts. `[P]`

### Notable sections

1. Sticky two-level nav: global bar, then a local bar with the product
   name and links (Overview, Hearing Health, Tech Specs, Compare) and a
   blue Buy pill; it stays pinned and the product name fades in as the
   hero leaves. `[P]`
2. Hero: a full-width video loop (5.9 MB mp4, 8 s), headline bottom
   left, price and Buy pill bottom right, a small pause button top
   right. The still "start frame" jpg paints first (1.29 MB, the LCP
   element) and the video replaces it. `[P]`
3. Feature carousel: rounded cards holding a still or video, with a
   bold lead phrase and a paragraph; neighbouring cards are faded, and
   previous and next round buttons sit below. Cards snap into place
   (`scroll-snap` appears in the file). `[P]` `[S]`
4. Dark full-bleed feature band: three icon columns (adaptive EQ,
   spatial audio, head tracking) over a looping abstract video. `[P]`
5. Second carousel with a coloured stat card ("4 more hours"), each
   video card carrying its own pause button. `[P]`
6. "Keep exploring" product cards, a compare strip and a long numbered
   footnote block. `[P]`
7. Start-frame and end-frame stills for sections such as noise control
   (998 kB and 713 kB): the section animates between stills and a video
   run, so something is on screen before video bytes arrive. `[P]`

### Motion system

- Video is the motion engine, not WebGL or a JS tween library. The page
  script writes `currentTime` 39 times and uses `requestAnimationFrame`
  81 times, `matchMedia` 18 times; the films module also uses
  `IntersectionObserver` and `canplaythrough` waits. So videos start,
  scrub or pause as they enter view. `[S]`
- Native scrolling throughout (page 28 936 px high at 1440): no smooth
  scroll library. `[P]`
- CSS: 35 keyframes, 3 rules with `animation-timeline` (CSS scroll-driven
  animation), 55 mask rules, 42 `clip-path`, 77 `backdrop-filter`
  (frosted nav). 27 animations running at capture. `[P]`
- Timings and easings: not read.

### 3D

- None in the browser; the 3D look is rendered offline and delivered as
  video and stills. `[P]` This is the cheapest "3D" a client can have:
  renders, not real-time. `[judgment]`

### Type and colour

- Body 17 px, `#1D1D1F` on white; display headlines semibold SF Pro
  Display at about 28 to 56 px with slight positive tracking; focus ring
  colour `#0071E3`; design tokens are named variables (`--sk-*`, `--r-*`)
  for body colour, margins and nav heights. `[P]`

### Speed (lab)

| Mode | LCP | CLS | Weight | Requests |
|---|---|---|---|---|
| desktop | 1.33 s | 0.055 | 20.0 MB | 118 |
| mobile | 1.16 s | 0.164 | 19.0 MB | 121 |
| reduced motion | 1.16 s | 0.705 | 8.7 MB | 114 |

Source `[P]`. Scripts 969 kB. 8.8 MB of media on desktop. The reduced
motion run is the instructive one: see below.

### Phone and reduced motion

- Phone: distinct smaller video files (hero 4.9 MB), same scripts,
  taller page ends at 25 991 px. `[P]`
- Reduced motion is honoured on purpose: the root gets a
  `no-reduced-motion` class only when allowed; with the setting on,
  the transfer fell from 20.0 MB to 8.7 MB (video is not fetched), and
  running animations fell from 27 to 7. Six reduced-motion CSS rules and
  three script branches exist. `[P]` `[S]`
- CLS rose to 0.705 in the reduced run, so replacing video with stills
  moved layout; a static fallback must keep the same box size. `[P]`
  `[judgment]`

### Accessibility seen

- One `main`, five `nav`, a footer, 236 aria labels, `aria-live` regions,
  108 buttons including a play-pause button per video (a user can stop
  moving content). 63 empty alts for decoration, one image missing alt.
  No skip link found by our check. `[P]` `[S]`

### Arabic and right-to-left (seen)

- The Arabic page exists at `/ae-ar/airpods-pro/` with `lang="ar-AE"` and
  `dir="rtl"` on `<html>`, and a UAE locale in the URL. `[P]`
  Its layout, fonts and media were not loaded or compared.
- Takeaway: a UAE-grade site has an Arabic twin on a locale path with
  `dir` set at the root; this is the bar to meet. `[judgment]`
