# Device frames with the client's screen (our `mockup-studio`)

Seen with a real page screen on them: `device` (one phone), `phone-duo`
(front and back), `tablet`. All ours, CC0 (`packages/mockup-studio`).

The screen must be a real capture of the client's real site (B19, B20).

The package paints our own sample design by itself. For a client's screen,
write a page entry that does this (run on 24 December):

```ts
const model = marketingModel(id);
const tex = new THREE.CanvasTexture(await marketingLoadDesign(src));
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
- The phone's camera cut-out covers the top of the screen and cut through a
  headline. Capture with 60 px of empty space at the top of a 390 wide page.
- A design of the wrong shape is stretched (a phone page on `card` was).
  Draw the design at the model's own `aspect`.

Looks cheap: a near-empty screen; the device small in a big empty frame; a
hard grey shadow running off to one side on a tall crop.
Laptops, hand, rocks and most of the 46 recipes: see `missing.md`.
