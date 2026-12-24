# Simulation caches, headless baking and cost

Verified: 2026-12-14 (read in full; bpy 5.3.1 properties read; bakes timed
in the official Blender 5.3.1 Linux build, 4 CPU cores, no graphics card,
and re-run 2026-12-14; the Runpod price USD 1.09 for the L40S re-read the
same day [S23]; arithmetic re-done).

Read for: baking fire, smoke and rigid bodies from a script, sizing
the disk, and pricing a physics shot before promising it. The formula
and card prices are in
[render-engines-and-cost.md](../../render-engines-and-cost.md); cloth
and particles in [three-d-simulations.md](../../three-d-simulations.md).

Fits: baking fire, smoke and rigid bodies from a script, sizing the disk and
pricing a physics shot before promising it.

Not for: procedural motion without physics, which is three-d-geometry-
nodes.md.

## Choosing

Kind of brief: what fits, what does not, and why. Say in the job note
why the chosen approach fits this brief and why its near alternatives
do not (LEDGER 4gx).

- Gas or liquid job: the full Blender binary fits; the bpy module does
  not (bake fails).
- Hero shot needing noise later: Modular cache fits; All does not allow
  a noise-only rebake.
- Quick job: All fits; Modular adds steps.
- Bake and render on one pod: only if cores and card both suit; a
  card-priced pod wastes money on a CPU-bound bake.
- Rigid bodies: baked frames or bake to keyframes; the world cache is
  lost if the file was not saved.

Tried: `scripts/b2-proofs.py` in the official 5.3.1 binary
passed a 6-frame fire bake at 32 divisions, a rigid body drop, a
breakable constraint, Calculate Mass (1 m concrete cube 2,320 kg), the
coat and volume material inputs, and the simulation and bake node types.

## Map

When a bake will not start, read "Baking from a script". For disk and
time, read "Measured". For pricing, read "Price a physics shot".

## Baking from a script

- Use the full Blender binary for gas and liquid; the bpy wheel
  failed every Mantaflow bake [S620][S621] (see fire-smoke-explosions.md).
- Defaults read in bpy 5.3.1: cache type Replay, format OpenVDB,
  compression Blosc, 16-bit data, resolution 32, CFL 2.0, timesteps 1
  to 4, vorticity 0, noise Upres 2, strength 1.0, time scale 1.0 [S620].
  Replay bakes only while playing; for a script set `cache_type` to
  `ALL` or `MODULAR` [S601][S620].
- Operators: `fluid.bake_all`, `bake_data`, `bake_noise`, `bake_mesh`,
  `bake_particles`, and matching `free_*` [S620]. They need the domain
  as the active object.
  ```
  ds = domain.modifiers["Fluid"].domain_settings
  ds.cache_type = "ALL"
  ds.cache_directory = "//cache/shot02_v001"
  bpy.context.view_layer.objects.active = domain
  bpy.ops.fluid.bake_all()
  ```
  This is the pattern that completed in the official binary [S621].
- Rigid body: step the frames (`scene.frame_set`) or call the world
  bake; save the file first or the cache stays in memory [S607].
  `rigidbody.bake_to_keyframes` makes the result editable [S606][S620].
- Check after a bake: `has_cache_baked_data` is true [S620]; the cache
  folder holds `data` files for every frame; a domain that shows empty
  after ticking Noise has no noise cache yet [S603].
- Trap: a bake that returns fast with no files. The frame range is
  outside Start and End of the cache, or negative frames [S601].
- Trap: changing the resolution after a bake does not rebake; free the
  cache first.

## Measured

Fire plus smoke, one 0.5 m source, 24 frames, 4 CPU cores [S621]:
- Divisions 64: 15.3 s, 91 MB (OpenVDB).
- Divisions 128: 161 s, 423 MB. Ten and a half times the time for
  4.6 times the disk (the empty space is trimmed).
- Divisions 64 with noise (Upres 2): 55.7 s, 253 MB.
Rigid bodies: 200 boxes falling on a plane, 120 frames, 10 substeps and
10 iterations: 1.6 s on the same processor [S620].
Re-run 2026-12-14 in the same official binary, 4 cores, 24 frames, two
other fire scenes [S621]: Quick Smoke fire (sphere 0.25 m, domain 2.5 x 2.5
x 4.5 m): 64 divisions 1.2 s and 2.8 MB, with noise 4.5 s and 5.6 MB, 128
divisions 8.9 s and 6.2 MB; a hand-built scene (a 0.25 m flow in a 4 m
cube): 64 divisions 5.1 s and 3.2 MB, with noise 16.1 s and 7.5 MB, 128
divisions 57.1 s and 7.4 MB. The absolute figures are 4 to 12 times lower
than the 15.3 s and 91 MB above, because each scene burns less fuel, so no
number here transfers to another scene; the ratios do: a doubling of
divisions cost 7.4 and 11.2 times the time, and noise cost 3.2 to 3.7
times. Rule of thumb from these: one doubling of divisions is about 10 times
the bake time and about 4 to 5 times the disk; noise is 3 to 4 times
the time at the same base. [judgment] The figures are one scene each:
time your own three frames.

## Price a physics shot

1. Bake a 10-frame test at final settings on the target machine.
2. Seconds per frame x frames x hours at the pod price (L40S USD 1.09 an
   hour on 2026-12-10, from the cost page); add 20% for boot and
   retries.
3. Add the render: volumes add time per frame (see the cost page).
- Worked example (a 5 s, 30 fps explosion, 150 frames, divisions 128
  without noise): 161 s for 24 frames is 6.7 s a frame; 150 frames is
  1,005 s, 0.28 h, USD 0.30 on an L40S machine, plus 20 per cent is
  USD 0.36, about AED 1.3, rounded up to AED 2. That counts the bake
  only if the pod has four cores; the processor count of the pod
  sets the time, not the card [S621]. [judgment]
- Same scene at 256 divisions: about ten times the bake, 1,610 s for
  24 frames, 67 s a frame; 150 frames is 10,050 s, 2.8 h, USD 3.04, plus
  20% USD 3.65, about AED 14. Noise on top adds 3 to 4 times the time.
  [judgment]
- Disk: 17.6 MB a frame at 128 [S621]; 150 frames is about 2.6 GB.
  Keep the cache on a network volume if the pod will be stopped.

## Cache hygiene

- One folder per shot and version: `cache/<shot>_v003/`. Free the
  old cache before a re-bake.
- Use relative paths (`//cache/...`) and copy the folder with the file.
- Keep the .blend, the cache and the script in one job folder; the render
  pod reads the cache, it does not bake it.
- Delete caches after delivery and keep the script, the seed and the
  settings; a cache can be rebuilt, a lost setting cannot.

## Quality gate

Pass when: bake run in the full binary; `has_cache_baked_data` true;
frames counted; disk size noted; time per frame x frames priced with 20%
spare; cache path relative; stopped machine noted.
