# Immersive hero: glass glyph, kinetic type, scroll flight

Verified: 2026-12-14

Working hero for a Dubai studio, in `lab/cap-layoutsys/` (Vite, React
Three Fiber, drei, postprocessing, Lenis). Page: `hero/`. Static build:
`lab/cap-layoutsys/static/` (relative paths, runs from any folder over
http). Shots and a session video: `lab/cap-layoutsys/shots/`.
Technique only; the references are never copied. [S39524][S39525]

## What it is

One full-viewport canvas is the page. A refractive glass noon (ن) turns
toward the cursor; the headline "Brands with gravity." fills the width
and blends against the live scene; scrolling flies the camera past the
glyph into a field of glass shards and light shafts. A hairline nav and
a cursor follower sit on top. Arabic (`?lang=ar`) mirrors it all.

## Stack and files

Fonts, both OFL and self-hosted: Bricolage Grotesque (weight, width,
optical size) [S39527] and Noto Kufi Arabic (weight) [S39526].

| File | Job |
|---|---|
| `glyph.js`, `noon.json` | extruded noon from the real outline |
| `Glyph.jsx` | glass material, spring, vertex ripple |
| `Backdrop.jsx`, `shaders.js` | full-screen light, haze, grain |
| `Fragments.jsx` | shards and light shafts (second depth layer) |
| `Scene.jsx` | camera flight, lights, HDRI, postprocessing |
| `Headline.jsx` | fit-to-width type, per-letter axes, split reveal |
| `Nav.jsx`, `magnet.js`, `Cursor.jsx` | magnetic links, follower |
| `scroll.js`, `clock.js` | Lenis progress, intro clock, pointer |

## The glyph from a real outline

`tools/extract-glyph.mjs` parses Noto Kufi Arabic weight 800 with
opentype.js and writes the noon's commands to `hero/src/noon.json`
(43 commands, two contours: body and dot, no holes). At runtime the
commands become a `ShapePath`, `toShapes()`, then `ExtrudeGeometry`:

```js
{ depth: 70, bevelEnabled: true, bevelThickness: 34, bevelSize: 26,
  bevelSegments: 2, curveSegments: 9 }   // font units; scaled to 1 tall
```

Few curve and bevel segments plus `flatShading` give the cut-crystal
facets; 28 and 10 gave a smooth bead that read as plastic. Never use a
sphere, torus or box as the subject.

## Glass

`MeshTransmissionMaterial`: samples 6, resolution 640, thickness 1.0,
roughness .03, ior 1.5, chromaticAberration .22, anisotropy .3,
distortion .18, flatShading, envMapIntensity 3.2, white colour, faint
warm attenuation over 9 units. Lit by the CC0 Poly Haven studio HDRI
(`studio_small_09_1k.hdr`) plus: a warm spot that follows the cursor in
3D (intensity 520 after the intro), a cool rim point, and two narrow
white spots that put crisp highlights on the bevels. The glass looks
dull when the ground behind it is a mid-brown haze: keep the backdrop
dark where the glyph sits, and let the key light be the only warm area.

Custom ripple, injected into drei's own material (it already uses
`onBeforeCompile`, so chain it, never replace it):

```js
const orig = mat.onBeforeCompile;
mat.onBeforeCompile = (shader, r) => {
  orig?.call(mat, shader, r);
  shader.uniforms.uDispT = uniforms.t;   // time
  shader.uniforms.uDispP = uniforms.p;   // pointer
  shader.vertexShader = shader.vertexShader.replace(
    '#include <begin_vertex>', `#include <begin_vertex>
     float w = sin(position.y*11.+uDispT*1.3+uDispP.x*5.)
       * cos(position.x*8.-uDispT*.9+uDispP.y*4.);
     transformed += normal * w * 0.007;`); // plus the uniform decls
};
```

Amplitude .007 of a 1-unit glyph is the ceiling: more tears the facets.

## Spring tilt

Damped spring per axis, not a lerp, so it overshoots a little:
`v += ((target - r) * 34 - v * 5.2) * dt; r += v * dt`, with `dt`
clamped to .033. Targets: pointer x 1.1 rad, y .8 rad across the
screen. Idle drift adds a slow sine to y, tilt and roll.

## Backdrop shader

Full-screen quad (clip-space vertex shader, `depthTest` off, render
order -10) so the glass refracts it. Near-black warm ground
(.02,.014,.013, never pure black); haze from 4-octave noise warped once;
warm key `exp(-d^2*14)` core plus `exp(-d*3)` bloom plus angular shafts
around the cursor; cool rim along the top-right; vignette; grain
re-seeded every frame (`hash(gl_FragCoord + fract(t)*91.7)`). Two nested
fbm calls cost too much on a phone: one warp with a single noise is
enough.

