# Liquids, smoke, soft bodies and particles for product shots

Verified: 2026-12-14 (read in full; the fluid domain, cache and soft
body manual pages, the baking page (S812) and the goal page (S808)
re-read; defaults read headless and a liquid bake
run in the official Blender 5.3.1 Linux build, checksum checked,
the same day; figures marked [judgment] are to be timed on the job).

Run, official 5.3.1 binary, 4 CPU cores: a liquid inflow into a 0.25 m
domain with a glass effector, 64 divisions, 24 frames, mesh at Upres 2
with speed vectors, cache type All, finished in 29.5 s and wrote
115 MB: 24 data `.vdb`, 24 mesh `.bobj.gz` and 24 config files [S621].
The same scene at 128 divisions took 256.3 s (10.7 s a frame) and wrote
573.6 MB (23.9 MB a frame): 8.7 times the time and 5.0 times the disk for
doubled divisions, on this scene with the mesh at Upres 2 and no noise
[S621].
The PyPI `bpy` module cannot run this bake (Mantaflow raises
`LevelsetGrid has no attribute setConst`), as the vehicles pack
records in `library/vehicles-action/fire-smoke-explosions.md`: bake
with the full binary.

Read for: a pour, a splash, steam, a squashing pack or confetti,
caches and their cost. Cloth and the first particle timings are in
`three-d-simulations.md`; do not repeat them. Product setups in
`b4-product-films.md`; rented machine in
`render-engines-and-cost.md`.

Each method: rule, starting point, depart, trap.

## Choosing (brief to method)

No method here is a default. Read the brief, pick, then write why it
fits and why the near alternatives do not (4gx).

- **Luxury launch**: fits: Calm APIC pour, slow time scale. Does not fit: FLIP
  splash: chaotic, cheapens it.
- **Playful social post**: fits: FLIP splash or fizz with foam. Does not fit:
  Soft pour: too quiet.
- **Explainer**: fits: Simple pour or particles that show a flow. Does not
  fit: Heavy fluid bake: cost without gain.
- **Food or drink**: fits: Pour, steam, drip; viscosity matched to the food.
  Does not fit: Soft body: wrong material.
- **Tech**: fits: Particles, sparks or fluid-like shader. Does not fit:
  Realistic liquid: no story.

## 1. Liquid: choose the solver

- **Rule**: the built-in Mantaflow liquid is the usual start; the brief
  decides. It gives a
  FLIP or APIC particle simulation and a mesh from the particles
  [S800][S802]. Third-party solvers earn a place only after a test
  bake shows a visible gain (`repos-b4.md`).
- **FLIP** gives a splashy result with many particles in the air;
  **APIC** is more energetic yet stabler and keeps vortices better
  [S800]. Starting point: APIC for a pour into a vessel; FLIP for a big
  splash.
- **FLIP ratio** (FLIP only): 1.0 is chaotic and right for large
  volumes; lower gives subtler splashes for small scale [S800].
  Starting point for a cup-sized pour: about 0.97 [judgment]; the manual
  states the direction, not a number.

## 2. Domain and resolution: what the voxel size means

- The domain is a box; the fluid cannot leave it. Make it just large
  enough: large domains need more resolution and longer bakes [S800].
- Resolution Divisions is counted along the longest side: a 1 m cube
  at 64 divisions needs 128 for a 2 m cube to match [S800].
- Voxel size = longest domain side / divisions. A 0.30 m domain at
  128 divisions is 2.3 mm a voxel. [derived from S800]
- Doubling the divisions multiplies cells by 8; with the smaller time
  steps it also needs, cost was expected to grow by about 16 [judgment].
  Measured 2026-12-14, 64 to 128 divisions: 29.5 s to 256.3 s, 8.7 times
  (one small scene on 4 cores: time your own) [S621].
- **Starting point**: 96 for look tests, 128 to 192 for a hero cup pour,
  with upres factor 2 on the mesh [S802]. Defaults on 5.3.1, read
  2026-12-14: Resolution Divisions 32 (the default cube domain; the
  cache frame range is 1 to 250 whatever the scene range, so set
  `cache_frame_end` or the bake runs 250 frames: run here, it kept
  going past frame 115 until stopped), Time Scale 1.0, CFL 2.0, time
  steps 1 to 4, adaptive steps on, FLIP ratio 0.97, Upres Factor 2,
  smoothing 1 and 1, concavity upper 3.5 and lower 0.4, cache type
  Replay, volume format OpenVDB, mesh format Binary Object [S40].
  So "about 0.97" below is the default, not a tuning. Depart upwards only if the
  frame shows stepping on the surface at 100%.
