# Scripted renders (BC-A)

A scene spec (JSON) goes in; renders, depth, masks and normals come
out. Blender runs headless through `bpy`. An object is a model file
(`.glb .gltf .obj .stl .ply`); no shape is drawn by code. Nothing here
is copied from other projects: it does the same job as
[BlenderProc](https://github.com/DLR-RM/BlenderProc) (scripted
renders, many views, depth and mask passes). We wrote it from the
documented behaviour; no code copied.

## Use

```ts
import { packshotSet, renderScene } from "@payroll/marketing-scene-kit";
const spec = packshotSet({ object: { id: "bottle", model: "bottle.glb" },
  width: 1080, height: 1080, passes: ["beauty", "depth", "mask"] });
const { manifest } = await renderScene(spec, "out/bottle");
```

`turntable(opts, frames)` gives a 360 degree spin; `packshotSet` the
usual angles (front, three quarter, left, right, back, top, low
angle, detail).

## Files out

Per view: `<label>.png` (RGBA), `<label>_depth.png` (16 bit grey, 0 =
near, 1 = far, range in `manifest.json`), `<label>_normal.png` (world
normals, n x 0.5 + 0.5), `<label>_mask.png` (object ids) and one
`<label>_mask_<id>.png` per object. Boxes are in `manifest.json`.
A transparent background with a shadow-catcher floor gives a cut-out
with its shadow for compositing.

## Parts

- `spec.ts` the scene spec; `validate.ts` says every problem at once.
- `cameras.ts` orbit, spiral, packshot, seeded random, fixed poses.
- `job.ts` spec to job file; `runner.ts` runs Blender; `sets.ts`
  ready-made turntable and packshot specs.
- `blender/*.py` the scene build and the passes (depth and masks are
  rendered through a flat material override, so they line up with the
  beauty render pixel for pixel).
