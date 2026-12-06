# GSAP, three, PixiJS and D3: movement, depth, 3D and data in a page

Read when a HyperFrames (or other page-based) piece needs easing
timelines, 3D, filtered 2D graphics or a data chart. All four ran
inside HyperFrames 0.10.15 and rendered here.

Verified: 2026-12-06: gsap 3.15.1, three 0.187.0, pixi.js 8.23.0,
d3 7.9.2 [S53][S60][S61][S62][S65]

## Licence rules, one line each (no legal advice)

- GSAP: free to use, commercial work included, as long as end users are
  not charged a fee to use or reach any part of the product; if they
  are, GSAP asks for a paid Business membership; a one-time fee paid to
  a maker for a site or product counts as no charge; tools that let
  users build visual animations without code in competition with
  Webflow's are excluded [S53]. A paid render service for clients is a
  question for the owner to put to GSAP before it ships.
- three and PixiJS: MIT [S60][S61]. D3: ISC, also permissive [S62].

## GSAP

The timeline engine of HyperFrames; see
[tool-hyperframes.md](tool-hyperframes.md) for the registered paused
timeline. Rules that held in the render [S52][S65]:

- Place tweens at absolute seconds; use `fromTo`.
- Finite repeats only, no `repeat: -1`.
- A counter is a tweened object with `onUpdate`.
- A path with `MotionPathPlugin` and absolute points drew the shape at
  (0, 0) and off its path at some frames; a hand-written bezier driven
  by a progress tween was exact (the function and `gsap.set` in
  `onUpdate`; the cubic form `(1-p)^3 P0 + 3(1-p)^2 p P1 + 3(1-p)p^2 P2
  + p^3 P3`). Use the plugin only after checking frames on the path.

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
