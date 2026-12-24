# Immersive hero: glass letter, big type, scroll flight

Verified: 2026-12-14

Recipe for a first screen where one canvas is the page. The runnable files are
the hero starter (`templates/hero-glass-starter`): seed a workspace from it with
`site_workspace` (seed, install, build, preview), check it with `site_check` at
every width of the list (320, 390, 768, 1024, 1440, 1920 px and a phone held
sideways), make extra pictures with `media_make`. Technique only; the two
references below are never copied. [S39524][S39525]

The build refuses the starter as it stands: `src/glyph.js` and
`src/Fragments.jsx` build solids in code (5ad). Replace them with a
supplied or generated model, or a film, before building.

## What it is

A glass letter turns toward the cursor; the headline fills the width
and blends against the live scene; scrolling flies the camera past the
letter into a field of glass fragments and light shafts. A hairline bar
and a cursor follower sit on top. The Arabic version mirrors all of it.
Fonts, both OFL and self-hosted: Bricolage Grotesque (weight, width,
optical size) [S39527] and Noto Kufi Arabic (weight) [S39526].

## The letter from a real outline (the client's own mark or font)

Take the letter's outline from the brand's own font (a font parser
gives lines and curves) as a typeface file, and build it with
`TextGeometry`, scaled to one unit tall. The noon (ن) has two parts, a
body and a dot, and no holes.

```js
{ depth: 70, bevelEnabled: true, bevelThickness: 34, bevelSize: 26,
  bevelSegments: 2, curveSegments: 9 }   // font units
```

Few curve and bevel segments plus flat shading cut real facets; 28 and
10 gave a smooth bead that read as plastic. Never use a sphere, torus
or box as the subject.

## Glass and light

`MeshTransmissionMaterial`: samples 6, resolution 640, thickness 1.0,
roughness .03, ior 1.5, chromatic aberration .22, anisotropy .3,
distortion .18, flat shading, white colour, faint warm attenuation.
Light it with three's `RoomEnvironment` or a supplied `.hdr` with
its licence. Add a warm spot that follows the cursor in 3D (intensity
520 after the intro), a cool rim point, and two narrow white spots for
bevel highlights. Keep the ground dark where the letter sits: on a
mid-brown haze the glass looks dull.

A vertex ripple rides on top. The material already patches its own
shader, so chain the patch, never replace it: keep the old
`onBeforeCompile`, call it, then add to `begin_vertex` a displacement
along the normal of `sin(y*11 + t*1.3 + px*5) * cos(x*8 - t*.9 + py*4)
* .007`, with time and pointer as uniforms. .007 on a one-unit letter is
the ceiling; more tears the facets.

Edges: turn multisampling on in the effect composer (4). At 0 the
bevel highlights broke into dashes at 1440.

## Spring tilt

A damped spring per axis, not a lerp, so it overshoots slightly:
`v += ((target - r) * 34 - v * 5.2) * dt; r += v * dt`, with `dt`
clamped to .033. Pointer x maps to 1.1 rad, y to .8 rad across the
screen. Idle drift adds a slow sine to height, tilt and roll.

## Backdrop shader

A full-screen quad in clip space with depth test off, drawn first, so
the glass refracts it. Warm near-black ground (.02, .014, .013); haze
from 4-octave noise warped once; a warm key at the cursor (core
`exp(-d*d*14)`, bloom `exp(-d*3)`, angular shafts); a cool rim on the
top-right; vignette; grain re-seeded every frame. Two nested noise calls
cost too much on a phone; one warp is enough. Postprocess: bloom .55
(threshold .62), noise .05, vignette, filmic tone mapping last.

## The type

A real `h1` above the canvas with `mix-blend-mode: difference`: warm
white over the dark ground, inverting to blue and olive where it
crosses bright glass. That crossing is the signature moment.

- Fit by measuring. Set each line to 100px at the resting axes, read its
  width, scale to the viewport width less 2.2 percent a side, repeat on
  resize. Wait for the exact face to load first: the "fonts ready"
  signal fires before a face used only in text is fetched, and the line
  is then measured in the fallback.
