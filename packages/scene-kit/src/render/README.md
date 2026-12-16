# Scripted renders and product geometry (BC-A)

A scene spec (JSON) goes in; renders, depth, masks and normals come
out. Blender runs headless through `bpy`. Nothing here is copied from
other projects: it does the same job as
[BlenderProc](https://github.com/DLR-RM/BlenderProc) (scripted
renders, many views, depth and mask passes) and
[CAD Sketcher](https://github.com/hlorus/CAD_Sketcher) (exact shapes
from dimensions and constraints). We wrote it from their documented
behaviour; no code copied.

## Use

```ts
import { packshotSet, renderScene } from "@payroll/marketing-scene-kit";
const spec = packshotSet({ object: { id: "bottle",
  product: { kind: "bottle", heightMm: 220, bodyDiameterMm: 70,
    neckDiameterMm: 26, neckHeightMm: 30, shoulderHeightMm: 30 } },
  width: 1080, height: 1080, passes: ["beauty", "depth", "mask"] });
const { manifest } = await renderScene(spec, "out/bottle");
```

`turntable(opts, frames)` gives a 360 degree spin; `packshotSet` the
usual angles (front, three quarter, left, right, back, top, low
angle, detail). A model file (`.glb .gltf .obj .stl .ply`) can replace
`product`.

## Files out

Per view: `<label>.png` (RGBA), `<label>_depth.png` (16 bit grey, 0 =
near, 1 = far, range in `manifest.json`), `<label>_normal.png` (world
normals, n x 0.5 + 0.5), `<label>_mask.png` (object ids) and one
`<label>_mask_<id>.png` per object. Boxes are in `manifest.json`.
A transparent background with a shadow-catcher floor gives a cut-out
with its shadow for compositing.

## Parts

- `spec.ts` the scene spec; `validate.ts` says every problem at once.
- `sketch.ts` the constraint solver; `mesh.ts` extrude and revolve;
  `product.ts` box, cylinder, bottle, lathe, sketch-made parts.
- `cameras.ts` orbit, spiral, packshot, seeded random, fixed poses.
- `job.ts` spec to job file; `runner.ts` runs Blender; `sets.ts`
  ready-made turntable and packshot specs.
- `blender/*.py` the scene build and the passes (depth and masks are
  rendered through a flat material override, so they line up with the
  beauty render pixel for pixel).

Run `node --import tsx scripts/proof-render.ts out/` for the
delivery-size proof set (needs bpy: `three-d/scripts/install-blender.sh`).

## On the GPU studio

With no local Blender, `renderSceneRemote(spec, outDir, { endpointId,
key })` (`remote.ts`) sends one `blender` job to the studio
(`engines/gpu-studio`) and writes the same files and `manifest.json`
as `renderScene`. The scripts are read from the studio image
(`scene-kit/render_scene.py`, copied by its Dockerfile), not sent:
the studio runs image scripts only. A model file or an hdri background
is refused (the job carries text only). The whole answer must stay
under 9 MB, so keep views and size modest or render in several
sets; the job file must stay under 2 MB. A failed job fails with the
studio's words; there is no fallback to a local Blender.
