# Showroom and configurator: choose the render route, then build it

Use when a bike, car or part workshop wants a virtual showroom or a configurator
(colours, parts, wheels, live price), and when a car or product site must be
judged. It extends [3D asset rules](../../frameworks/3d-asset-rules.md),
[scene craft](../../frameworks/scene-craft-techniques.md) and
[scene fallbacks](../../frameworks/scene-fallbacks-and-rtl.md) for this one job.

Verified: 2026-12-13. Evidence: ten automotive pages and one
configurator landing in the teardown [S724]; a 12-configurator reading
[S701]; a Three.js car configurator write-up [S705].

## 1. What the best car sites do

Film and photography lead the home page: 1 of 10 car sites asked for
WebGL on its home page; media weight ran 8.0 to 20.4 MB on four
makers; four of ten put a consent layer over the hero. [S724] The
real-time car lives one click deeper. Five render routes appear in
[S701]: Babylon.js (Nike, Fender), Three.js (a biscuit maker), a
browser-side WebGL car (McLaren), pre-rendered images (Porsche, Tesla,
Ray-Ban) and pixel streaming from a remote engine (Ferrari). The same
source says one maker left server-side streaming for client WebGL to
drop the GPU bill. [S701]

## 2. Pick the route by the options, not by taste

- **Rule**: count the independent options (paint, wheels, trim, parts)
  and the camera freedom wanted.
- **Route A, image set** (Blender renders): up to 3 independent options
  and 3 fixed angles, so 40 to 300 images in WebP or AVIF [judgment]. Cost: low;
  loads fastest; works on every phone. Default for a shop with a short
  catalogue.
- **Route B, real-time WebGL**: more than 3 independent options, or
  free orbit, or parts that move. One glb with named nodes, material swaps,
  instanced wheels, a poster set behind it. Default for a bike or car
  workshop that sells parts. Budget: stage limits of the
  [weight ledger](weight-ledger-from-teardowns.md).
- **Route C, pixel streaming**: never for our clients; it needs a GPU
  server per live session, and the cost does not fit a workshop. [S701]
- **Route D, hybrid**: images first, a "Rotate in 3D" button that loads
  the scene on tap. Default for the phone. Done when the images alone
  complete a purchase request.
- **Depart when**: the product has more than about 300 image
  combinations (switch A to B) or the target phones are low-end
  (switch B to D). [judgment]

## 3. Build the model once

1. Model in Blender ([blender pack](../../../blender/SKILL.md)); name the
   nodes `body`, `wheel_front`, `wheel_rear`, `seat`, `brake_caliper`.
2. Export one glb. Paint is a material, never a second file. Wheel
   variants are separate nodes toggled by visibility; repeated parts
   (bolts, spokes) use instancing in the build [S715].
3. Compress with Meshopt or Draco and KTX2 textures in the build [S715];
   self-host decoders [S721][S722]. Model near 1.5 MB to start; the
   scene's written budget decides, measured.
4. One small environment map for reflections; bake what does not move.
5. Four camera presets (front, side, wheel, interior) plus orbit with
   limits; free orbit must not go under the floor. The forum
   configurator offers presets, paint, wheels, calipers and a saved
   image. [S705]

## 4. State and price

Keep the configuration in the address (shareable), validate it against
the catalogue, compute the price from the catalogue, and show the price
as HTML text. Built and run (Node 22): an unknown key was dropped, a
value outside the catalogue fell back to the default, and a base of AED
24,500 plus matte paint (1,800) and forged wheels (4,200) gave 30,500.

```js
export const CAT = {
  paint: { pearl: 0, matte: 1800, satin: 900 },
  wheels: { road: 0, forged: 4200 },
  saddle: { std: 0, leather: 650 },
};
export function toQuery(cfg) { return new URLSearchParams(cfg).toString(); }
export function fromQuery(q, cat = CAT) {
  const cfg = {};
  for (const [k, v] of new URLSearchParams(q)) {
    if (cat[k] && Object.hasOwn(cat[k], v)) cfg[k] = v;
  }
  for (const k of Object.keys(cat)) {
    cfg[k] ??= Object.keys(cat[k])[0];
  }
  return cfg;
}
export function total(base, cfg, cat = CAT) {
  return Object.entries(cfg).reduce((s, [k, v]) => s + cat[k][v], base);
}
```

- **Rule**: the browser total is a display. The enquiry or order
  carries the configuration and the server prices it again from its own
  catalogue. **Trap**: trusting the client total.
- Prices in AED; show VAT as the client's accountant sets it (see
  [UAE specifics](../../uae.md) and
  [UAE commerce](../../frameworks/gulf-commerce.md)).
- Payment and delivery wording:
  [UAE commerce](../../frameworks/gulf-commerce.md).

## 5. Make it usable

- Every option is a real button in an HTML list that also drives the
  scene; keyboard users never need the canvas.
- Picking a part by tap (raycast) is optional; for dense meshes use a
  bounding-volume tree ([repos-w3](repos-w3.md)).
- The scene and the list show the same state; the 3D is a view of it.
- Reduced motion: no auto-rotate, no cinematic moves; orbit only on
  drag. Arabic: option names, price and labels are HTML text and mirror.
- **Trap**: one file per colour; PNG textures; a consent bar over the
  option list; a configurator that works only with a mouse.

## 6. Fallback ladder

Scene on a capable device; image set on a weak phone or Save-Data; a poster with
the option list and an enquiry button when WebGL or script fails
([scene fallbacks](../../frameworks/scene-fallbacks-and-rtl.md)). Done when each
rung completes an enquiry.

## 7. Checks before launch

- Phone profile: stage 1 weight and the scene's first-frame mark
  ([first frame](first-frame-and-gates.md)).
- Every configuration in the catalogue renders (loop through all of
  them in a test and screenshot).
- Price on the page equals the server's price for the same
  configuration.
- Share link restores the exact state; a bad link falls back to
  defaults.

## Fits and does not fit

Route A fits a short catalogue and weak phones; it does not fit free orbit.
Route B fits many options and part moves; it does not fit low-end phone
audiences. Route D fits mixed audiences. Route C fits none of our clients. Name
the route, why it fits this option count, and why the other two do not.

## Choosing

- **Image set (route A)**: a shop with up to three independent options
  and fixed angles; works on every phone and is the cheapest to keep.
  Does not fit: free orbit or moving parts.
- **Real-time WebGL (route B)**: a workshop selling parts, with more
  than three independent options or parts that move. Does not fit: low-end
  target phones; use route D.
- **Hybrid (route D)**: the default for phones; images complete the
  enquiry, "Rotate in 3D" loads the scene on tap.
- **Pixel streaming (route C)**: never for our clients; a GPU server per
  session does not fit a workshop's budget.
- **Switch rule**: from A to B above about 300 image combinations; from
  B to D when the audience is on weak phones.
- **Trap**: a price computed in the scene only. Compute it from the
  catalogue and show it as HTML text.
