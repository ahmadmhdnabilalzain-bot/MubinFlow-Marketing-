# Sources and figures: clean-pool/websites/3d/

Run 2026-12-24. No model that makes pictures or film was called.

## How to run

```sh
npm pack three@0.187.0   # unpack in an empty folder, outside the repo
THREE_DIR=<that>/package node \
  docs/verification/clean-pool/make-3d-live/run.cjs <empty folder>
```
`ONLY=turn,gpu` runs some. Screenshots land in the work folder. The last
full run: all 10 probes at each of 1440 x 900 and 390 x 844, 0 failed.
Chromium with SwiftShader (no graphics chip).

## Sources

- three.js 0.187.0, MIT: the package itself (build/, examples/jsm/).
- Camera: `lab/cap-perf/public/models/camera-opt/camera.glb`, Poly Haven
  Camera_01 by Rajil Jose Macatangay, CC0 (licence beside it).
- Light: `lab/cap-perf/public/hdr/studio_small_09_1k.hdr`, Poly Haven,
  Sergej Majboroda, CC0.
- Bottle and lantern: `lab/cap-blender/public/models/`, our own.
- Arabic face: IBM Plex Sans Arabic from the site build's fonts.

## Figures

| Figure | Value | From |
|---|---|---|
| Lantern raw / meshopt | 1,402,244 / 350,784 B | `stat` |
| Lantern Draco / KTX2 | 291,356 / 385,780 B | `stat` |
| Camera full / 512 | 3,008,252 / 1,559,152 B | `stat` |
| Studio HDR | 1,615,248 B | `stat` |
| KTX2 transcoder, gzipped | about 260 KB | `gzip -9` of js + wasm |
| three.core.js / three.module.js, gzipped | 290 / 129 KB | `gzip -9` |
| Camera scene | 11 calls, 53,976 triangles, 13 textures | run |
| Glass scene | 14 calls, 51,036 triangles | run |
| Lanterns, bloom off / on | 11 / 25 calls, 8 copies of 5 meshes | run |
| After dispose | 0 geometries, 0 textures | run |
| Calm scroll page | 1 screen tall, progress 0 | run |

## Seen (contact sheets in `make-3d-live/seen/`)

`desktop-1.jpg` camera, glass, cloth; `desktop-2.jpg` lanterns, cut by
light, Arabic; `desktop-3.jpg` TSL dissolve half and done; `phone.jpg`
all seven at 390.

Looks rejected and fixed while building: lens glass as a flat grey plug;
the strap deciding the camera's size; bloom washing the night scene to
fog; cloth grain too fine to see; phone lanterns and the phone TSL scene
lost in fog (the checks passed; only looking showed it).

## Not established

- Frame rate: no graphics chip here. The millisecond figures the run
  prints are software drawing and are not quoted.
- WebGPU: the backend started but drew nothing headless; only its WebGL 2
  fallback was seen.
- Draco and KTX2 lantern files were sized, not loaded; KTX2 loading ran
  on the camera. `BokehPass`, `GTAOPass`, `composer.dispose()` not run.
- No real phone or iOS Safari.

## Fresh reader

A sub-agent with only the two 3D pages, `how-to-build.md`,
`how-to-move.md`, three.js and the assets built "Ghaf Terrace Lamps" (an
invented Ras Al Khaimah business) in English and Arabic in about 11
minutes without asking: turning, dusk to night by scroll, reduced motion,
no-WebGL fallback; 11 calls, 37,022 triangles. Its files were scratch and
are not kept; `seen/reader.jpg` is its screenshots (phone x 4, wide x 4).
It found the night lamp unconvincing from the pages alone. Added since,
run and looked at: `3d/evening.md` (`dusk.html`, `seen/dusk.jpg`).

## Round 2: a real place (lead's review)

Poly Haven, CC0 1.0, fetched by `room.html`'s builder and checked against
`make-3d-live/assets.sha256`: painted_plaster_wall,
wood_cabinet_worn_long, vintage_wooden_drawer_01, brass_goblets,
brass_diya_lantern, ceramic_vase_02, brass_vase_03. Nothing from them is
committed. Run `ONLY=room,compare` (needs the network). The GLB with its
own clip is made at run time (`drawer-open.glb`, 932,248 B). Compared by
eye with `clean-pool/websites/pictures/` oryzo and dior-dioriviera (fetched
with `tools/clean-pool-pictures.mjs fetch <site>`); losses: `3d/place.md`
D31. The bottle and lantern scenes of round 1 are kept as recipes for one
setting each; the lead judged them not at the level.
