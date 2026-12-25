# Studio survey, part 1: engines, type, transitions, 3D, effects

Part of `s3-studio-open-source.md`. Facts read or run on 2026-12-06.

## How to read the tables

- Ver, Date: latest release on the registry (`npm view`) and its month
  as yy-mm. Read from the registry.
- Lic: the licence as read from the licence file in the package
  tarball or the repository. `*` means only the registry field was
  read (no file in the tarball). Terms beyond the name are in the
  notes below the table.
- KB: unpacked size on the registry. `-` means not an npm package.
- HL: runs headless and deterministic, `y`, `n` or `?`, then the
  source: `R` run here, `P` read on the project's page, `N` not
  checked.
- AR: Arabic and right-to-left, `ok`, `x` (breaks), `-` (not
  relevant) or `?`, then the same source letter.
- `hf` in a name means the HyperFrames repository.
- V: verdict. `B` build in, `S` study only, `L` leave.

No claim of quality is made beyond what was observed and noted.

## 1. Render core and timeline engines

| Name | Ver | Date | Lic | KB | HL | AR | V |
|---|---|---|---|---|---|---|---|
| hyperframes (CLI) | 0.10.15 | 26-12 | Apache | 27067 | yR | okR | B |
| @hyperframes/core | 0.10.15 | 26-12 | Apache | 5325 | yR | okR | B |
| @hyperframes/producer | 0.10.15 | 26-12 | Apache | 3792 | yR | okR | B |
| animejs | 5.0.0 | 26-12 | MIT | 2403 | yR | okR | B |
| gsap | 3.15.1 | 26-11 | Standard | 6127 | yR | okR | S |
| motion | 15.0.1 | 26-12 | MIT | 1074 | ?N | ?N | L |
| @theatre/core | 0.7.2 | 24-05 | Apache | 882 | ?N | -N | L |
| @theatre/studio | 0.7.2 | 24-05 | AGPL | 21761 | ?N | -N | L |
| @tweenjs/tween.js | 25.0.0 | 24-07 | MIT | 218 | ?N | -N | L |
| popmotion | 11.0.5 | 22-08 | MIT | 297 | ?N | -N | L |
| @react-spring/web | 10.1.2 | 26-06 | MIT | 55 | ?N | -N | L |
| remotion | 4.0.548 | 26-11 | Remotion | 2155 | ?N | ?N | S |
| @mojs/core | 1.7.1 | 23-10 | MIT | 122 | ?N | -N | L |

Notes.

- HyperFrames: LICENSE file in the repository root and in
  `@hyperframes/core` is the Apache-2.0 text (read). The `hyperframes`
  tarball has no LICENCE file; its registry field says Apache-2.0.
  Rendered here with Chrome from the system, no GPU, FFmpeg 6.1.1:
  a 3 s, 1080p, 30 fps, 90-frame composition in 11.7 s on four
  cores. Two renders gave identical per-frame hashes. Details in
  part 4, proof 1. It seeks GSAP, CSS, anime.js, Lottie, three.js and
  Web Animations timelines (read: `docs/concepts/frame-adapters.mdx`).
  The CLI reports usage telemetry; `DO_NOT_TRACK=1` turned it off
  (run here). Releases are daily: pin the exact version.
- animejs: rendered through HyperFrames 0.10.15 with no GSAP; two
  renders identical (part 4, proof 2). The HyperFrames adapter text
  names v4; v5.0.0 worked with `window.__hfAnime` registration.
- gsap: free to use, but not under an open-source licence. See trap 1
  in part 4. Verdict `S`: the owner ruled no GSAP. HyperFrames' own
  template and skills default to it.
- @theatre/studio is AGPL while `@theatre/core` is Apache: the split
  is the trap, and neither is needed.
- remotion: not a dependency, as the studio design says (trap 2).
  Its `@remotion/*` helpers are mixed: see part 2.
- motion, tween.js, popmotion, react-spring, mo.js: overlap with
  anime.js and the HyperFrames adapters; not checked for seeking.

