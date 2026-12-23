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

## Pointer in an order

Every shader block takes `pointer`: `off` (default), `follow` or `hold`.
`src/pointer.ts` reads the pointer only while the shader runs; a still
frame (reduced motion, low power) never leans. A touch tap leans for
1.6 s. The fragment shader's `u_p` is zero unless a block asked.

## Scene variables in an order

The `scene-variables` web block takes numbers, colours and switches,
named variants, a `drives` shader block with a `map` of variable to
setting, and a `source` of clock or microphone (the microphone only
through a visible toggle the visitor presses). `src/variables-block.ts`
turns the order's props into the definitions above and gives the
refusals in words.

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

## Looks and the editor (shader editor unit)

251 looks, one for every HorizonX shader row of the catalogue unit
`shader-editor` (53 URLs sit in two parts of the catalogue, so 304 rows
and 251 looks). A look is a technique (GLSL plus the words of its
sliders, ours) with a palette (ours) and the numbers of each slider
taken from its row: the same ranges, steps and defaults, so the same
kind of controls. 47 techniques: 14 gradient techniques that share ten
sliders, and 33 single pieces with their own.

- `src/looks/looks.json`: the looks (generated: `pnpm looks`; the test
  `pnpm looks:check` fails when it is stale).
- `src/looks/techniques.ts`: the techniques (`engine-a` to `engine-f`).
- `marketingLookSchema`, `marketingLookNormalise`: controls in the
  editor's shape (colour, range, choice), grouped Colours / Look /
  Motion; ranges clamp, unknown keys and wrong types throw.
- `marketingLookExport(row, settings, "html" | "react" | "svelte")`: a
  self-contained component with the shader and the baked numbers; still
  first, reduced motion and low power show one frame, hidden tab pauses.
- `marketingLookPrompt`: the look and its settings in words.
- `pnpm editor out.html`: the editor page (list, picture, controls,
  Copy prompt, HTML / React / Svelte export).
- `pnpm video <lookId> out.mp4 --size 720 --fps 30 --seconds 5`: the
  MP4 export, every frame from the real renderer, encoded by ffmpeg.
  Sizes 480 / 720 / 1080 / 1440 / 2160, 12 to 60 fps, 5 / 10 / 15 s.
- A loop is 8 s at speed 1 and closes with no seam (a test checks it).

The beat check against the held captures is `tools/shaders-beat.mjs`;
what it found is in `lab/w-gap-shaders/`.
