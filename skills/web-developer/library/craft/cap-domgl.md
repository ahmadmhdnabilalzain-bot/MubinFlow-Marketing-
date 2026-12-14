# DOM to WebGL sync: real images, drawn by one canvas

Verified: 2026-12-14

Read this when a page needs images that bend, ripple or fly to full
screen in 3D, but must keep working without WebGL. Lab:
`lab/cap-domgl/` (Vite; OGL 1.0.11 and three r187 behind one adapter).
Shots in `lab/cap-domgl/shots/` (placeholder art, mechanics only).

## Technique

1. The page is plain HTML: `<a data-plane><img alt width height></a>`
   in a grid. CSS lays it out. Nothing about layout lives in GL.
2. One fixed `<canvas>` (z-index above tiles, below captions,
   `pointer-events: none`, `aria-hidden`) draws every image as a
   segmented plane at that tile's rectangle.
3. A single loop each frame: step Lenis, read every tile's
   `getBoundingClientRect()` in one batch, convert to centred y-up
   pixels, set each mesh, render. No cached positions, so resize and
   any scroll speed cannot drift.
4. Only after textures are uploaded does the script set
   `html[data-gl=on]`; CSS then hides the `<img>` with `opacity: 0`
   (never `display:none`: size, alt text and search stay).
5. No WebGL, reduced motion, low tier or an exception: `data-gl` stays
   `off`; the images are the page and the click opens a CSS fade.

## Evidence from the reference [S39600][S39601]

Lusion's projects page is a two-column grid of rounded thumbnails with
a tag line and a title under each, over one fixed full-viewport canvas.
It has zero `img` and zero `video` elements: the thumbnails live only in
the canvas. That is the reference look, but it fails the rule above:
with GL off the grid is empty and a crawler sees no images. We copy the
effect and keep the DOM images. Its home hero is a rounded 3D panel that
scrolls with the page. Phone behaviour was not captured (timeout under
software GL), so our phone path is our own design.

## Code pattern

The camera makes 1 world unit equal 1 CSS px at z = 0:

```js
const DIST = 1000;
camera.position.z = DIST;
camera.fov = 2 * Math.atan(vh / 2 / DIST) * 180 / Math.PI;
```

Rect to plane (`src/lib/sync.js`), then the mesh (`engines/*.js`):

```js
const r = el.getBoundingClientRect();
x = r.left + r.width / 2 - vw / 2;      // centred
y = -(r.top + r.height / 2 - vh / 2);   // y up
mesh.position.set(x, y, z);  mesh.scale.set(r.width, r.height, 1);
```

One clock (`src/lib/scroll.js`): Lenis with `autoRaf: false`, stepped
by our own `requestAnimationFrame` before the rect read. Scroll is then
set by JS in the same frame as the draw, so DOM captions and canvas move
together.

Adapter contract, identical for OGL and three.js:

```js
engine = createEngine(canvas, { segments });
engine.resize(vw, vh, dpr);
p = engine.plane(imgEl);        // texture from the live <img>
p.set(rect, { vel, hover, mouse, alpha, radius, rotX, rotY, z });
engine.render(now);
```

The gallery, hover, hero and scroll code never import OGL or three, so
swapping engines is one import. One GLSL pair (`lib/shaders.js`) runs
on both.

## Shader (shared)

- Cover fit in the fragment: `s = vec2(min(pa/ia,1.), min(ia/pa,1.))`,
  `uv = (vUv - .5) * s + .5`. Any plane shape, incl. full screen, fits.
- Scroll warp, vertex: `z = uVel * 160 * (1 - 4y^2)` px plus shear
  `x += y * uVel * .12`. `uVel` is Lenis velocity / 40, clamped to
  -1..1 and smoothed (`v += (t - v) * .15`).
- Hover ripple: ring `sin(r*26 - t*5) * exp(-r*4.5)` times `uHover`,
  in the pointer's uv, aspect corrected. It moves z by 34 px, offsets
  the sample uv by 0.05 and lifts brightness 25%.
- Rounded corners: box SDF in px, `smoothstep(-1, 1, d)` to alpha.
  The radius matches the CSS `border-radius` (14 px).

## Tuned values

