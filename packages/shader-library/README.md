# shader-library

32 original WebGL2 shader components for React, in eight families: sky,
aurora, water, fabric, vortex, light, pattern and solid. Each one is a
full-frame fragment shader in the MubinFlow palette by default, with a
settings schema the site editor can read, a still fallback, reduced-motion
and low-power behaviour, a frame budget, a cover picture and a 12 second
seamless loop. Licence: CC0 (see `LICENCE.md`).

## Use

```tsx
import { MarketingShader } from "@payroll/marketing-shader-library";

<MarketingShader id="curtain-aurora"
  settings={{ speed: 0.5, colour1: "#2b3fff" }} />
```

Without React: `marketingMountShader(canvas, id, { settings })`.

## What each shader has

- `MARKETING_SHADERS`: the list (`id`, `name`, `family`, `about`,
  `colours`, own slider, GLSL body).
- `marketingShaderSchema(id)`: the controls, in the same shape the
  site editor derives (`colour`, `range`, `toggle`; `exported` says
  whether the exported snippet carries the control). Every shader has
  `colour0..colour4`, `speed`, `scale`, `intensity`, its own slider,
  `maxDpr`, `budget`, and the preview-only `paused` and `time`.
- `marketingShaderNormalise(schema, raw)`: settings from outside
  checked against the schema; ranges are clamped, unknown keys, wrong
  types and bad colours throw.
- `catalogue.json`: one row per shader (see `marketingShaderCatalogue`).

## Behaviour

- No WebGL2: the CSS gradient in the shader's colours.
- Reduced motion, or a low-power hint (save-data, 2 GB or less, 2 cores
  or fewer): one still frame at the shader's `stillAt` second; no loop.
- Frame budget: when too many frames run long the loop stops on the still
  frame (`reason` is `slow`). The `budget` setting turns this off.
- Hidden tab: no drawing.
- Loop: one cycle is 12 s at speed 1; the picture at 12 s equals the
  picture at 0 s (a test checks every shader).

## Checks

- `pnpm --filter @payroll/marketing-shader-library test`: compiles,
  settings clamp, fallback, reduced motion, low power, budget, loop
  closure and movement for each shader, in headless Chromium (software
  WebGL2).
- `pnpm --filter @payroll/marketing-shader-library live`: the live run:
  every shader through the real runtime in the browser, not blank, moves;
  writes covers and loops to `lab/w-shader-library/` (loops are kept out of
  git and listed by sha256).

## Limits

Software WebGL is far slower than a GPU, so frame times measured in the
live run say little about a phone or laptop. The frame budget is a guard,
not a promise. Colour overrides should keep the order dark to light; the
ramp runs through the five stops in order.