## 2. Easing and spring

| Name | Ver | Date | Lic | KB | HL | AR | V |
|---|---|---|---|---|---|---|---|
| bezier-easing | 3.2.0 | 26-10 | MIT | 17 | ?N | -N | B |
| d3-ease | 3.0.2 | 26-11 | BSD-3 | 20 | ?N | -N | B |
| eases | 1.0.8 | 15-10 | MIT | 0 | ?N | -N | L |
| lenis | 1.3.30 | 26-12 | MIT | 520 | ?N | -N | L |

Notes.

- bezier-easing and d3-ease are plain functions of progress by design
  (not run here); they are the safe base for the studio's own named
  easings and springs. A damped-spring solver is a few lines to write
  from the public equation, with a closed form, so the same frame
  gives the same value.
- lenis is smooth scrolling for live pages; no use in a renderer.

## 3. Type in motion, text splitting, Arabic and right-to-left

| Name | Ver | Date | Lic | KB | HL | AR | V |
|---|---|---|---|---|---|---|---|
| splitting | 1.1.0 | 24-05 | MIT | 37 | ?N | xR | L |
| split-type | 0.3.4 | 23-10 | ISC* | 155 | ?N | xR | L |
| gsap SplitText | 3.15.1 | 26-11 | Standard | in gsap | ?N | ?N | S |
| harfbuzzjs | 1.6.4 | 26-10 | MIT | 1290 | ?N | ?N | B |
| opentype.js | 2.0.0 | 26-05 | MIT | 3557 | ?N | ?N | L |
| fontkit | 3.0.0 | 26-11 | MIT | 970 | ?N | ?N | L |
| bidi-js | 1.1.0 | 26-09 | MIT | 167 | ?N | ?N | B |
| troika-three-text | 0.54.0 | 26-11 | MIT | 866 | ?N | ?N | L |
| text-to-svg | 3.1.5 | 19-03 | MIT | 12983 | ?N | ?N | L |
| arabic-reshaper (npm) | 1.1.0 | 16-11 | LGPL-3 | 0 | ?N | ?N | L |
| typeit | 8.8.7 | 24-10 | GPL-3.0* | 93 | ?N | ?N | L |
| baffle | 0.3.6 | 16-08 | MIT* | 0 | ?N | ?N | L |

Notes: what breaks joined letters (run here, Chromium, Cairo Bold,
the line "مرحبا بكم في دبي", similarity to the unsplit line by SSIM).

| Way of splitting | SSIM | Result |
|---|---|---|
| one inline-block per word | 0.999 | joined, correct |
| one plain inline span per letter | 0.999 | joined, correct |
| one inline-block per letter | 0.859 | letters isolated, order wrong |
| per letter, with a transform | 0.859 | same break |
| per letter, with zero-width joiners | 0.903 | wrong forms |
| per letter span, opacity .99 | 0.986 | joined, faint blend marks |

- A transform needs an inline-block box, and an inline-block per
  letter breaks cursive joining. So Arabic is animated per word
  (or per line), and per letter only with properties that work on
  plain inline spans (colour, opacity, background-clip). Splitters
  that make one box per character (splitting, split-type, and the
  default of any `chars` mode) must not be used on Arabic.
- `Intl.Segmenter` with grapheme granularity gave the same pictures
  as per-letter spans: it does not fix this, it only keeps marks with
  their base letters.
- harfbuzzjs (shaping) and bidi-js (the Unicode bidirectional
  algorithm) are what a validator would use to measure shaped Arabic
  words and order mixed lines without a browser. Not run or read
  beyond the registry: pin only if the studio needs layout outside
  the page. Chromium shaped Arabic correctly by itself (proof 5).
- The npm `arabic-reshaper`: the registry field says GPL-3.0 but its
  LICENSE file is the LGPL-3.0 text (read). Either way it is not
  needed: a browser shapes Arabic itself.
- gsap SplitText is now free with GSAP; whether it handles Arabic was
  not tested (it is GSAP: see the licence trap). Not checked.
