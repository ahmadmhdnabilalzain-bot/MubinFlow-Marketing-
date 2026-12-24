# Cinematic camera: Theatre.js path, product reveal, portrait framing

Verified: 2026-12-14

When you need X, read from the line of Y: path and Theatre setup under
"Minimal code"; the phone rule under "Portrait: the void rule"; the
no-motion version under "Reduced motion". Starter code:
`skills/web-developer/templates/cap-camera-starter/` (seed it with
`site_workspace`; Vite, three r187, @theatre/core 0.7.2). The build
refuses it as it stands (`src/lib/floor.js` builds a solid with
`CircleGeometry`, 5ad): replace that floor before building.

## Technique

The camera is data, not code. Four chapters, each a hold and a move,
are keyframes in a Theatre.js sequence. Scroll sets the sequence
position; nothing else drives the camera. Every look value is a track
on the same object: position, aim, field of view, focus point, focus
range, bokeh size, key light colour, power and angle, HDRI level and
backdrop colour. One scrub moves the lens, the focus and the light.

- Hold: two keyframes with one value, so the camera rests.
- Move: bezier handles `[0.5, 1, 0.5, 0]`, ease in and out.
- Focus is a world point (`fp`), not a distance. The distance is
  computed per frame from the live camera, so it stays right when the
  camera, the viewport or the portrait pose changes.
- Ground colour changes per chapter (light, sand, dusk, cream); copy
  colour follows it by luminance so contrast never drops.

Three builds of the same rig:

1. Path: four chapters on one scroll, eased holds, focus pulls,
   a light change per chapter. Keys authored, exported as JSON.
2. Reveal: dolly in, orbit, settle on the marble bust, the object
   filling the frame so its surface reads.
3. Portrait: the same path re-framed per chapter for a phone.

The subjects are real: four CC0 Poly Haven glTF objects (ceramic vase,
brass vase, brass diya lantern, marble bust) with their own PBR maps,
normalised to a height and grounded on a reflective floor. Primitives
as subject matter fail the never list (placeholder art).

## Who uses it

Lusion keeps scroll virtual (document height equals the viewport),
runs a live 3D scene in a rounded inset window, and flips the ground
from light to black between chapters [S39460]. Apple pins pre-rendered
media with sticky sections: zero canvases and zero videos at load, 13
sticky elements, 16,563 px of page [S39461]. Choose live (this recipe)
when the camera must react to the viewport or to data; choose baked
media when the film never changes.

## Authoring and export

Keys live in `src/rig/chapters.js` of the starter, one readable row
per chapter. After editing the table, run the starter's `author`
script through `site_workspace` (it writes `public/state/camera.json`) in the
Theatre project-state format [S39462]. Open any page with `?studio`
in dev: `@theatre/studio` loads by dynamic import behind
`import.meta.env.DEV`, so production ships core only. In Studio drag
keys, then export the project state and replace the JSON.

```js
// src/rig/author.js: one track per property path, two keys per chapter
track.keyframes.push({ id, position: row.at, value,
  handles: [0.5, 1, 0.5, 0], connectedRight: true });
// state = { sheetsById: { path: { staticOverrides: { byObject: {} },
//   sequence: { type: 'PositionalSequence', length, subUnitsPerUnit: 30,
//   tracksByObject: { camera: { trackIdByPropPath, trackData } } } } },
//   definitionVersion: '0.4.0', revisionHistory: [] }
```

The table is the source of truth when a designer is not in Studio;
Studio output is the source of truth after. Never both.

## Minimal code

```js
const state = await (await fetch('/state/camera.json')).json();
const project = getProject('cap-camera', { state });
const obj = project.sheet('path').object('camera', SHAPE);
await project.ready;
const seq = project.sheet('path').sequence;

renderer.setAnimationLoop((now) => {
  const p = scroll.progress(now);          // native scroll, read
  seq.position = p * LENGTH;               // scrub: no play()
  const v = obj.value;                     // all tracks, this frame
  camera.position.set(v.pos.x, v.pos.y, v.pos.z);
  camera.lookAt(v.aim.x, v.aim.y, v.aim.z);
  camera.fov = v.fov; camera.updateProjectionMatrix();
  applyLight(v, lights, scene, floor);     // colour, power, angle, bg
  dof.circleOfConfusionMaterial.worldFocusDistance =
    camera.position.distanceTo(focusPoint.set(v.fp.x, v.fp.y, v.fp.z));
  dof.circleOfConfusionMaterial.worldFocusRange = v.range;
  dof.bokehScale = v.bokeh;
  composer.render();
});
```