| Item | Value |
|---|---|
| Plane segments | 24 x 24 desktop, 12 x 12 phone |
| DPR | `min(devicePixelRatio, 2)` |
| Velocity clamp, smooth | /40, 0.15 per frame |
| Hover damp | `1 - exp(-6 dt)`; pointer uv damp 12 |
| Hero flight | 1100 ms open, 800 ms close, ease in-out cubic |
| Hero arc | z +220 px, rotY 0.45 rad at mid-flight, `sin(pi e)` |
| Hero overscan | 110% of viewport so tilt never shows an edge |
| Hero tilt | rotY 0.12, rotX 0.08 rad from pointer |
| Cull margin | 80 px beyond the viewport |

## Click to hero

`lib/hero.js`: lock Lenis, tween the tile's rect to the overscanned
viewport rect with `lerp`, add the arc, fade the other planes to 0,
animate the corner radius to 0. At the end show the DOM `h2` and close
button (they hold focus: `role=dialog`, Escape closes). Close reverses
the same tween to the tile's live rect, then unlocks scroll. The final
frame of the flight equals the resting hero, so there is no jump.

## OGL or three.js

| | OGL | three.js |
|---|---|---|
| Size in the bundle | about 30 KB | about 170 KB min, tree-shaken |
| Shader built-ins | none: declare `position`, `uv`, matrices | added for you |
| Texture colour | raw sample | keep `NoColorSpace` |
| Result on the demo | identical | identical |

Pick OGL when the page only draws planes. Pick three when the same page
later needs models, lights or postprocessing. The recipe cost the same
either way because of the adapter.

## Phone and low tier

- Phone: same path, 12 segments, DPR cap 2, no hover. A tap sets the
  ripple origin and the ripple fades after 450 ms. Single-column grid.
- Reduced motion, `deviceMemory <= 2`, `hardwareConcurrency <= 2`, no
  WebGL, or `?gl=off`: the canvas never mounts. Images stay as they are
  (shot `fallback-p-grid.png`, `reduced-d-top.png`).
- If the GL boot throws, the `catch` sets `data-gl=off` and wires the
  CSS fade, so the failure is invisible to visitors.

## Pitfalls we hit

- OGL gave `'uv' undeclared`: it adds no attribute or matrix
  declarations. Prefix the vertex shader with them (three adds its own,
  so a shared source needs the prefix only on the OGL side).
- three: setting `colorSpace = SRGBColorSpace` made the picture dark,
  because the GPU decodes to linear and a raw `ShaderMaterial` never
  re-encodes. Leave the default.
- Letting the browser scroll natively while GL reads rects makes the
  canvas lag the DOM by a frame on compositor scroll. Drive scroll
  from our loop (Lenis) and read rects after it.
- Hiding images with `display:none` removes layout. Use opacity 0, and
  only after the first draw.
- Rotating a full-screen plane shows its edges; overscan 10%.
- Lighting a 24-segment plane is not needed: displacement only.
- A texture from a not-yet-decoded `<img>` is black. Await load first.

## Test

`node tools/shoot.mjs` (needs the dev server) writes stills, a warp
filmstrip, ripple, hero sequence and fallback shots for both engines,
and runs the drift check: during 90 forced scroll jumps it compares the
DOM rect with the rect last given to GL. Result for both engines:
worst error 0 px over 225 samples per engine.

## Images the agent must generate

No art is committed (rule: no placeholders). Before shooting, run the
8 jobs in `lab/cap-domgl/jobs.json` with `tools/gpu.mjs` (model
Z-Image-Turbo, 960x1200, seeds 3900-3907, ids `dune-01`..`dune-08`)
so the files land in `lab/cap-domgl/assets/generated/` (git-ignored;
the page reads `/assets/generated/dune-0N.jpg`). Prompts: aerial dune
photographs, one per palette (golden red, blue hour, salt flat, violet
haze, oasis edge, ember ridge, night sky, pale basin), no people. Our
earlier shots used procedural placeholders and prove mechanics only.

## Honest limits

Judged against [S39600]: the grid, rounded tiles, captions and the
bend/ripple feel match in kind. Not matched: its page also has a large
glass-like blob trailing the pointer and per-tile video; ours has no
final imagery yet (see above). Headless software GL gave no frame-rate data;
measure on a mid-range phone before shipping.
