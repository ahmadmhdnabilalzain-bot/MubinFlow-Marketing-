# shader-extra

Five more original WebGL2 shader families, built to the same contract as
`@payroll/marketing-shader-library` and run by its own renderer and
schema code: metaballs, colour panels, dot orbit, pulsing border and gem
smoke. Licence: CC0 (see `LICENCE.md`).

| id | family | own slider |
| --- | --- | --- |
| `melt-metaballs` | metaballs | blobs (3 to 7) |
| `slide-colour-panels` | colour-panels | panels (3 to 9) |
| `grid-dot-orbit` | dot-orbit | density (8 to 40) |
| `frame-pulsing-border` | pulsing-border | rings (1 to 6) |
| `facet-gem-smoke` | gem-smoke | facets (4 to 14) |

## Use

```ts
import { extraMountShader } from "@payroll/marketing-shader-extra";

extraMountShader(canvas, "melt-metaballs", { settings: { blobs: 6 } });
```

`extraShaderSchema(id)`, `extraShaderDefaults(id)` and
`extraShaderNormalise(id, raw)` give the controls in the library's shape
(`colour0..colour4`, `speed`, `scale`, `intensity`, the own slider,
`maxDpr`, `budget`, and the preview-only `paused` and `time`).

## Behaviour

- No WebGL2: the CSS gradient in the shader's colours.
- Reduced motion or a low-power hint: one still frame at `stillAt`.
- Frame budget trips: the loop stops on the still frame.
- Loop: one cycle is 12 s at speed 1; the picture at 12 s equals the
  picture at 0 s.

## Checks

- `pnpm --filter @payroll/marketing-shader-extra test`: schema, unique
  ids and no copied code (node); compile, not blank, movement, loop
  closure, slider, fallback, still and budget (headless Chromium).
- `pnpm --filter @payroll/marketing-shader-extra live`: one 12 s loop
  per family to MP4, probed with ffprobe, under `lab/cap-map`.

Not yet registered in library-mcp; that waits for the lead.
