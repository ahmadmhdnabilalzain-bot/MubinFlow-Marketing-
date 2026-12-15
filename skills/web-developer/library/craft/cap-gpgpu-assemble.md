# Assemble a lit picture from particles on scroll

Verified: 2026-12-14

When a section should reveal a real picture out of particles and
hand over to the sharp image, read from "Technique". Parent
recipe: [GPU particles](cap-gpgpu.md). Built from the starter's particle
system plus the picture sampler below.

## Technique

The picture is resampled to `w x h` cells and particle `i` takes pixel
`i`: its target is the cell position, its colour the pixel colour. The
same sim as the morph demo runs with `from` = a loose cloud and
`to` = the picture, and scroll progress drives `uMix`. A per-particle
stagger sweeps left to right so the picture assembles as a wave. At the
end the real `<img>` fades in over the points: the particles are the
entrance, the image keeps text sharp, selectable and indexable. The
lab picture is a lit render of a CC0 camera model (Poly Haven
Camera_01) on a dark teal ground, made by `tools/picture.mjs`; it is
not a dashboard or a mock window.

## Who uses it

Lusion pairs a fixed canvas with a smooth-scroll page [S39216]; its
particle state sits in textures [S39321]. Neither capture showed a
particle-built picture, so the assembly is our design from the same
parts. Honest gap: no reference side-by-side for this one.

## Minimal code

Picture to targets (`T.image` in `src/lib/targets.js`):

```js
const w = Math.floor(Math.sqrt(n * aspect)), h = Math.floor(n / w);
ctx.drawImage(img, 0, 0, w, h);                 // area average
for (let i = 0; i < n; i += 1) {
  const k = i < w * h ? i : Math.floor(r() * w * h);   // spares repeat
  pos.set([(x + .5) / w - .5, .5 - (y + .5) / h, 0, .5], i * 4);
  col.set([px[k*4], px[k*4+1], px[k*4+2], 255], i * 4);
  sweep[i * 4] = 0.55 * r() + 0.45 * (x / w);
}
```

Positions fill a unit square; `uScale` stretches it to the on-screen
`<img>` rectangle, `uOffset` moves it, so no rebake on resize:

```js
const k = VIEW_H / stage.h;            // world units per CSS pixel
u.uScale.value.set(r.width * k, r.height * k, 1);
u.uOffset.value.set((r.left + r.width / 2 - stage.w / 2) * k,
  -(r.top + r.height / 2 - stage.h / 2) * k, 0);
```

One function maps scroll to every state (`apply(p)`):

```js
const assemble = ease(span(p, 0.02, 0.62));
const handoff = ease(span(p, 0.66, 0.84));
u.uMix.value = assemble;
u.uNoise.value = lerp(0.5, 0.02, assemble);       // calm as it lands
opacity = (0.55 + 0.45 * assemble) * (1 - handoff);
size = cell * (0.55 + 0.7 * assemble);
img.style.opacity = handoff;
```

Progress is `-top / (height - innerHeight)` of a 320vh pinned
section with a `position: sticky` 100svh child
([scroll scene](3d-scroll-scene.md)).
In the fragment shader the image mode skips the disc test, so points
tile into square pixels, and uses normal blending, not additive.
Colours bypass tone mapping: store sRGB bytes, output them unchanged.

## Settings that matter

Tuned on stills and a real scroll run [judgment]:

- Cells: desktop 323 x 202 = 65,246 of 65,536 points (290 spares); phone
  87 x 188 = 16,356 of 16,384. A cell is about 3.5 px on desktop and
  3.3 px on phone, so the assembled picture reads as a pixelated copy;
  that is why the hand-off exists.
- Sim: spring 4.2, drag 3.2, travel noise 2.6, frequency 0.5.
- Stagger: 55 percent random, 45 percent left-to-right.
- Cloud box 1.8 x 2.0 x 1.2 plane-units, so the scatter is a loose
  field around the picture, not static across the whole viewport.
- Camera: fov 36 at z for a 5.2 world-unit visible height; plane size
  comes from the DOM rectangle, so CSS owns the layout.
- Desktop CSS: image `left: 65%`, width `min(62vw, 960px)`, copy column
  500 px on the left, no scrim over the picture (a scrim greyed it).
  Phone: separate portrait picture, height `min(58svh, 520px)`.
- A thin progress line mirrors scroll; no step chips. The debug
  readout (point and cell counts) shows only with `?debug`.

## Phone version, reduced motion, poster

Phone: `<picture>` serves a portrait picture (900 x 1948) and the code
reads `img.currentSrc`, so targets match what is shown; 16,384 points,
half-float state; hint paragraph hidden under 700 px to clear the
screen. Reduced motion and no-GL: no canvas at all; `data-poster`
shows the real image at once in normal flow. Nothing is lost: the
image is the content.

## Pitfalls hit

- Lenis `raf` inside the render loop: the loop sleeps when the canvas
  leaves the screen, which froze page scroll after the pinned
  section. Give Lenis its own `requestAnimationFrame`
  (test by wheeling to the page end in a browser check).
- A left-to-right copy scrim darkened the picture's left half.
- Initial positions all zero: the first frames showed an empty page;
  start from the cloud data (`start` option).
- Camera aspect left at 1 stretched the plane (same as the morph demo).

## Test

Force scroll progress to 0, 0.3, 0.6 and 0.9 and capture each at 375
and 1440 with `site_look`; then scroll the real page through Lenis in
six stops, and wheel to the page end to prove it does not freeze.
Software GL only; real GPU timing not measured.

## Failure it prevents

A particle reveal that leaves a blurry picture; text that cannot be
selected or read by crawlers; a pinned section that freezes the page.

## Sources

[S39216] Lusion fixed canvas. [S39321] Lusion particle state.
