# GSAP, anime.js, three, PixiJS and D3: movement, depth, 3D, data

Read when a HyperFrames (or other page-based) piece needs easing
timelines, 3D, filtered 2D graphics or a data chart. All of them ran
inside HyperFrames 0.10.15 and rendered here. The product keeps GSAP
out by the owner's choice (LEDGER 4dx), not because its licence bars a
paid product: use anime.js (the licence rule is below).

Verified: 2026-12-06: gsap 3.15.1, animejs 5.0.0, three 0.187.0,
pixi.js 8.23.0, d3 7.9.2 [S53][S60][S61][S62][S65][S66]

## Licence rules, one line each (no legal advice)

- GSAP: re-read 2026-12-14, the "Standard No Charge" agreement
  (effective 30 April 2025, modified 30 May 2025) permits use on any
  website, web app or digital interface, and its FAQ says commercial use
  is covered, the former members-only plugins included [S8800]. The
  only bar is use inside a tool that lets users build animations
  without code in competition with Webflow's. The page's plain-English
  summary still speaks of end users being charged no fee; the agreement
  has no such clause, so where the two differ the agreement governs
  and counsel confirms [S8800]. The licensor may end it for breach and
  amend it by posting [S8800]. GSAP is free, not open source,
  and its owner can change the terms. It stays out of the MubinFlow
  product (LEDGER 4dx, the owner's decision); a doubt also remains if
  clients ever edit animations in its screens. Use anime.js.
- anime.js 5.0.0: MIT. HyperFrames drives it through `window.__hfAnime`;
  the survey and this unit both rendered it, identical bytes across runs
  [S66][S65].
- three and PixiJS: MIT [S60][S61]. D3: ISC, also permissive [S62].

## GSAP (kept out of the product) and anime.js

GSAP is the timeline engine HyperFrames' own documents assume; anime.js
is the engine of the pack's skeleton ([tool-hyperframes.md]
(tool-hyperframes.md)). Rules that held in the render [S52][S65], in
either engine:

- Place tweens at absolute times; give both ends of every tween
  (`fromTo` in GSAP, `[from, to]` arrays in anime.js).
- Finite repeats only, no `repeat: -1` or `loop: true`.
- A counter is a tweened object with `onUpdate`.
- A path with GSAP's `MotionPathPlugin` and absolute points drew the
  shape at (0, 0) and off its path at some frames; a hand-written bezier
  driven by a progress tween was exact (the cubic `(1-p)^3 P0 + 3(1-p)^2
  p P1 + 3(1-p)p^2 P2 + p^3 P3`, set in `onUpdate`). The same hand-written
  bezier works in any engine: check frames on a path before trusting a
  plugin.

## three: depth and 3D

Vendor `three.module.js` and `three.core.js` into `lib/` (the first
imports the second by relative path) and load as a module:

```
<canvas id="th" width="1080" height="480"></canvas>
<script type="module">
import * as THREE from "./lib/three.module.js";
const canvas = document.getElementById("th");
const r = new THREE.WebGLRenderer({ canvas, antialias: true,
  preserveDrawingBuffer: true });
r.setSize(1080, 480, false);
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(40, 1080 / 480, 0.1, 100);
cam.position.set(0, 0, 8);
scene.add(new THREE.AmbientLight(0xffffff, 0.5));
const dl = new THREE.DirectionalLight(0xffffff, 2.5);
dl.position.set(3, 4, 5); scene.add(dl);
const box = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2),
  new THREE.MeshStandardMaterial({ color: 0xffb400, roughness: 0.4 }));
scene.add(box);
function renderAt(t) { box.rotation.set(t * 0.9, t * 1.3, 0);
  r.render(scene, cam); }
renderAt(0);
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
</script>
```

- Draw only from the seek time; never a `requestAnimationFrame` loop or
  a clock. `preserveDrawingBuffer: true` keeps the frame for capture.
- Software graphics (no GPU) rendered it; a 6 s page with a box, a
  textured plane and three other libraries took 23 s and was identical
  twice. A heavy scene (large meshes, shader compiles) must register a
  promise in `window.__hf.buildReady` so the host waits [S52].
- Arabic in 3D: draw the text on a 2D canvas first (with `ctx.direction
  = "rtl"`, the loaded font) and use it as a `CanvasTexture`; it
  came out joined and in order on a plane that turned. Wait for
  `document.fonts.load(...)` before drawing the canvas.
