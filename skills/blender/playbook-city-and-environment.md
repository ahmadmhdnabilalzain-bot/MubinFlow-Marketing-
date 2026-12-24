# Playbook: a city or large environment, from brief to render

Verified: 2026-12-13 (bpy 5.3.1, run headless; manual 5.3).

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead.

Read for: any film or still whose subject is a city, a skyline, a
district or a large landscape, built and rendered by script on the
rented GPU machine. Hand-offs to the compositor and the checks on the
finished file are in playbook-3d-routes.md and judging-a-finish.md.

Client pieces: the object comes from a generated, scanned or supplied
model (SKILL.md principle 12, `LEDGER.md` 5bd). Shapes built by script
here are for tests and camera plans only.

The order follows a practitioner's own: layout and terrain first,
buildings grown from the ground up, props, then procedural shading
[S431].

Each step names the file that holds the rules; this page holds the
order, the numbers to write down and the stop points.

## Step 1. Read the brief and fix the type

Write five lines in the job file before anything else:
0. Whom it is for, what it must change and the script it comes from.
1. Real or invented city (city-streets-blocks-terrain.md). Default:
   invented, UAE coastal, named as invented.
2. Shot type: one hero frame, a flythrough (length in seconds and
   frame rate), or a loop.
3. Light: the hour (sun elevation), clear or hazy, day or night.
4. Budget in AED and the deadline; the client's own building, if any,
   and the drawings that define it.
- **Stop** if a real person's likeness, a real client building without
  drawings, or a real district with a private owner is in frame: send
  to the lead (SKILL.md escalation).

## Step 2. Block the layout

- Make a flat top-down map: streets as curves, blocks, districts,
  water line, the camera's path drawn on it
  (city-streets-blocks-terrain.md).
- Render one 1080p top-down frame in EEVEE or Workbench. This is the
  layout check; it costs seconds.
- Set scene units in metres and the clip end past the farthest tower
  (city-flythrough-camera.md).

## Step 3. Buildings

- Build five to twelve tower variants and three mid-rise variants as
  node groups with a seed input (city-buildings-procedural.md).
- The small example proves the method on the machine; it takes an
  output folder, seed 7, five towers, night, 24 samples:

```reference
python -I skills/blender/scripts/build-tower-block.py \
    --out out --use test --seed 7 --towers 5 --night --samples 24
```

  It writes `block-7.png` and `report.json` (instance count, engine,
  seconds). With `--dry-run` it builds and reports without rendering
  [S40]. Inside Blender: `blender -b -P build-tower-block.py -- --out
  out --use test` [S2]. The towers are shapes: a camera plan or a test
  only; a client film takes a supplied, scanned or generated model.
- Place the variants on the blocks by district rules, and tag which
  buildings are defaults.
- **Stop** if realized faces exceed the memory plan
  (city-scatter-and-instancing.md): switch to instances before going
  on.

## Step 4. Ground, water, scatter

- Terrain, roads, kerbs, water (city-streets-blocks-terrain.md).
- Trees, lamp posts, parked cars and rooftop plant as instances with
  Poisson Disk placement and weighted variants
  (city-scatter-and-instancing.md).
- Traffic on lane curves, and any crowd, only where the lens reads
  them (city-traffic-and-crowds.md).
- Count instances and faces per variant; record them.

## Step 5. Light and sky

- Sky Texture, Multiple Scattering; sun elevation, Air, Aerosols,
  Ozone and Altitude from the brief; exposure lowered
  (city-sky-light-atmosphere.md).
- Haze by the mist pass for a film, by a world volume only for a hero
  still.
- Night: emissive windows by hash, street lamps, car lights as
  emissive meshes, the light tree on.

## Step 6. Materials

- Shared materials and trim sheets, per-instance tints, glass method
  by distance band, wet roads only where the brief asks
  (city-materials-at-scale.md).
- Generate `.tx` texture cache files before the render if textures
  are many [S403].

## Step 7. Camera and shot

- The shot table in metres and seconds; a path with Follow Path; the
  aim on its own curve; focal length, shift, clip, f-stop, shutter
  (city-flythrough-camera.md).
- Block the move with a quarter-resolution playblast at the final frame
  rate. The agent cannot judge smoothness; the reviewer does.

## Step 8. Test frames and the estimate

