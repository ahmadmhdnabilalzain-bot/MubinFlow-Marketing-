# Product screens in 3D: readable at 1440 and 375

Verified: 2026-12-14

## Technique

Put a real screenshot on a lit device as an emissive texture. The
device is a supplied or generated model or picture, or the client's
real model, never one built from shapes (5ad, 5bc). Use one
screenshot per breakpoint, fit the camera to the screen, and measure
the screen's pixel width. Demo: `05-screens`.

## Who uses it

Apple Siri shows the device with real interface cards, as pre-rendered
media, with a `small.mp4` for phones [S39218]. Umbrel serves wide and
portrait hero variants [S39220]. The product UI is the imagery in both.

## Minimal code

```js
tex.colorSpace = SRGBColorSpace;
tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
const screen = new MeshStandardMaterial({
  color: '#000', emissive: '#fff', emissiveMap: tex,
  emissiveIntensity: 1.15, roughness: 0.2, metalness: 0,
});
// the screen of the supplied device model, by its node name
const face = device.getObjectByName('screen');
face.material = screen;
```

Make the shots from a real responsive page, not a mock-up
(`site_look` or `web_capture` with `widths`: 1440x900 at 2x,
390x844 at 3x, jpeg 82).
Measure readability:

```js
const px = toPx(ndcRect(camera, device.userData.face), w, h);
document.body.dataset.readable = String(px.right - px.left >= need);
```

## Settings that matter

- Texture: sRGB, anisotropy at the GPU maximum (16 in the lab),
  mipmaps on, width 2x the displayed width. Desktop jpg is 141 KB,
  phone jpg 104 KB.
- Pick the device by breakpoint: laptop at 1440, phone at 375. A
  1440 screenshot squeezed into a phone is unreadable.
- Readability gate: the screen must show at least 640 px wide at 1440
  and 250 px at 375 (lab: 655 and 259) [judgment].
- Emissive intensity 1.15 gives white UI near 0.97 after Neutral tone
  mapping; 0.92 looked grey.
- No bloom on UI: bloom threshold 1.0 and UI luminance at or below 1.
- Leave a lid angle of 6 degrees or less and the camera elevation at
  0.16 so the screen is not foreshortened.

## Failure it prevents

Screens too small to read; washed-out or grey screens; blurry text
from missing anisotropy; a desktop screenshot on a phone device; a
screen with square corners poking out of a rounded body.

## Phone version

Phone device, phone screenshot, fitted into the band below the text
(see [portrait fit](3d-portrait-fit.md)). Measured in the lab at 375:
screen 259 px wide (gate 250), text at about 0.7 of its screenshot
size, legible. Desktop laptop: 655 px (gate 640).

## Sources

[S39212] three.js r187 materials. [S39218] Siri. [S39220] Umbrel.
Pairs with [layout-screens.md](layout-screens.md) for the DOM version.
