# effects-stylise

Five picture effects that the raster set in `image-effects` did not have,
built on its `MarketingRaster` (float RGBA, 0..1). Each takes a raster and
options, and returns a new raster, an editable SVG, the marks it made and a
few numbers about the run. The source picture is never changed.

- `guilloche`: woven rosette rings; the line is thick where the source
  is dark.
- `recursive-grid` (`recursiveGrid`): quad-tree cells, cut deeper where
  there is detail.
- `mondrian`: unequal blocks in a flat palette, white first, thick dark
  lines.
- `tracking` (`trackingMarkers`): finds standout blobs; box, circle,
  label and link marks.
- `pixel-stretch` (`pixelStretch`): pixels past a brightness line smeared
  along a row or column.

```ts
import { stylise, mondrian } from "@payroll/marketing-effects-stylise";

const out = stylise("tracking", raster, { labels: ["SHOP", "SIGN"] });
// out.raster, out.svg, out.marks, out.info
const blocks = mondrian(raster, { blocks: 20, accent: 0.4, seed: 3 });
```

## Behaviour to know

- Every effect is seeded and repeatable: the same picture and options give
  the same pixels.
- Colours are `#rrggbb`; anything else throws.
- `mondrian` asks for `blocks`, but never cuts below `minSide`, so it may
  return fewer.
- `tracking` takes `markers` (`box`, `circle`, `label`, `link`); give
  `threshold` for a fixed stand-out value, or `coverage` for a share of cells.
- The labels use a built-in 3 by 5 pixel font: capitals, digits and
  `. - : % # /`.

## Check

```
pnpm --filter @payroll/marketing-effects-stylise test
pnpm --filter @payroll/marketing-effects-stylise typecheck
```

The live proof is `lab/cap-map/web-a/cap-effects-stylise/prove.mjs`
(filed in `docs/verification/cap-effects-stylise.txt`).