- A product turn needs a real model; a drawn box is a test, not a
  product ([three-d-literacy.md](three-d-literacy.md)).

## PixiJS: filtered 2D

`pixi.min.js` is a global-script build (`PIXI`). Version 8 starts
asynchronously, so register the build:

```
window.__hf.buildReady["pixi"] = (async () => {
  await document.fonts.load('700 60px Ar', "مصمم");
  app = new PIXI.Application();
  await app.init({ width: 1080, height: 480, background: "#243447",
    autoStart: false, preference: "webgl", antialias: true });
  document.getElementById("px").appendChild(app.canvas);
  const t = new PIXI.Text({ text: "مصمم لأجل دبي", style: {
    fontFamily: "Ar", fontSize: 90, fill: 0xffffff, fontWeight: "700",
    padding: 40 } });
  t.anchor.set(0.5); t.position.set(540, 240); app.stage.addChild(t);
})();
window.addEventListener("hf-seek", (e) => { /* set positions from
  e.detail.time */ app.render(); });
```

`autoStart: false` stops its own ticker; `app.render()` is called from
the seek. **Arabic needs `padding`**: with none, the lower part of the
glyphs was cut flat and the last letter lost its dots; with `padding:
40` the line was whole. A blur filter on a shape worked.

## D3: a chart in SVG

Vendor `d3.min.js`. Build scales and shapes once, then move values from
a GSAP tween's `onUpdate`; do not use D3's own transitions (they run on
the clock) [S52]:

```
const x = d3.scaleLinear().domain([0, 1250]).range([0, 560]);
const st = { p: 0 };
tl.to(st, { p: 1, duration: 3, ease: "power2.out", onUpdate: () => {
  rows.select("rect").attr("width", (d) => x(d.v) * st.p); } }, 0.5);
```

A four-bar chart with English and Arabic labels (SVG `text` with a font
file and `direction="rtl"`) rendered in 17 s; the Arabic was shaped and
the numbers counted. Honesty rules for moving charts (zero baseline, one
scale, labels that do not move) are in
[animated-data.md](animated-data.md).

### What makes three look expensive or cheap

Rig: a lit sphere (standard material) crossing the frame, a thin white
bar, a floor; 1080 x 960, software graphics, 18 frames each (about 52 s a
render here, so cost counts); method in the research note [S65].

- **Anti-aliasing.** `new THREE.WebGLRenderer({ antialias: true })`; the
  default is off. Off: stair-stepped edge, 5 intermediate grey levels
  along the bar; on (multisampling): 29; plus `renderer.setPixelRatio(2)`
  with the canvas shown at half size: 114 and the cleanest edge at 8x
  zoom. Render time did not change measurably in software (52, 52, 54 s).
- **Tone mapping and colour.** `renderer.toneMapping =
  THREE.ACESFilmicToneMapping` rolled the specular highlight from a
  clipped 255 to 247 and made the floor darker and bluer (mean (54, 67,
  83) to (35, 53, 74)): less plastic, more filmic. Output is sRGB by
  default; keep the output in sRGB and set the file tags afterwards
  ([tool-ffmpeg-assembly.md](tool-ffmpeg-assembly.md)).
- **Shadows.** `renderer.shadowMap.enabled = true`, `light.castShadow`,
  `mesh.castShadow`, `floor.receiveShadow`, `PCFSoftShadowMap`,
  `shadow.mapSize` 2048. Without it the sphere floated over the floor;
  with it a soft-edged contact shadow sat under it. Weight is shadow plus
  motion plus blur, not shine.
- **Sub-frame motion blur.** Three has none. Render the scene at times
  spread across the shutter and average into a 2D canvas (the running
  average with `globalAlpha = 1 / (i + 1)`, in
  [tool-canvas-svg-webgl.md](tool-canvas-svg-webgl.md)). With 4 samples
  a fast sphere (over 50 px a frame) showed three ghost edges, not
  blur: use more samples, at linear cost.
- **Easing and weight.** Drive position from an eased `u` (the bounce
  height above was `abs(sin)` of it) and let something react: a landing
  needs a squash of a few frames and a shadow that tightens; a hard stop
  at constant speed reads as weightless [judgment] (principles-as-
  numbers.md).