## The type

A real DOM `h1`, so it stays selectable and readable by a screen reader,
above the canvas with `mix-blend-mode: difference`: over the dark ground
it is warm white, over bright glass it inverts to blue and olive. That
inversion where the glyph crosses the letters is the signature moment.

- Fit by measuring: set each line to 100px with the resting axes, read
  its width, scale to `innerWidth * (1 - 2 * .022)`. A resize listener
  repeats it. Wait for `document.fonts.load()` of the exact face first:
  `fonts.ready` fires before a face used only in text is fetched and
  the line is then measured in the fallback (hit this).
- Latin: one span per letter; weight and width follow the pointer by
  `exp(-d^2)` over .17 of the width, smoothed .16 per frame. Resting
  wght 400, wdth 100; nearest letters go wght 800, wdth 84. Thicker
  and narrower cancel, so the line keeps its length.
- Arabic: letters of a word must stay joined, so the unit is the word
  and only weight moves (430 to 830). No letter-spacing, no caps.
  Lines share one size (the smallest fit) so two lines do not differ by
  a factor of two; Latin lines each fill the width.
- Block never above .74 of the viewport height: scale back if it is.
- Split-line reveal: each line is a clipping mask (`overflow: hidden`)
  holding a block that starts at `translateY(135%)` and animates to 0
  (transform only), delayed .45s + .14s per line.
- Magnetic words: each word drifts toward the pointer inside .3 of the
  width, at most 16px, spring .16.

## Scroll flight

Body is 400vh (about 300vh of travel). Lenis (lerp .085) reports
`progress`; a second damped value (`1 - exp(-dt*4)`) feeds the camera:
`z = 10 - ease(progress) * 36`, drifting left 2.2 and up .6, looking
ahead; the glyph also spins by `progress * 2.6` rad so it sweeps past.
The headline fades and rises 9vh over the first .28. Shards (80 convex
hulls of 9 random points, flat shaded, pale glass) and six additive
light shafts sit at z -5 to -45, fade in from progress .03 to .23 so
the first screen is clean, and fog (`FogExp2` .03) darkens them with
depth. Faint point lights at z -12, -24, -36 give them highlights;
hot ones turned the shards into white paper (hit this).

## Nav and cursor

Hairline 1px bottom border, `backdrop-filter: blur(14px)`, no pill and
no box. Links are magnetic (radius 110 to 150px, pull .3 to .4, cap 12
to 16px). Underline is a pseudo-element on `scaleX`, origin by
direction. "Start a project" keeps its underline at 45 percent, an
arrow that slides on hover (mirrored in Arabic). The follower: 6px dot
exact, 38px ring trailing .16, both `mix-blend-mode: difference`; the
ring scales 2.6 over links and words; none on touch or reduced motion.

## Intro (1.8 s, one clock)

0 to 1.3 s a black veil fades (opacity); backdrop light, HDRI strength
and the cursor spot ease in over 1.2 s; the glyph rises over .15 to
1.55 s; lines reveal from .45 s, nav at 1.15 s, sub line at 1.3 s. A
`?t=` value freezes the clock and pauses the CSS animations at the same
time (negative delay) so any frame can be shot; `?mouse=x,y` fixes the
cursor; `?scroll=p` fixes the scroll.

## Phone and reduced motion

- 375 is composed, not shrunk: glyph above (36 percent of the height,
  centred at 20 percent), headline in three lines below each fitted to
  the width, sub line under. Nav keeps only the wordmark and the action.
  The idle light wanders on its own (no pointer on touch).
- Reduced motion (or `?still`): intro clock jumps to the end, frame
  loop `demand`, no veil, no spring, no cursor, no Lenis; the composed
  frame is the poster. Hidden tab: frame loop `never`.
- Device pixel ratio `[1, 2]`; antialias off (bloom and noise hide it);
  postprocessing: bloom .55 (threshold .62), noise .05, vignette,
  ACES tone mapping last.

## Pitfalls hit

- A layout effect that clears a ref array after children attached their
  refs left every shard at the origin.
- The mask clipped descenders until each line got .2em bottom padding.
- Uppercase `NAKHLA` wordmark with tracking is fine; tracking in
  Arabic is not (breaks joining): the rule is per language.
- Fontsource deep imports need a Vite alias and `server.fs.allow` set
  to an absolute path, or the font returns 403 and the page falls back
  silently.
- Software GL (SwiftShader) cannot show frame rate: stills are right,
  the 60 fps gate needs a real GPU and is unmeasured here.
