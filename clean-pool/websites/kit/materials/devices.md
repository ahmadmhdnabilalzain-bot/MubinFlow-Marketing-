# Device frames with the client's screen (our `mockup-studio`)

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

Seen with a real page screen on them: `device` (one phone), `phone-duo`
(front and back), `tablet`. All ours, CC0 (`packages/mockup-studio`).

The screen must be a real capture of the client's real site (B19, B20).

The package paints our own sample design by itself. For a client's screen,
write a page entry that does this (run on 24 December):

```ts
const model = marketingModel(id);
const design = await marketingLoadDesign(src);
// phone only: start the screen picture below the camera cut-out
if (id === "device" || id === "phone-duo") {
  const g = design.getContext("2d")!;
  const band = Math.round(design.height * 0.06);
  const page = g.getImageData(0, 0, design.width, design.height);
  const [r, gr, b] = page.data;          // the page's own corner colour
  g.fillStyle = `rgb(${r},${gr},${b})`;
  g.fillRect(0, 0, design.width, design.height);
  g.putImageData(page, 0, band);         // the foot falls off the screen
}
const tex = new THREE.CanvasTexture(design);
tex.colorSpace = THREE.SRGBColorSpace;
tex.anisotropy = 8;
const st = marketingStudio(document.createElement("canvas"), model, tex);
marketingPaint(st, { width: 700, height: 875, settings:
  marketingNormalise({ mood: model.mood, turn: p.turn, tilt: p.tilt }) });
const picture = st.renderer.domElement.toDataURL("image/png");
```

`p` is `marketingPose(model.poses[0])`. `src` is a data URL. Bundle and open
the page with `live/bundle.ts` of the package.

Two things we saw go wrong:
- Without the lines above, the phone's camera cut-out cut through a headline.
  The same lines push the last 6% off the screen: keep nothing needed there.
- A design of the wrong shape is stretched (a phone page on `card` was).
  Draw the design at the model's own `aspect`.

Looks cheap: a near-empty screen; the device small in a big empty frame; a
hard grey shadow running off to one side on a tall crop.
Laptops, hand, rocks and most of the 46 recipes: see `missing.md`.