- **Frame pacing.** Seek-driven, so exact: the same time gives the same
  frame; a heavy scene costs time, not pacing.

## Motion and Lenis for the live web, read 2026-12-14

For a page people scroll (not a video render) the product's pair is
Motion (the `motion` package) and Lenis, both MIT [S16006][S16008].
GSAP stays out (LEDGER 4dx). Facts from their own references:

- `animate()` comes in two sizes: mini (3.2 KB, native Web Animations
  only) and hybrid (22 KB, adds independent transforms, CSS variables,
  SVG paths with `pathLength`, sequences, colours and plain objects)
  [S16006]. Rule: start with mini for opacity, a single transform
  string and registered CSS properties; import hybrid only when the
  piece needs a sequence, a path draw or x/y/scale animated apart.
- Springs: give `duration` plus `bounce` (0 critically damped, 1 very
  bouncy, below 0 overdamped, no overshoot) for a spring that lasts
  exactly its duration; `visualDuration` plus `bounce` for a spring
  that carries the velocity of what it interrupts, which is what a
  draggable or an interrupted menu needs. Giving stiffness, damping or
  mass overrides both. A spring with zero damping never ends [S16006].
- `stagger(0.1)` in `delay` spaces many elements; `arc()` in
  `transition.path` curves a move such as add-to-basket [S16006].
- `scroll()` is scroll-linked (value bound to progress, 3.8 KB, runs on
  the browser's `ScrollTimeline` where it exists); `inView` is
  scroll-triggered. Pin with `position: sticky`, not with script
  [S16007][S16003].
- Lenis defaults: `duration` 1.2 s, `lerp` 0.1 (a set `lerp` makes
  `duration` useless), `smoothWheel` true, `syncTouch` false,
  `anchors` false (anchor links do nothing while it scrolls unless
  enabled), `autoRaf` false (call `lenis.raf(time)` or set it)
  [S16008]. Mark nested scrollers, modals and iframes with
  `data-lenis-prevent`.
- Lenis limits, stated by its authors: no CSS scroll-snap (use its snap
  package), capped to 60 fps on Safari and 30 fps in low power mode,
  smooth scroll stops over an iframe, fixed elements can lag on older
  macOS Safari, `syncTouch` can misbehave on iOS [S16008].

## Choosing

- Native CSS or Motion mini against Motion hybrid: CSS and mini fit a
  hover, a reveal, a menu; hybrid fits a sequence, a path draw or a
  chart count. Do not ship the 22 KB engine for one fade.
- CSS scroll-driven animation (`animation-timeline`) against Motion
  `scroll()`: CSS for a progress bar or a simple reveal on modern
  browsers, with a plain page where it is unsupported; Motion when the
  value feeds JavaScript (a counter, a canvas) or needs one code path
  everywhere [S16003].
- Lenis against native scroll: Lenis fits a brand story page where the
  motion is the product and the audience is on laptops and recent
  phones. It does not fit a form, a booking flow, a checkout or a
  page full of nested scrollers and iframes; there native scroll wins
  on reliability, accessibility and speed. Never run Lenis for a
  visitor with reduced motion set: skip it, as in
  [reduced-motion-and-lottie-weight.md]
  (reduced-motion-and-lottie-weight.md) [S16001].
- anime.js against Motion: anime.js for a HyperFrames render, where the
  host seeks time; Motion for the live page.
- three, PixiJS or D3: three for real depth, PixiJS for a filtered
  2D scene with many sprites, D3 (or plain SVG) for a chart.

Traps: smooth scroll plus `scroll-snap` fighting each other; a scroll
animation that measures layout on every frame; Lenis loaded on every
route including the booking page; a spring that overshoots a price or
a legal line.

## Failure modes met

- three: none beyond the clock rule; a texture drawn before the Arabic
  font loaded would use a fallback face.
- Pixi: Arabic cut at the bottom without `padding` (seen in frames).
- Any library that animates by itself (CSS transitions, `requestAnimationFrame`
  loops, D3 transitions) drifts from the timeline and fails the
  repeat-render checksum test.

## Checks on the output

Frames at three times per library, looking for cut glyphs, a black
canvas (a WebGL context that did not start), and elements at the origin
corner (a position never set). Then render twice and compare checksums.
