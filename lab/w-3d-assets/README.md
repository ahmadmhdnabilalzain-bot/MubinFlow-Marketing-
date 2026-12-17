# w-3d-assets: original 3D models and environments (LEDGER 4oa)

Study row: HorizonX offers 228 CC0 glTF models and 16 environments.
Ours are made by our own code. No rival model, texture, shader or
picture was read, copied or traced.

- 31 models and 5 environments, listed in `catalogue.json`.
- `covers/<id>.webp`: cover picture of each (front view, 384 px).
- `items/<id>/README.md` and `LICENCE.txt`: per item facts and licence
  (CC0 1.0 style, our own, for client use).
- `sha256.json`: sha256 of every `.glb` and 12 second loop. The files
  themselves are held outside git (`held/` is ignored) and kept in the
  private references repository under `ours/w-3d-assets/`.
- `live-run.txt`: output of the real run, `planted-faults.txt`: each
  test rule broken on purpose and seen to fail.

## Tool

    node tools/asset-3d.mjs build [id ...]      # glb + budgets
    node tools/asset-3d.mjs render [id ...]     # front/side/back + loop
    node tools/asset-3d.mjs catalogue           # build + catalogue json
    node tools/asset-3d.mjs all                 # all of the above
    node --test tools/asset-3d.test.mjs

No Blender: it is not installed here. Models are built in Node with
three.js (geometry and glTF export). Our own procedural PBR maps
(metal-rough and normal, PNG) are packed into each `.glb`. Views and
the turntable are rendered in the machine's chromium (software GL)
and encoded with ffmpeg. Budgets (`tools/lib/asset-3d/budgets.mjs`):
model 40k triangles, 1.5 MB, 8 materials; environment 120k, 3 MB, 40.

Colour: the MubinFlow palette (`site-v2/src/css/tokens.css`, converted
to hex in `palette.mjs`, a test compares them) plus warm naturals
for food, wood and sand.

New dev dependency: `three` 0.180.0.
