# Custom GLSL shaders: gradient, liquid, fluid, blob

Verified: 2026-12-14

## Technique

One fullscreen triangle, one `ShaderMaterial`, no textures unless the
effect needs a real image. Four demos in `lab/cap-shaders/` (Vite,
three r187, nothing else): `01-gradient`, `02-liquid`, `03-flow`,
`04-blob`. Each has a phone tier and a poster for reduced motion.
Finish every shader with the same two lines: film grain, then
triangular dither (`src/glsl/finish.glsl`).

## Who uses it

Lusion's hero is a live glossy 3D scene with a prismatic streak at the
pointer [S39300][S39216]. Unicorn Studio's hero is five framed shader
scenes: iridescent pink, blue and orange films, heavy grain, near-black
ground [S39301][S39217]. Both run WebGL2 with antialias off and cap
resolution, so the look comes from the shader, not from MSAA.

## Shared frame (all four)

```js
const stage = createStage(canvas, { lowScale: 0.7 }); // tier + resize
if (usePoster(stage)) return;       // html.poster shows the <img>
loop(stage, (t, dt) => { u.uTime.value = t; renderer.render(...); });
```

- `ColorManagement.enabled = false`, `outputColorSpace = Linear`.
  Palette tokens are display-space hex, mixed and dithered in the
  shader. Otherwise the tokens drift and dither lands on the wrong
  curve.
- Triangle, not quad: `position (-1,-1) (3,-1) (-1,3)`, uv `(0,0) (2,0)
  (0,2)`. No diagonal seam, one less vertex.
- `detectTier()` has no three import: `poster` (reduced motion,
  software GL, no WebGL2), `low` (coarse pointer, <=4 cores or <700
  px), `high`. `renderSize()` caps DPR and a 2560x1440 pixel budget,
  the same numbers Lusion ships [S39216].
- Loop skips frames when off screen (`IntersectionObserver`) or the
  tab is hidden. `?still=1&t=3` pins the clock for captures.
- `window.__ready` flips after 3 frames; Playwright waits on it.

## 01 Gradient mesh

Two-pass domain warp (Quilez): `q = fbm(p)`, `r = fbm(p + 1.2 q)`,
`h = fbm(p + 1.4 r)`. Ramp by `h` through ink, deep, electric, rose,
coral, sand; mix a second weight from `r.x` so hue is not only height.
Treat `h` as a height map: `dFdx/dFdy` give a normal, a light that
follows the cursor gives the silk sheen. Simplex from webgl-noise
[S39302], MIT.

| Value | Desktop | Phone |
| --- | --- | --- |
| field scale | `p * 0.62` | `p * 0.5` |
| octaves | 5 | 3 |
| fbm gain | 0.42 (not 0.5) | same |
| grain amount | 0.05 | 0.05 |
| time | `t * 0.05` | same |

Gain 0.5 with 5 octaves read as marble (first shot). Frequency 1.5 was
worse. Low frequency plus gain 0.42 reads as silk. Keep the copy zone
calm: mix toward ink by 0.62 behind text (left on desktop, bottom on
phone). Grain is luminance weighted so shadows stay clean.

## 02 Hover lens and liquid transition

Two screenshots of real pages (`tools/make-screens.mjs`: 1280x800 and
390x844, 1.5x and 2.5x), mipmapped, anisotropic. Card drawn with a
rounded-box SDF and a soft shadow, so nothing is a DOM overlay.

- Front: `edge = p*1.9 - 0.45 - diag + fbm*0.55`; `mix = smoothstep(
  -0.06, 0.06, edge)`; `band = 1 - |edge|/0.22`, smoothed.
- Push both screens along `(0.9,-0.55) * band * 0.016 * sin(pi p)`.
  Sample R, G, B at `1+s`, `1`, `1-s` times the offset (prism).
- Rim: `exp(-|edge|*46) * sin(pi p)` added as a pale line.
- Hover lens: gaussian at the smoothed pointer, displaced by minus
  pointer velocity plus a small radial push. Idle lens 0.005 uv, at
  full speed 0.021 uv.
- `p` eases with `1 - exp(-dt*2.6)`, click or button flips 0/1. The
  button has `aria-pressed`; the canvas is not the only control.

