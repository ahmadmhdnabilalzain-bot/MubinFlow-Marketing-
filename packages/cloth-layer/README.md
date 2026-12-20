# cloth-layer

A cloth sheet as a layer: a banner, a photo or a video frame hung on a
grid of points that fall under gravity, lean in the wind, stay put where
they are pinned and fold when the pointer pushes through them. Original
code (its own verlet sheet); it copies no rival's shader or look.

## Parts

- `sim.ts`: `createCloth`, `stepCloth`, `settle`, `resetCloth`. Stretch,
  shear and bend links; gravity; wind with a gust that rolls across the
  sheet; pins (`corners`, `top`, `sides`, `none` or a list of grid
  points); `slack` draws the held points in so the sheet sags; the
  pointer folds it toward the viewer.
- `mesh.ts`: the sheet as triangles with UVs and per-point normals.
- `looks.ts`, `raster.ts`: `renderCloth`, the CPU renderer, in three
  looks: `solid` (the picture, lit and folded), `wireframe` (the grid
  over a faint picture) and `glass` (the picture bent and seen through,
  with a highlight and rim). The texture is a picture or a function of
  time, so a video frame works the same way.
- `mount.ts`: `mountCloth` draws on a canvas every frame; under
  `prefers-reduced-motion` it draws one settled still and never moves.
  `trackPointer` turns real pointer events into folds.

## Use

```ts
const layer = mountCloth(canvas, bannerPicture, { look: "solid",
  cloth: { cols: 41, rows: 23, width: 640, height: 360, pins: "top",
    wind: { x: 20, z: 110, gust: 0.4 } } });
const stop = trackPointer(canvas, layer);
// layer.setLook("glass"); layer.setTexture((t) => videoFrameAt(t));
```

## Checks

`pnpm --filter @payroll/marketing-cloth-layer test` (the browser tests
need Chromium and skip without it) and `typecheck`. The live run, with
no spend, is `pnpm --filter @payroll/marketing-cloth-layer live`; it
writes under `lab/cap-map/web-a/cap-cloth-layer`.

The browser code imports only types from `image-effects`, because that
package's index reaches node-only code.
