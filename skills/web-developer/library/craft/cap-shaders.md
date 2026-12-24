# Custom GLSL shaders: gradient, liquid, fluid, glass

Verified: 2026-12-14

## Technique

A shader may light, bend or grade a real picture, film or model. It never
draws the liquid, smoke, object or scene itself (5bc).

One fullscreen quad, one `ShaderMaterial`, no textures unless the
effect needs a real image. Starter code for the first pattern is in
`templates/cap-shaders-starter/`: copy it with `site_workspace` act
`seed`, then `install`, `build`, `preview`. It uses Vite, three r187
and native scroll, nothing else.
Four patterns below: hero backdrop, hover reveal and transition, cursor
fluid (a record only), glass over a real screen. Each has a phone tier and a poster for
reduced motion. Finish every shader with the same two lines: film grain,
then triangular dither (`src/glsl/finish.glsl`).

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
- A `PlaneGeometry(2, 2)` quad carries the shader. A triangle built
  from its own points list is refused at the build (5ad).
- `detectTier()` has no three import: `poster` (reduced motion,
  software GL, no WebGL2), `low` (coarse pointer, <=4 cores or <700
  px), `high`. `renderSize()` caps DPR and a 2560x1440 pixel budget,
  the same numbers Lusion ships [S39216].
- Loop skips frames when off screen (`IntersectionObserver`) or the
  tab is hidden. A `t` query value pins the clock so a capture
  is repeatable.
- `window.__ready` flips after 3 frames; Playwright waits on it.

## Hero backdrop: gradient field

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

## Hover reveal and liquid transition

Two screenshots of real pages (grab the real page with `site_look` or
`web_capture` at 1280x800 and 390x844, 1.5x and 2.5x), mipmapped, anisotropic.
Card drawn with a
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

## Cursor fluid

Not offered: it draws the liquid itself (5bc). The notes below are the
record of the lab.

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

## Glass over a real screen

Not buildable today: the build refuses a shader that ray-marches a solid
(`sd...` functions, 5ad). The notes below are the record of the lab.

A bevelled slab (rounded-box SDF, radius 0.15, half size 0.95 x 0.55 x
0.16) is sphere-traced in front of a real interface screenshot. The
screen is the subject; the glass only bends it.

- Normal by tetrahedron; rotate it into slab space (`slabP(n)`): the
  flat face is `(0,0,1)`, so `bevel = 1 - n.z` is zero on the face.
- Refraction offset `-n.xy * 0.42` only: a flat face adds no shift, so
  labels stay readable. Colour split +-4 percent of the offset.
- Frost: five taps, radius `0.0016 + bevel * 0.004`.
- Edge: `pow(bevel, 1.6)` sand fresnel, key specular `pow(., 60)`,
  coral kick `pow(., 24)`.
- Tilt follows pointer and scroll (`0.28` and `0.34` rad per unit).

Steps 56 desktop, 28 phone, render scale 0.8 on phone. Phone uses the
390x844 screenshot and parks the slab low (`uCentre (0,-0.85)`).

Pitfalls: a tilted slab shifts the whole interior unless the normal is
taken back to slab space (first render smeared the screen to white). A
light screen under white copy is unreadable: use the dark screen or a
scrim. A first version with spheres and a matcap was dropped: the
owner's rule bans blob and primitive-sphere subjects.

## Page chrome (all four)

`src/lib/chrome.js`, no GSAP. Native scroll feeds a scroll state
`{p, v}`; `ease()` smooths it once per frame.

- Scroll uniforms: the backdrop offsets the field and time; the transition
  adds to the
  transition progress (button still flips it); the fluid turns scroll speed
  into three fluid jets; the glass tilts the slab and drifts the screen.
- Entrance: `.copy > *` start at opacity 0, 26 px down, clip-path
  `inset(0 0 100% 0)`; `body.in` releases them, 110 ms stagger.
- Beats: two statements per page, revealed by IntersectionObserver.
- Magnetic CTA: translate toward the pointer, clip-path circle fill in
  coral opens from the pointer position. No colour-only hover.
- Ground: a grain picture from the picture seat at 7 percent over the
  canvas (the build refuses SVG grain).
- Only transform, opacity and clip-path animate. Reduced motion shows
  all text at once and the poster in place of the canvas.
- `?s=0.6` pins scroll progress so captures show the scrolled state.

Palette: ink `#0a0c0d`, deep teal `#0e3b40`, turquoise `#2fb3a8`,
coral `#ff6b4a`, peach `#ffb08a`, sand `#f6e9d6`. The first navy and
electric blue palette read as the banned neon blue-purple; fluid dye
also went lilac. Teal, coral and sand fixed the backdrop and the transition.

## Reduced motion, no GL, software GL

`html.poster` hides the canvas and shows a `<picture>` poster (own
phone source). Posters are captures of the live scene: take them with
`web_capture`
at 1600x1000 and 780x1688 (jpg, 33 to 80 KB each), with the copy
hidden.
Demo 2 swaps screens by changing the image on the button, no motion.
Under SwiftShader the tier is `poster`; the lab forces `tier=high`
only for captures.

## Pitfalls hit

- `const` helpers used before their definition (TDZ) when `start()`
  was called at the top of the module: boot at the bottom.
- A wrong script path in the page hid the canvas and the wait ran 6
  minutes. Wait for `__ready` with a short timeout while iterating.
- Lines over 80 characters crept into long uniform lists; split them.
- Check the page at every width of the list (320, 390, 768, 1024, 1440, 1920 px
  and a phone held sideways) with `site_check`; the canvas must fill the
  viewport with no horizontal scroll at 390.

## Honest side by side

Compared with the Lusion and Unicorn captures [S39300][S39301]:

- Hero backdrop: closest to the Unicorn film look. Teal, coral and sand
  with grain holds next to it; theirs has more white and fine
  chromatic detail. Would sit on a studio page as a hero ground.
- Hover reveal and transition: real screens, readable mid-transition,
  prismatic rim in
  the spirit of Lusion's streak. Strong.
- Cursor fluid: motion quality is good but the capture is pale and
  pearl-like; colour does not pop. Would not yet sit beside Unicorn.
- Glass over a screen: honest, real subject, but flat next to Lusion: no room
  reflections, no depth of field, glass is a single slab.

Never list (LEDGER 4ix): no three-column grid, no centred hero, no
alternating rows, no default shadows, no neon blue-purple (after the
palette change), no stock or blob visuals. Done instead: grain ground,
scroll-linked uniforms, entrances, magnetic hover, transform-only motion.
Known gaps: the chrome is one headline plus two beats, so the pages
are technique labs, not finished landing pages; the fluid is only partly
teal. No placeholder art: the transition and the glass show real interface
screens.

Not measured: frame rate on a real GPU or phone (SwiftShader only),
dither effect in numbers. WebGPU/TSL: not built, no adapter here. A
TSL `Fn` port of the backdrop should map one to one (`mx_noise_float` for
simplex), but this is unverified. Use WebGPU only when compute is
needed (particles above 100k, fluid at 512+ grid); for fullscreen
fragment work WebGL2 is enough and ships everywhere. R3F: wrap the same
fragment in `shaderMaterial` from drei; not built or tested.

## Sources

[S39300] [S39301] [S39302] [S39216] [S39217]