`SHAPE` mirrors the track names (`pos`, `aim`, `fp`, `fov`, `range`,
`bokeh`, `env`, `t`, `keyC`, `keyI`, `keyAz`, `bgC`) [S39462][S39463].
`t` is the chapter index, eased: 0,1,2,3 on the holds. Copy opacity
reads it: `1 - smooth(0.3, 0.8, abs(t - i))`. Neighbours overlap, so
the weights sum to at least 1 and the copy never blanks mid-move.

## Tuned values

- Sequence: hold 0.8, move 1.8, four chapters, length 8.6 s units.
- Scroll wrapper 600svh; progress is read from native scroll.
- Depth of field: bokeh 1.2 wide, 6 on the close-up; range 6 wide,
  1.3 close; resolutionScale 0.75; 4x multisampling on the composer.
- Light per chapter: key colour cool, warm, cold, cream; power 2.2 to
  3.4; HDRI level 0.9, 0.5, 0.3, 1.0. The dark chapter needs the low
  HDRI or the ground stays pale and the change reads as a filter.
- Landscape copy-safe shift: `camera.setViewOffset(w, h, -0.16 * w, 0,
  w, h)` moves the subject right of the copy without changing a key.
- Fit margin 0.03 NDC for chapters; 0.04 for the settle.

## Object reveal: settle on the subject

The path ends on a pose the viewport decides, so Theatre authors the
approach and the code fits the landing:

```js
// Theatre: dolly, orbit, elev, settle (0..1), bokeh, range, copy, key
const e = smoothstep(v.settle);
camera.position.lerpVectors(orbitPos(centre, v), fit.pos, e);
camera.lookAt(vec.lerpVectors(centre, fit.aim, e));
// fit: fitObject(probe, null, centre, front, { margin: 0.04, measure })
```

The fit runs on a spare camera, front-on, on resize, measured by the
silhouette cloud (see below), so the bust fills the height at 1440 and
the phone alike. Along the way: `copy` fades out by the third key,
`bokeh` falls to 0.2 and `range` rises to 12 at settle (the subject is
sharp), and the landscape view offset melts to zero so the subject
centres exactly. Mock browser and app windows are banned (D1, D2): an
object whose surface the camera can read replaces the screen face.
For a product with a real screen, art-direct the texture per breakpoint
and use the same fit on the face.

## Portrait: the void rule

Rule: **on a phone, the empty band between the copy and the object may
not exceed a third of the viewport, and the two voids together stay
under 0.42.** A width-bound object (a wide set, a laptop, a row of
cards) otherwise floats in the middle of a tall empty screen: the
failure of a row of objects floating mid-screen on a phone.

Method, run per chapter on resize (`src/rig/frame.js`):

1. Fit the chapter's subject (named parts, not the whole set) into the
   band under that chapter's own copy block, measured in px from the
   DOM, using the **silhouette**: a thinned cloud of world vertices.
   A bounding box over a rotated set is a diamond of air and hides the
   void; the cloud found voids the box called fine.
2. Pan the camera in its own plane so the object top sits just under
   the copy (top-anchor). The free space then falls below the object,
   onto the floor, where it reads as ground, not as a gap.
3. Measure `top` (copy to object) and `bottom` (object to viewport
   edge) as fractions of the height. Accept when both are at most 0.33
   and their sum is at most 0.42.
4. If not, climb the ladder, cheapest first:
   raise the camera (elevation +0.25, +0.5, so a set that spreads in
   depth grows taller); swing the view round 0.8 to 1.1 rad (the long
   axis recedes instead of spanning the width); then bleed the object
   off the sides by 0.12 to 0.55 NDC (a close-up, never a diagram).
5. Parts outside the chapter's subject that would sit under the copy
   shrink to nothing for that chapter (scale eased at 0.14 a frame, so
   nothing pops). The mask is decided from the framed pose.
6. Store each chapter's pose. Theatre's eased `t` (0..3) lerps between
   poses, so the authored timing, holds and focus pulls are untouched.