- Render the first, the worst and the last frame at the film
  settings (city-render-cost.md). Read the memory peak and the time.
- Estimate the film from the slowest frame with the formula in
  city-render-cost.md; add 20 per cent.
- **Stop** and send the estimate and the three frames to the lead
  when the estimate passes the approved budget, or when the memory
  peak is above 85 per cent of the card. No rented machine is
  started before the budget is approved (release level in SKILL.md).

## Step 9. The run

- Command shape; Cycles options follow a double dash, and the device
  is named so the report can prove it [S2]:

```
blender -b city.blend -E CYCLES -s 1 -e 450 -a \
    -- --cycles-device OPTIX
```

- Output to a numbered image sequence or multilayer EXR so a failed
  frame is rerun alone (render-output-settings.md).
- After the first 5 frames: check `deviceUsed` is the GPU, check
  seconds per frame against the estimate, and stop the run if the
  figure is more than 1.5 times the estimate.
- Stop the machine when the job ends.

## Step 10. Finish

- Hand the frames to the compositor for haze, glow, grain, colour
  (three-d-compositor-handoffs.md, lens-and-finish-effects.md).
- Judge against references by the Gemini watching note; report measures
  and say what was not seen (judging-a-finish.md).
- Add the OpenStreetMap credit (if used) to the delivery notes;
  material names stay in the job note (repos-and-add-ons.md).

## Say why this approach

At each step, the job note names the approach chosen, why it fits this
brief, and why the near alternatives do not; each city file ends its
rules with a "Which approach fits" list (LEDGER 4gx). The example script
`build-tower-block.py` is one approach (node-group towers on a grid,
shader windows, instances); it fits a distant skyline and does not fit
a landmark, a real district or a street-level shot.

## What was run

Run on bpy 5.3.1 headless (Python 3.13, four CPU cores, no GPU):
`build-tower-block.py` (day and night, two seeds, rendered at 640 by
360), the instance against realize memory test, the light-tree noise
test, the distance LOD test, the curve traffic test, the library link
test and the Ocean modifier property read. Not run: any render on a
rented GPU, any add-on, any frame at city scale. Renders are not
committed.

To re-run every method at small size (prints one "ok:" line each):
`blender -b --factory-startup -P skills/blender/scripts/prove-city-methods.py`
and the block with `blender -b --factory-startup -P
skills/blender/scripts/build-tower-block.py -- --out out --use test
--samples 8`.

## Failure modes

- A city that looks like a model: shallow depth of field or no haze;
  see city-flythrough-camera.md and city-sky-light-atmosphere.md.
- A city that looks like a game level: a perfect grid, same tints, no
  weathering; see city-streets-blocks-terrain.md and
  city-materials-at-scale.md.
- The run dies out of memory at a late frame: the worst frame was not
  tested; Step 8.
- The bill is several times the estimate: only an easy frame was
  timed; Step 8.

## Quality gate

The job note holds: the four lines of Step 1, the layout frame, seed
and versions, instance and face counts, sky and light values, the shot
table, the three test frames with times and memory, the estimate, the
approved budget, the device used, the actual cost and the stop time.

## Re-run today (2026-12-14)

The city scripts were run again on `bpy` 5.3.1 (Python 3.13, 4 CPU
cores, no GPU) [S13921]:

- `scripts/prove-city-methods.py`: six `ok` lines: 128,000 faces
  realised from 400 instances; two distance-LOD variants picked;
  a traffic car moved 100 m in 25 frames; a library node group linked;
  the seed input set; Ocean modifier defaults read.
- `scripts/build-tower-block.py --samples 8`: five towers, 25 instances,
  one Cycles frame in 1.17 s at 640 x 360.
- `scripts/vehicle-path-rig.py`: a 169.2 m road at 90 km/h saved.
  The deprecation warning `World.use_nodes` is expected to go in
  Blender 6.0: write new scripts without it.
- `scripts/b2-proofs.py` was not repeated whole: on the distro
  Blender 4.0.2 the car proof fails (`Action` has no `layers`, a 5.x
  API) and the fluid proofs fail on the pip module, which cannot
  bake Mantaflow (three-d-simulations.md). Run it on the 5.x
  binary on the render machine.

Rule: before a city job, run the first two on the render machine's
build; a failing line there is cheaper than a failed render.