- **Trap**: a domain filled with empty room wastes cells; fit it to
  the vessel plus the splash, not the whole set.

## 3. Time: slow motion without wrecking it

- Time Scale below 1 is slow motion in the solver [S800]. For a slow
  pour, set 0.2 to 0.5 and keep the scene at the film's rate (30; 24
  only for a cinematic film).
- **CFL number** is the largest move per step in cells; a higher
  value gives fewer steps and less exact fast flow; a lower value is
  slower and better at fast collisions. When lowering CFL raise the
  maximum timesteps; when raising it, adjust the minimum [S800].
- Adaptive time steps let the solver choose within min and max [S800].
- **Rule**: slow down in the solver, not in FFmpeg. Retiming a
  rendered 24 fps clip to quarter speed shows every frame four times
  and judders; a solver bake at time scale 0.25 has new motion in each
  frame [judgment].
- **Trap**: Replay cache only works with Play Every Frame sync [S801];
  headless bakes use the All type and the bake operator.

## 4. Flow objects: pour, tap, drop

- Flow types: smoke, fire, fire and smoke, liquid. Behaviour: inflow
  (a tap), outflow (a drain, to keep the domain from filling), or
  geometry (the mesh becomes fluid) [S805].
- Fluid-from-geometry needs normals pointing out [S805].
- A fast-moving source leaves gaps; raise Sampling Substeps [S805].
- **Starting pour**: a liquid inflow from a pipe or spout mesh with
  keyed velocity; a geometry flow for a drop or a block of fluid.
- Obstacles: the glass is an Effector, with Fractional Obstacles on
  so a sloped wall does not step [S800]. Obstacle distance and
  threshold fix stickiness [S800].
- **Trap**: the mesh of a glass with modifiers is baked at its render
  settings; a high subdivision on a moving obstacle can explode the
  time [S801]. Use a low-level copy for the effector.

## 5. Liquid look: mesh, spray, foam, bubbles

- Mesh generator Final gives the best quality; Preview is faster but
  less smooth [S802]. In Python the enum reads `IMPROVED` (shown as Final, the
  default) and `UNION` (shown as Preview) [S621].
- Smoothing positive iterations round the surface and can erase small
  drops; negative iterations sharpen and give ragged outlines [S802].
  Concavity upper and lower bounds shape crests: a lower bound above
  the upper gives non-manifold meshes, avoid [S802].
- **Speed vectors** on, for motion blur; Cycles needs deformation
  motion blur on [S802].
- Spray, foam and bubbles are separate particle systems, not part of
  the mesh; each needs geometry assigned to be seen [S803]. Starting point:
  foam and bubbles for a fizzy drink; spray for a big splash;
  nothing for a clean pour.
- Particle potentials (wave crest, trapped air, kinetic energy) set
  where particles appear; higher maximum means fewer [S803].
- **Viscosity** is kinematic (m^2/s): water 1.0e-6, honey 2.0e-3,
  chocolate syrup 3.0e-3 [S804]. For date syrup start between honey
  and chocolate syrup and judge by the pour [judgment]. Use the
  diffusion presets as a start [S804].
- **Material**: water-like: transmission 1, IOR 1.33, a faint volume
  absorption colour for coffee or tea [judgment]. The liquid mesh
  touches the glass: leave a hair's gap or the surfaces fight; the
  fix is geometry, not more samples [judgment].

## 6. Smoke, steam and fire

- Gas domain settings: Buoyancy Density, Buoyancy Heat, Vorticity,
  Dissolve; Fire has Reaction Speed, Flame Smoke, Temperature
  range [S800].
- Higher vorticity gives many small swirls; lower gives smooth
  shapes [S800]. **Starting point for steam over a cup**: low vorticity
  (about 0.05), dissolve on with a time of about 40 frames, small
  domain, 64 to 96 divisions [judgment].
- Fire and explosions belong to the vehicles-and-action unit.
- **Render**: volumes cost in volume bounces and step size
  [S809]; steam wants a soft backlight so it shows. EEVEE shows
  steam cheaply when the volume is thin [judgment].
- **Trap**: border collisions let smoke leave the domain through a
  side; a plume cut off flat at the top is the domain, not the physics.

## 7. Soft bodies

- Soft body fits a jelly, a gummy, a squeezed pack or a balloon: it
  keeps a mesh's volume feel with springs [S806]. For fabric use cloth
  (`three-d-simulations.md`).