Pitfall: first values (push 0.075, noise 0.04, split 0.35) shredded
every label. Distortion must stay under about 0.02 uv or the product
screen stops being readable. Reveal contrast does the work, not warp.

## 03 Cursor fluid

Stable fluids (Stam): curl, vorticity confinement, divergence,
12 to 24 Jacobi pressure iterations, gradient subtract, semi-Lagrangian
advection. Half-float targets, linear filter, ping-pong `Pair` class in
`src/lib/fluid.js`; passes are strings in `fluid-shaders.js`. Check
`EXT_color_buffer_float`; if missing, fall back to the poster.

| Value | Desktop | Phone |
| --- | --- | --- |
| velocity grid | 128 | 64 |
| dye grid | 768 | 256 |
| Jacobi iterations | 24 | 14 |
| vorticity | 24 | 24 |
| pressure keep | 0.8 | 0.8 |
| velocity decay | 0.35 /s | same |
| dye decay | 0.9 /s | same |
| splat radius | 0.0016 | same |
| force | `dx * 5200` | same |

Premium, not toy: dye amount scales with pointer speed
(`0.08 + 0.3 * min(1, |d|/2500)`), so slow moves do not pile into a
white blob (first render did). Dye is a thin film: tone map with
`1 - exp(-2.1 d)`, light its luminance gradient for glassy ridges, add
vignette, grain, dither. Order hues electric, rose, coral, sand:
lerping electric to coral directly gives mud.

Idle "ghost" pointer drifts on a Lissajous path after 1.5 s without
input, so a phone with no hover still moves. Pointer events only; keep
`touch-action: pan-y` so scroll works.

## 04 Raymarched blob

Five orbiting spheres plus one on the cursor, joined by polynomial
`smin(k = 0.62)`, a small sine ripple on the field. Sphere-trace with
`t += d * 0.85`, stop at 0.002. Normal by tetrahedron, 4 map calls.

- Matcap drawn on a 256 px 2D canvas (`src/lib/matcap.js`): radial
  base, blurred key box top-left, warm kick bottom-right. No file.
- Fresnel `pow(1 - n.v, 2.6)` blends rose and coral over the matcap;
  AO from one extra map call at `p + n*0.28`; sand specular.
- Misses within 0.03 of the surface blend a rim colour by
  `(1 - smoothstep(0, 0.03, minDist))^2 * 0.55`: soft silhouette that
  doubles as anti-aliasing at 0.7 scale.

| Value | Desktop | Phone |
| --- | --- | --- |
| steps | 56 | 28 |
| render scale | 1.0 | 0.7 |
| camera | `q * 2` | `q * 2 * (1/aspect) * 0.9` |

Pitfall: portrait aspect crops the blob unless `q` is widened by
`1/aspect`. The first phone shot was a cropped lump.

## Reduced motion, no GL, software GL

`html.poster` hides the canvas and shows a `<picture>` poster (own
phone source). Posters are shots of the live scene: `node tools/
shoot.mjs --poster` writes 1600x1000 and 780x1688 jpgs of 33 to 80 KB.
Demo 2 swaps screens by changing the image on the button, no motion.
Under SwiftShader the tier is `poster`; the lab forces `tier=high`
only for captures.

## Pitfalls hit

- `const` helpers used before their definition (TDZ) when `start()`
  was called at the top of the module: boot at the bottom.
- A wrong script path in the page hid the canvas and the wait ran 6
  minutes. Wait for `__ready` with a short timeout while iterating.
- Lines over 80 characters crept into long uniform lists; split them.
- `lab/` is not in `tools/check-lines.mjs` roots; check it by hand.
- Root has no lockfile: `npm ci` fails; use the lab's own install.

## Honest side by side

Strong: 03 and 02 read as shipped work; 01 is close to Unicorn's
film look in structure. Weaker: 01 palette is saturated blue where the
reference is pastel with white; 03 colours drift lilac in the capture
because the scripted path is short; 04 is a clean matcap blob but
lacks Lusion's studio realism (no reflections of a room, no depth of
field). SwiftShader gives stills only: frame rate and feel on a real
GPU or phone were not measured. Dither effect was not measured in
numbers (JPEG hides it); the toggle `?dither=0&grain=0` exists.

## Sources

[S39300] [S39301] [S39302] [S39216] [S39217]
