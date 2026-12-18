# mockup-studio

Our own mockup editor: 46 recipes in 11 families (phones, laptops,
tablets, monitors, a watch, cards, boxes, bags, garments, signs and
small props) that put a design on a 3D model with a pose, light,
backdrop and lens, then export PNG, JPG, MP4 or an HTML embed.
Licence: CC0 (see `LICENCE.md`). Nothing is copied from another
editor; every model is a recipe in `src/models/`.

## Use

- `marketingModel(id)`: a recipe (parts, groups, poses, design aspect).
- `MARKETING_CONTROLS`, `marketingNormalise(raw)`: the controls (tilt,
  turn, lean, position X and Y, zoom, perspective, lens blur, light,
  mood, backdrop, transparent, shadow, frame, size) with min, max,
  step; ranges clamp, anything else wrong throws.
- `marketingTimeline`, `marketingSample`, `marketingMotion`: keyframes
  from 1 to 30 s and six motion presets.
- `marketingExportImage`, `marketingExportVideo` (H.264, no audio,
  30 or 60 fps, 3 to 15 s, long edge at most 1920),
  `marketingExportEmbed` (one self-contained page, drag to turn).
- `live/page.ts` paints in a browser; `pnpm --filter
  @payroll/marketing-mockup-studio live` runs the exports for real.

## Checks

`npx vitest run`: recipes (every reference page has one), controls,
timeline, and a real render in headless Chromium. The live run is
filed in `lab/w-gap-mockups/`.

## Status against the references

No catalogue row has moved from gap to ours: the reference captures of
the editor stage show a loading spinner, so no side-by-side judge
exists yet. See `lab/w-gap-mockups/status.md`.
