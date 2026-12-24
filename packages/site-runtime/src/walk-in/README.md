# Walk-in opening

A hinged 3D folio whose screens the visitor walks into. Each walk ends
on that product's own full page. One JSON file directs it (shape:
`spec.ts`; example: `jobs/mubinflow-ae-site/walk-in/walk-in.json`).
Leaves show in list order; each `page` is a file beside the data file.

## Commands (from `packages/site-runtime`)

- build the double-click folder:
  `pnpm exec tsx scripts/build-walk-in.ts <data.json> <out> [--trial]`
  (a trial takes `--copy=<filed copy json>` to show the real words)
- prove it: `pnpm exec vitest run tests/walk-in` (SwiftShader, about
  8 minutes)
- rebuild the folio model (needs Python 3.13 with `bpy==5.3.0`, numpy):
  `python -I engines/blender-image/hero_export.py <screens dir> <out.glb>`
  (the still itself: `hero_still.py`; positions: `hero_layout.json``

## What a product page must have (`pages.ts`, refused otherwise)

- first: `<img data-walk-screen>` of that leaf's screen file, the
  window's width, `aspect-ratio:16/10; object-fit:cover;
  object-position:0 0`: the walk ends exactly over it
- sections `data-section="what|replaces|does|start|action"`
- a link back marked `data-walk-back`
- `--trial` stands in pages that say "words not written yet"

## Gotchas

- A `file://` page may not fetch, so the model and screens travel in
  `assets.js`, added after the first picture. Rebuild after any change.
- Metal and light are baked from the still's own camera and drawn unlit.
  A new pose means a new export, and `hero_layout.json` holds three
  leaves: more or fewer needs new corners there.
- A screen's `focus` may run past the picture's foot; the foot is then
  carried on in the brand's paper. Keep it equal to the layout's crop.
- `arrivalFaults(page)` in `checks.ts` asks a built site for a soft
  picture, a missing way back and a keyboard trap.

## Engraved leaves and the order's still

- A leaf with `"rest": "engraved"` in `hero_layout.json` shows a relief
  (`hero_relief.py`) at rest; its screen comes through on hover, focus,
  the walk in, or in the middle of a phone.
- `node tools/record-opening-still.mjs <order.json> <still.png>` records
  the still as `order.openingStill.file` (the one here:
  `docs/verification/walk-in/opening.png`).