- Edge **Pull** is the spring stiffness: 0.5 is latex, 0.9 a
  sweater, 0.999 starched cloth or leather; near 0.999 it turns
  unstable, so lower it [S806]. **Push** resists squashing: low for
  fabric, high for inflated objects [S806]. Damp up to 50 calms it
  [S806]. Plasticity leaves a dent after impact [S806].
- **Goal** makes the body follow keyed animation: stiffness and
  damping set how loosely [S808]; a vertex group sets where the body
  is pinned.
- **Solver**: Error Limit is the quality knob; start at half the
  average edge length and lower it if jitter shows [S807]. Raise
  Step Size Min if the body misses a fast collider [S807].
- **Starting point**: pull 0.6 to 0.8, damp 10, goal 0.5 on a keyed pose
  for a bounce [judgment]. Defaults on 5.3.1: goal on at 0.7, pull
  0.5, push 0.5, damp 0.5, bending 0, error limit 0.1, steps 10 to
  300, self collision off, edge springs on [S40]. The default pull
  0.5 is the manual's latex; a jelly wants more [S806].
- **Trap**: a soft body hitting a collider at speed with default
  steps goes through it; raise the minimum steps first.

## 8. Particles and geometry-nodes simulation

- Confetti, dust and sparks: classic particle systems timed in
  `three-d-simulations.md`; for many thousands use a geometry-nodes
  scatter with instances (`three-d-geometry-nodes.md`).
- A simulation zone in geometry nodes carries state frame to frame;
  its cache and Bake nodes need the file saved before baking [S812].
  Baked data may not read in another Blender version [S812]: bake and
  render on the same pinned 5.3.x.
- **Rule**: bake every simulation to disk before the render job; the
  render machine reads, it does not solve [judgment].

## 9. Caches and cost

- Fluid cache types: Replay (live), Modular (bake each step: data,
  mesh, particles) and All (one bake) [S801]. Starting point for scripts:
  All; Modular when the mesh must be redone without re-solving.
- OpenVDB stores every grid in one `.vdb` a frame; Uni stores one
  file per object [S801]. Precision Half is 16-bit, Full 32, Mini 8
  where possible [S801]. Half halves the volume cache of Full by
  arithmetic; use it for steam, Full only if it bands.
- Resumable bakes write more data; avoid at high resolution [S801].
- Mantaflow runs on the processor, not the card
  (`three-d-simulations.md` for the same fact for cloth). Choose the
  machine by vCPU count, bake, stop it, then render on the card
  (`render-engines-and-cost.md`).
- Measured, official 5.3.1 binary, 4 cores, 0.25 m domain, 128
  divisions, mesh Upres 2, no noise: 10.7 s a frame, so 150 frames is
  about 1,600 s, 27 minutes, and 3.6 GB of cache (23.9 MB a frame). At
  USD 1.09 an hour that is USD 0.49; the earlier estimate of 20 to 40
  minutes on 8 cores held up. A bigger or faster pour costs more: time
  your own 24 frames [S621].
- Cost of render: the mesh and glass dominate; see
  `b4-product-films.md` section 4 for caustics and clamping.

## 10. FFmpeg finish

- Encode from the PNG sequence at the sim's frame rate:
  `ffmpeg -framerate 30 -i f_%04d.png
  -c:v libx264 -crf 16
  -pix_fmt yuv420p out.mp4` (24 for a cinematic film)
  (`tool-ffmpeg-assembly.md`).
- A speed ramp (slow then fast) is two clips with different
  `setpts` factors joined with a short dissolve; do it only on a
  clip baked at enough frame rate, or use frame blending
  (`minterpolate`) as a fallback, judged on screen [judgment].
- Gate: no liquid through glass, no leaked volume, no flat-topped
  steam, no cache gap (a missing `.vdb` frame is a black frame).

## 11. Choosing: what fits, what does not (4gx)

Starting points above are not choices. Say why the choice fits the brief
and why the near alternatives do not.
- **Mantaflow liquid (APIC)**: fits a pour or a vessel fill. Not for a
  huge splash (use FLIP) or a thin film or ripples on a flat surface
  (use displacement or a simple shader).
- **FLIP**: fits splashes with air spray. Not for a gentle pour, where
  it is noisier.
- **Gas smoke**: fits steam, haze and fire. Not for a thin wisp seen
  for one second; a volume shader with animated noise costs less.
- **Soft body**: fits jelly, gummy, a squeezed pack. Not for fabric
  (cloth) or hard impacts (rigid body).
- **Particles or geometry-nodes scatter**: fits dust, confetti, sparks.
  Not for liquid that must touch glass.
- **Third-party solver**: fits only when a test bake beats the
  built-in on this shot; otherwise not.