- FFmpeg `drawtext` (harfbuzz and fribidi are compiled in) shaped
  Arabic and put it right to left, but drew one letter as an empty
  box with Cairo: use libass for burned-in Arabic (part 3).

## 4. Transitions

| Name | Ver | Date | Lic | KB | HL | AR | V |
|---|---|---|---|---|---|---|---|
| gl-transitions | 3.7.0 | 26-12 | MIT | 24492 | yR | -N | B |
| gl-transition (lib) | 2.1.0 | 26-06 | MIT | 49 | ?N | -N | L |
| @gl-transitions/remotion | 2.0.0 | 26-11 | MIT | 86 | ?N | -N | L |
| ffmpeg xfade (filter) | 6.1.1 | - | GPL build | - | yR | -N | B |
| hf shader-transitions | 0.10.15 | 26-12 | Apache | repo | ?P | -N | S |
| hf registry blocks | main | 26-12 | Apache | repo | ?P | ?N | S |

Notes.

- gl-transitions 3.7.0: 482 GLSL shaders. Licence read in the file
  header of every shader: 479 say `License: MIT`, one says
  `BSD 3 Clause`, one `BSD 2 Clause`, one `License : MIT`. The two BSD
  files are `InvertedPageCurl.glsl` and `StereoViewer.glsl`: keep
  their headers. The package also ships SkSL, GLSL ES 3, WGSL and
  Metal versions, `llms.txt`, a catalogue JSON and an agent skill
  (`skills/gl-transitions/SKILL.md`, read as a listing).
- Run here: the 29 shaders that declare no parameters compiled and
  rendered in Chromium on SwiftShader (software WebGL, no GPU),
  each twice at the same progress, identical bytes every time
  (part 4, proof 3). The 453 with parameters were not run.
- ffmpeg `xfade`: ran here (circleopen). Fine for plain moves;
  the shader set is far richer.
- hf registry blocks (52 blocks, 4 components, 8 examples,
  listed from the repository tree): about 27 are transitions or shader
  effects (for example `light-leak`, `glitch`, `ripple-waves`,
  `swirl-vortex`, `transitions-*`). They carry no per-block licence
  field (read `registry.json`); the repository is Apache-2.0.
  Blocks that imitate other companies' interfaces (`spotify-card`,
  `x-post`, `tiktok-follow`, `reddit-post`, `instagram-follow`,
  `yt-lower-third`, `macos-notification`) are a trademark risk
  and are `L`. Block assets (such as texture masks) have no stated
  provenance: study the technique, rebuild the asset.

## 5. WebGL, shaders, 3D, post-processing

| Name | Ver | Date | Lic | KB | HL | AR | V |
|---|---|---|---|---|---|---|---|
| three | 0.187.0 | 26-10 | MIT | 20538 | yR | -N | B |
| postprocessing | 6.39.6 | 26-11 | Zlib | 2709 | yR | -N | B |
| @react-three/fiber | 9.8.2 | 26-10 | MIT* | 2343 | ?N | -N | L |
| @react-three/drei | 10.7.9 | 26-09 | MIT | 1713 | ?N | -N | L |
| @react-three/postprocessing | 3.2.2 | 26-10 | MIT | 492 | ?N | -N | L |
| three-stdlib | 2.36.1 | 25-11 | MIT | 25787 | ?N | -N | L |
| pixi.js | 8.23.0 | 26-11 | MIT | 78525 | ?N | -N | L |
| pixi-filters | 6.1.5 | 25-11 | MIT | 2628 | ?N | -N | L |
| ogl | 1.0.11 | 25-01 | Unlicense* | 413 | ?N | -N | L |
| regl | 2.1.1 | 24-11 | MIT | 1185 | ?N | -N | L |
| twgl.js | 7.0.5 | 26-12 | MIT | 1494 | ?N | -N | L |
| @babylonjs/core | 9.38.1 | 26-12 | Apache | 72646 | ?N | -N | L |
| lygia | 1.4.1 | 26-02 | Prosperity | 4028 | ?N | -N | S |
| shadertoy shaders | - | - | per shader | - | - | - | S |
| gl (headless-gl) | 8.1.6 | 24-10 | BSD-2 | 19934 | ?N | -N | L |