```js
const p = frameSubject(probe, parts, centre, view,
  { w, h, copyBottom });   // { pos, aim, top, bottom, rung, ok }
document.body.dataset.frame = JSON.stringify(report);  // for tests
```

Measured on the reference build, by reading the framer's report at four
phone sizes (16 chapter checks at
320x640, 375x812, 414x896 and 768x1024): all pass; worst bottom void
0.33. At 375 the top/bottom voids were 0.03/0.30, 0.02/0.06, 0.02/0.05,
0.00/0.33. A script that fails the build when `ok` is false belongs in
every project that uses this.

## Page chrome (never list)

The page around the canvas must pass the same list. Built in
`src/rig/chrome.js` and `src/chrome.css`, transform and clip-path only:

- Grain: a 128px noise tile, `soft-light`, jittered in steps.
- Entrance: mega letters that rise one by one (no curtain), nav links
  that unmask in order. HTML first: nothing waits for WebGL (T5). Stills
  for review add `?still=N`, which switches transitions off.
- Mega type: 21vw "OBJECTS" with `mix-blend-mode: difference` over the
  canvas, drifting with scroll progress through a CSS variable.
- Nav: square 46px links, a `scaleY` fill on hover and focus (never a
  colour fade alone), a visible focus ring; a cursor dot and magnetic
  links on fine pointers only.
- Native scroll progress drives the camera; no GSAP anywhere (T1).
- Not pills (D3), not tracked-caps labels (S4); a chapter counter, if used,
  is plain "1 / 4", never a label like "01 Buttons".

## Reduced motion and low tier

- `prefers-reduced-motion`, software GL (SwiftShader, llvmpipe) or no
  WebGL: `detectTier()` returns `poster`; the page shows one designed
  still per chapter (`<picture>`, wide and tall sources) with the same
  copy, and never imports three.js or Theatre. The stills are renders
  of the same scene at each chapter's hold (`?still=N`).
- Low tier (phones, 4 cores or fewer): no depth of field, no floor
  reflection, no composer; DPR cap 1.25; the scene, light and ground
  changes stay, because they are cheap and carry the story.
- Test: emulate reduced motion and shoot both widths; the shot must
  show copy over a still, not a blank canvas.

## Pitfalls hit

- Focus as a distance breaks when the camera is re-framed: a pull that
  was sharp on the glass lands on air. Store the focus point.
- Bounding-box voids look fine and are not (above).
- A view offset must melt to zero at settle, or the subject sits
  10% off centre and is cropped on one side.
- Ground colour must change in the scene background and in the floor
  shader together, or the floor shows as a pale patch on the dark one.
- Copy colour must follow the backdrop; light text on cream fails.
- Theatre Studio in the production bundle: keep the import behind
  `import.meta.env.DEV`. The reference build is 779 KB (204 KB gzip) with
  three, Theatre core and postprocessing, and holds no Studio code.
- SwiftShader renders depth of field slowly (tens of seconds a
  frame at 1440): capture at the high tier on desktop and the low tier on phone.
- Not verified: opening the authored JSON in Studio (it needs a
  visible browser; the build loaded it in core and read every track).
- A still exported with the copy on it shows the text twice under
  reduced motion; export stills with `?bare`,
  captured with `site_look`. Hide the copy with
  `visibility: hidden`, never `display: none`: the portrait framer
  measures the copy block, and a stills pass that removes it frames
  the set up under no copy, then sits under the text on the phone.

## Honest limit against the reference

Lusion's scenes carry custom shaders, hundreds of modelled objects and
transitions between chapters that the camera alone does not make. This
recipe reproduces the camera craft: authored holds and moves, focus
pulls, a light and ground change per chapter, and a subject that lands
readable. The set is four real objects at 1k textures: lit and
material-true, but a quiet room next to a studio that models its own
world. The lantern's glass renders near black and its chain is a thin
line; the dusk chapter hides that with the lamp light, not a fix.
The mega type blends oddly over bright specular parts (blue blotches);
it reads as an effect, not a bug, but check it on each new set.

## Sources

[S39460] Lusion. [S39461] Apple iPhone page. [S39462] Theatre.js core.
[S39463] postprocessing. [S39464] Poly Haven models (CC0).