- Cap it: the block must sit below the bar and above the sub line at
  every size. If its height would clash, scale every line back. The
  heading element itself carries the largest line size.
- Hide it until fitted, or the first paint shifts the layout.
- Latin: one span per letter; weight and width follow the pointer by
  `exp(-d*d)` over .17 of the width, smoothed .16 a frame. Resting
  wght 400, wdth 100; nearest letters wght 800, wdth 84. Thicker and
  narrower cancel, so the line keeps its length.
- Arabic: letters of a word must stay joined, so the unit is the word
  and only weight moves (430 to 830). No letter spacing, no capitals.
  Lines share one size, the smallest fit.
- Split-line reveal: each line is a clipping mask holding a block that
  starts at 135 percent down and rises to 0 (transform only), delayed
  .45s plus .14s a line. Give each mask .2em of bottom padding or the
  descenders are cut.
- Magnetic words: drift toward the pointer inside .3 of the width, at
  most 16px, spring .16.

## Scroll flight

The lab's fragments are code-built hulls, which the build refuses: use
supplied glb pieces for them or leave the field out.

Body 400vh (about 300vh of travel). Native scroll reports progress;
a second damped value (`1 - exp(-dt*4)`) feeds the camera: z from 10 to
-26 with an ease, drifting left 2.2 and up .6, looking ahead; the
letter also turns by progress * 2.6 rad so it sweeps past. The headline
fades and rises 9vh over the first .28. Fragments: 44 convex hulls of
nine random points, flat shaded, scaled .8 to 2.3, set at depth -5 to
-45. Material: transmission 1, thickness .4, ior 1.52, dispersion .8,
roughness .04, clearcoat 1, strong reflection, plus an additive
edge-line pass (colour #d4e8ff, opacity .6) for crisp rims. Add six
additive light shafts behind them and fog (exp, .03). Fade the layer in
from progress .03 to .23 by scaling, so the first screen stays clean.
Keep point lights at depth faint: strong ones turned the shards into
white paper.

## Bar and cursor

A hairline bottom border, `backdrop-filter: blur(14px)`; no pill, no
box. Links are magnetic (radius 110 to 150px, pull .3 to .4, cap 12 to
16px). The underline is a pseudo-element on `scaleX`, origin by
direction. The action keeps a faint underline and an arrow that slides
on hover (mirrored in Arabic). The follower: a 6px dot, exact, and a
38px ring trailing .16, both blended by difference; the ring grows 2.6
over links and words; none on touch or reduced motion.

## Intro (1.8 s, one clock)

No veil (a preloader curtain is barred). Backdrop light, environment
and the cursor spot ease in over 1.2 s; the letter rises over .15 to 1.55 s;
lines reveal from .45 s, the bar at 1.15 s, the sub line at 1.3 s. One
clock drives the canvas and the page animations, so any frame can be
frozen for a check. The opening is skippable and never delays the
headline or the main action.

## Phone and reduced motion

- 375 is composed, not shrunk: the letter above (36 percent of the
  height, centred at 20 percent), the headline in three lines below
  each fitted to the width, the sub line under it. The bar keeps the
  wordmark and the action. With no pointer on touch, the light wanders
  on its own.
- Reduced motion: the clock jumps to the end, frames render on demand,
  no spring, no cursor, no smooth scroll; the composed frame
  is the poster. A hidden tab stops rendering.
- Pixel ratio 1 to 2; antialias off in the renderer (the composer does
  it); canvas paused when hidden.
- Check the headline fits at 375, 390, 768, 1024, 1280, 1440, 1920 and
  2560 in both languages: bar above, sub line below, nothing past the
  sides (all pass in the starter).

## Pitfalls hit

- A layout effect that clears a ref array after children attach left
  every fragment at the origin.
- Font files imported from the package folder need an alias and an
  absolute allow-list in the dev server, or they return 403 and the
  page falls back silently.
- Fragments lit by strong lights read as paper; by weak ones as dark.
  Transmission with edge lines, lit by the panels, reads as glass.
- Software rendering cannot show frame rate: stills are reliable, the
  frame-rate gate (30 to 60) needs a real GPU.
