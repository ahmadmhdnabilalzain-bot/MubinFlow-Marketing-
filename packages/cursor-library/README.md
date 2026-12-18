# cursor-library

41 original cursors for any web page, drawn in code on Canvas 2D (a few
move page elements): pointers with art, trails, physics, fields,
lenses and text. Each has a settings schema the site editor can read,
a reduced-motion and touch rule, a frame budget and export as HTML,
React or Svelte. Licence: CC0 (see `LICENCE.md`).

## Use

```tsx
import { MarketingCursor } from "@payroll/marketing-cursor-library";

<MarketingCursor id="silky" settings={{ width: 20, glow: 0.8 }}>
  <h1>Any content</h1>
</MarketingCursor>
```

Without React: `marketingMountCursor(element, id, { settings })` draws
the cursor in a canvas over `element` and returns `{ mode, reason,
frames, update, stop }`.

## Kinds

- pointer: `aero-arrow`, `custom-pointer`, `y2k-arrow`,
  `y2k-heart-arrow`, `bit-arrow`, `bit-pencil`, `bit-heart`, `y2k-star`,
  `y2k-bunny`, `y2k-cherry`, `kitty`, `peepers`, `figma`, `butterfly`,
  `eyes`: the art replaces the native pointer while it is over the
  stage.
- trail: `ghost`, `silky`, `swirl`, `stardust`, `pixel-trail`,
  `dot-trail`, `click-burst`, `shockwave`.
- physics: `rope`, `spring-chain`, `squish`, `cloth`, `fluid-smoke`,
  `ink-fluid` (the last two on a small stable-fluids grid).
- field: `ascii-field`, `magnet-lines`, `crosshair`, `dot-ring`,
  `particle-web`, `magnetic`.
- lens: `flashlight`, `dot-grid-warp`, `liquid-glass`,
  `liquid-glass-trail`.
- text: `text-flag`, `variable-type`.

## Settings

- `marketingCursorSchemaFor(def)` / `marketingCursorSchema(id)`: the
  controls in the editor's shape (`colour`, `range`, `toggle`, `text`;
  `exported` says whether the exported code carries the control). Every
  cursor has `colour0..2`, `size`, `speed`, its own sliders, switches
  and texts, `maxDpr`, `budget` and the preview-only `paused`.
- `marketingCursorNormalise(schema, raw)`: settings from outside checked
  against the schema; ranges are clamped, unknown keys, wrong types and
  bad colours throw.
- `catalogue.json`: one row per cursor (`pnpm ... catalogue`).

## Behaviour

- Reduced motion, a touch screen (coarse pointer) or a low-power hint
  (save-data, 2 GB or less, 2 cores or fewer): nothing is drawn and the
  native pointer stays (`mode` is `off`, `reason` says why).
- Frame budget: when too many frames run long the cursor is removed and
  the native pointer returns (`reason` is `slow`). The `budget` setting
  turns this off.
- The native pointer is hidden only while a pointer-art cursor is over
  the stage and drawing.
- Hidden tab: no drawing. The loop sleeps when nothing moves.
- Cursors that move page elements (`magnetic`, `variable-type`,
  `liquid-glass`, `liquid-glass-trail`) put them back on `stop()`.
  `magnetic` moves `[data-magnetic]` elements; `variable-type` wraps the
  `[data-cursor-type]` headline (or the first h1 or h2) in spans.

## Export

`marketingExportCursor(id, { format, settings })` from
`@payroll/marketing-cursor-library/export` (Node) returns one
self-contained file: `html` (one script), `react` (a TSX component) or
`svelte`. The runtime and the one cursor are bundled and minified in it;
no request, no library but React. The settings are checked first.

## Checks

- `pnpm --filter @payroll/marketing-cursor-library test`: schema,
  tracker, physics, every cursor in headless Chromium (draws, moves,
  settings reach the picture), the runtime rules and every export in all
  three formats.
- `pnpm --filter @payroll/marketing-cursor-library live`: the live run
  (every cursor through the real runtime with a real mouse; pictures to
  `lab/w-gap-cursors/`).
- `node --import tsx tools/cursors-beat.mjs`: each family's cursor
  beside the HorizonX one, judged blind (`org/cursor-verdicts.json`).

## Limits

Software rendering is far slower than a GPU, so frame times in the live
run say little about a phone or laptop. The liquid-glass lens needs
`backdrop-filter: url()` (Chromium); other browsers get a blur and
saturation lens instead.
