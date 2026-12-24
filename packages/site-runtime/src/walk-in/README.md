# Walk-in opening

A hinged 3D folio whose screens the visitor walks into. One JSON file
directs it (shape: `spec.ts`; example:
`jobs/mubinflow-ae-site/walk-in/walk-in.json`). Leaves show in list
order; each `id` is the product's address (`#/id`).

## Commands (from `packages/site-runtime`)

- build the double-click folder:
  `pnpm exec tsx scripts/build-walk-in.ts <data.json> <out>`
- prove it: `pnpm exec vitest run tests/walk-in*.test.ts`
- rebuild the folio model (needs Python 3.13 with `bpy==5.3.0`, numpy):
  `python -I engines/blender-image/folio.py <out.glb>`

## Gotchas

- A `file://` page may not fetch, so the model and screens travel in
  `assets.js`. Rebuild the folder after any change.
- The end of the walk is measured from the product page's own picture,
  so restyling that picture moves the camera with it.
- The model takes three leaves. More or fewer needs `folio.py` changed.
- `insideFaults(page)` in `checks.ts` asks a built site for a soft
  picture, a missing way back and a keyboard trap.
