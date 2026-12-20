# FX blur and lens

Nine real-time blur, glow and lens effects for the layer stack
(`@payroll/marketing-layer-stack`), registered through its one effect
interface. Closes capability T22 of the web-a map.

| Effect | id | Passes | Reads a pixel |
| --- | --- | --- | --- |
| Gaussian blur | `gaussian-blur` | 2 | 66 |
| Fast blur (Kawase) | `fast-blur` | 5 | 20 |
| Bokeh blur | `bokeh-blur` | 1 | 96 |
| Progressive blur | `progressive-blur` | 2 | 50 |
| Radial (spin) blur | `radial-blur` | 1 | up to 64 |
| Zoom blur | `zoom-blur` | 1 | up to 64 |
| Bloom | `bloom` | 1 | 97 |
| Halation | `halation` | 1 | 97 |
| Chromatic aberration | `chromatic-aberration` | 1 | 9 |

Controls (each has a range and a default; see `controlsOf`):
gaussian, fast: radius. bokeh: radius, highlights. progressive: radius,
position, band, falloff, angle. radial: angle, centre. zoom: strength,
centre. bloom: radius, threshold, intensity. halation: radius, tint,
threshold, intensity. chromatic: amount, radial, angle, centre.

## Use

```ts
import { mountStack } from "@payroll/marketing-layer-stack";
import { registerBlurLens, controlsOf } from "@payroll/marketing-fx-blur-lens";

registerBlurLens();               // once; repeating it is harmless
mountStack(canvas, { width: 390, height: 844, layers: [
  { id: "photo", source: { kind: "image", image },
    effects: [
      { id: "progressive-blur", params: { radius: 24, position: .6 } },
      { id: "bloom", params: { threshold: .6, intensity: 2 } },
      { id: "chromatic-aberration", params: { amount: 4 } } ] } ] });
controlsOf("bloom");  // label, kind, min, max, default for a panel
```

`controlsOf(id)` gives a panel what it needs for each control;
`costOf(id)` gives passes and reads a pixel, built from the constants
the shader itself uses. The stack checks every value against its range
and refuses with the reason.

## How each one works

- All colour work is premultiplied, so a clear edge never darkens.
  Radii are in canvas pixels. Out-of-frame reads repeat the edge pixel.
- Gaussian and progressive blur are two separable passes (rows, then
  columns); progressive reads its radius per pixel from the distance to
  a focus band (`position` 0 is the top at angle 0).
- Fast blur is four diagonal reads a pass over five passes, with
  growing offsets; about a third of the gaussian's reads.
- Bokeh, bloom and halation gather from a spiral of taps with a fixed
  per-pixel rotation, so the result is stable between frames.
- Radial and zoom blur take as many reads as the smear is long at that
  pixel (up to 64): the centre stays sharp and cheap.
- Bloom and halation are one pass each: the glow is gathered, then
  screened onto the untouched layer (a pass chain would lose the layer).
- Chromatic aberration reads nine steps along the line out from the
  centre (or one angle), weighted by colour, so the fringe is smooth.

## Known limits

- Bokeh, bloom and halation are a sampled estimate. A very small bright
  point with a large radius shows as faint static grain, not a smooth
  halo; bright areas of a few pixels or more are smooth.
- The stack's buffers are 8 bit: many passes in a row can band a smooth
  gradient (a sky), whatever the effect.
- The stack allows eight effects a layer, so the nine do not fit on one
  layer together.
- Frame times in the proof are software-rendered (no GPU); they bound
  the cost, they do not predict a phone.

## Check

```
pnpm --filter @payroll/marketing-fx-blur-lens test
pnpm --filter @payroll/marketing-fx-blur-lens typecheck
pnpm --filter @payroll/marketing-fx-blur-lens live   # the proof frames
```

The browser tests and the live run need Chromium (`CHROMIUM_PATH`, or
`/opt/pw-browsers/chromium`); without it the browser tests skip.