Notes.

- three 0.187.0 with postprocessing 6.39.6: a torus knot with
  physical lighting, bloom (mipmap blur), chromatic aberration and
  noise rendered in Chromium on SwiftShader in about 0.24 s a frame
  at 960 by 540; three renders of the same frame gave identical
  bytes (part 4, proof 4). The noise I chose was too heavy: my
  setting, not a fault of the library.
- Colour grading with look-up tables: `postprocessing` exports
  `LUT3DEffect` with `.cube` and `.3dl` loaders (found in its build
  file; not run). FFmpeg `lut3d` and
  `haldclut` ran here with a generated cube. Free LUT packs are
  mostly under their own EULAs (not read): generate the studio's own
  with `colour-science` (BSD-3) or OpenColorIO (BSD-3), part 2.
- pixi.js and pixi-filters are 2D WebGL filters (not run here): they
  overlap what three with postprocessing already gives, so leave.
- The react-three, drei, three-stdlib helpers are React or loader
  conveniences; the studio composes data, not React: not needed.
- lygia: shader function library. `LICENSE.md` is the Prosperity
  Public License: commercial use is a 30-day trial (trap 8).
  Study the techniques; write the functions again.
- Shadertoy: shaders are the authors' own and usually carry the
  site's default non-commercial licence; the terms page returned 403
  here (refused), so this is not checked. Study only.
- three.js example models and textures live in the repository, not
  in the npm package (the package holds code). Their licences vary
  by file and were not read: do not take assets from the repository.

## 6. Particles, SVG, path drawing

| Name | Ver | Date | Lic | KB | HL | AR | V |
|---|---|---|---|---|---|---|---|
| @tsparticles/engine | 4.6.0 | 26-11 | MIT | 1227 | ?N | -N | L |
| three.quarks | 0.18.0 | 26-11 | MIT | 1297 | ?N | -N | B |
| three-nebula | 13.3.0 | 26-09 | MIT | 1744 | ?N | -N | L |
| proton-engine | 7.1.5 | 25-03 | MIT | 2582 | ?N | -N | L |
| flubber | 0.4.2 | 18-03 | MIT | 86 | ?N | -N | B |
| svg-path-properties | 2.2.0 | 26-10 | MIT | 63 | ?N | -N | B |
| svgpath | 2.7.0 | 26-12 | MIT | 43 | ?N | -N | B |
| vivus | 0.4.6 | 21-04 | MIT | 143 | ?N | -N | L |
| polymorph-js | 1.0.2 | 19-10 | MIT* | 64 | ?N | -N | L |
| kute.js | 2.2.6 | 26-03 | MIT | 612 | ?N | -N | L |
| paper | 0.17.0 | 26-11 | MIT | 9195 | ?N | -N | L |
| roughjs | 4.6.6 | 23-11 | MIT | 166 | ?N | -N | L |
| @svgdotjs/svg.js | 3.2.8 | 26-08 | MIT | 2181 | ?N | -N | L |
| svgo | 4.1.0 | 26-08 | MIT | 1460 | ?N | -N | B |

Notes.

- Particles: three.quarks is GPU particles inside three.js, which
  suits one scene graph; tsparticles is 2D and DOM-driven. Neither
  was run. Particle state must be a pure function of time (seeded,
  stepped from frame 0 or computed in closed form); say so in the
  component, not in the library.
- SVG morphing and path drawing: flubber (shape morphing between
  paths, last release 2018, small) with svg-path-properties
  (lengths and points on a path) and svgpath (transforms) cover
  morph, draw-on and follow-path as pure functions. Not run.
  `@remotion/paths` (MIT, read) has similar helpers.
- svg-path-properties: registry field ISC, file text is MIT (read).
- svgo cleans SVG before it enters a composition; not run.
