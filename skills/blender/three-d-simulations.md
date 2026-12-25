# Simulations: cloth, fluid, particles, and what they cost

Verified: 2026-12-10 (bpy 5.3.1, run headless on 4 CPU cores with no
graphics card).

Read for: a fabric draping over a product, a liquid pour, or
particles (dust, confetti, sparks), and the cost of baking them on a
rented machine. Procedural motion without physics is in
three-d-geometry-nodes.md; rendering cost in
render-engines-and-cost.md.

Fits: a fabric draping over a product, a liquid pour, or particles such as
dust, confetti and sparks, and the cost of baking them.

Not for: procedural motion without physics, which is three-d-geometry-
nodes.md.

## The key fact for cost: these run on the processor

Cloth and particles ran with no graphics card present [S40]. A rented
card therefore does not speed a bake; the machine's processor
cores and clock do. Check the vCPU count in the pod listing before
choosing a card for a physics job [unverified]. Prices (Secure Cloud,
read 2026-12-10): RTX 4090 USD 0.89 an hour, L40S 1.09, A100 2.09
[S23]; the formula is in render-engines-and-cost.md.

Cost of a bake = frames x seconds per frame / 3,600 x price per
hour, then add 20% [judgment]. Bake on the cheapest machine that
holds the cache in memory, stop it, then render on the card.

## Cloth

Results when run (a sheet falling 1 m onto a 0.5 m sphere, 40 frames,
default time scale) [S40]:

- 441 vertices, no self-collision: 0.36 s.
- 1,681 vertices, self-collision on: 1.52 s.
- 6,561 vertices, self-collision on, quality 5: 18.91 s: 3.9 times
  the vertices cost 12 times the time.
- 6,561 vertices, quality 12: 53.22 s: 2.8 times the time of quality
  5.
- The centre of the sheet settled at world z 0.533 to 0.534 on the
  20 and 40 grids (0.588 on the 80 grid): it rests on the sphere top
  (0.5 m) plus the cloth thickness. Measure in **world** coordinates;
  a local reading of -0.47 looked like the cloth falling through, and
  was only the object's 1 m offset [S40].
- Defaults on 5.3.1: quality 5, mass 0.3, tension stiffness 15 [S40].
  The settings include `air_damping`, `pin_stiffness`, `shrink_min`,
  `shrink_max`, `bending_stiffness`, `compression_stiffness`,
  `bending_model`, `use_pressure` [S40]. The manual's Cloth section
  has pages for physical properties, cache, shape, collisions and
  property weights [S47].

Rules:
- A cloth needs a **Collision** modifier on every object it touches
  and a cache range; stepping the scene frame by frame from the first
  frame fills the cache [S40].
- Give the cloth about four times more vertices than the folds you
  need to see; less shows polygons, more is slow. [judgment]
- Self-collision is where cost explodes (above); turn it on only when
  the fabric folds over itself.
- Estimate before the whole bake: time 20 frames at the final
  vertex count and multiply. Because cost grows faster than the
  vertex count, never extrapolate from a coarse test. [judgment]
- Pin a corner or an edge with a vertex group for a flag or a curtain.

## Particles

Results when run (a 1 m grid emitting for 20 frames, lifetime 50) [S40]:
- 500 particles: alive at frame 60, 263; run time under 0.01 s.
- 100,000 particles: alive at frame 60, 52,631; 0.79 s for 60 frames,
  one object instance per live particle.
- Types: EMITTER and HAIR. Render types: NONE, HALO, LINE, PATH,
  OBJECT, COLLECTION [S40]. Hair is a particle system set to HAIR
  with a count and a length [S40]. The manual covers emitter and hair
  systems, hair dynamics and the hair nodes [S49].

Rules:
- Use an Object or Collection render type with a small low-poly
  instance for confetti, sparks and dust; 100,000 icospheres of 20
  faces is two million faces.
- Alive count is the check: births in frames 1 to 20 with life 50
  leave only the later births alive at frame 60. Read
  `alive_state` on the evaluated particles [S40].
- Seed the random pattern and note it, so a second render matches.
  [judgment]
- For motion that must be art-directed (a logo built from sparks),
  use geometry nodes or keyframes instead.

## Fluid (Mantaflow): do not trust a bake from the module

What happened on 5.3.1 in the `bpy` module [S40]:
- `bpy.ops.fluid.bake_data()` returned `FINISHED` and the log said
  "Bake Data complete (0.06s)", but no cache file was written.
- The embedded Mantaflow scripts raised `AttributeError: 'LevelsetGrid'
  object has no attribute 'setConst'`, `'BasicParticleSystem' object
  has no attribute 'create'` and `NameError: name 'bake_mesh_1' is
  not defined`.
- The process then aborted with exit code 134: `Manta::Error: can't
  clean grid cache, some grids are still in use`.
- Stepping the frames with no bake also wrote nothing.

So a fluid bake is a **success that is a failure**: check the
cache folder for files after every bake, and treat zero files as a
failed job. The pip `bpy` module cannot bake Mantaflow; run the
fluid bake in the full Blender application on the rented machine and
read the file count [S40]. The official 5.3.1 Linux build does bake:
timed 2026-12-14 [S621].

```python
import bpy, bmesh, os, sys
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.frame_start, sc.frame_end = 1, 12

def cube(name, size, loc):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=size)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    ob.location = loc
    sc.collection.objects.link(ob)
    return ob

dom, liq = cube('domain', 2, (0, 0, 1)), cube('liquid', .6, (0, 0, 1.3))
dom.modifiers.new('Fluid', 'FLUID').fluid_type = 'DOMAIN'
liq.modifiers.new('Fluid', 'FLUID').fluid_type = 'FLOW'
liq.modifiers['Fluid'].flow_settings.flow_type = 'LIQUID'
d = dom.modifiers['Fluid'].domain_settings
d.domain_type, d.resolution_max, d.cache_frame_end = 'LIQUID', 32, 12
d.cache_directory = os.path.join(sys.argv[-1], 'fluid_cache')
bpy.context.view_layer.objects.active = dom
print('bake returned', bpy.ops.fluid.bake_data())   # FINISHED, at once
files = sum(len(f) for _, _, f in os.walk(d.cache_directory))
print('cache files written:', files)
```

What the manual says [S48]:
- Cache types are Replay (bakes as it plays in the viewport and works
  only with Play Every Frame sync), Modular (separate bake tools per
  step) and All (one Bake All with every setting considered).
- Directory, start frame and end frame set what is stored; Resumable
  saves extra data so a bake can restart, at the price of more disk,
  so avoid it at high resolution.
- Bake All is not pausable or resumable; Esc aborts.

Cost method for fluids (measured cases are in
library/vehicles-action/sim-caches-and-cost.md) [judgment]: bake 10 frames at
a quarter of the final resolution, record seconds and cache megabytes,
then scale both by 64 (resolution cubed) and by the frame count over
10. If the estimate passes the approved budget, shrink the domain to
the action, lower resolution, or replace the fluid with a looped
video plate.

## Choosing physics for a marketing film

- A fabric reveal over a product: cloth, 20 to 40 frames, coarse
  sheet, a hero camera angle that hides the edges. Cheap.
- A pour into a glass: usually faster and more controllable as a
  mesh animated by hand or a plate; fluid only when the motion must
  be physical and the budget allows [judgment].
- Confetti or dust: particles with instances, or scatter with
  geometry nodes when the layout is directed.
- Baked caches live on the rented machine: copy only the final
  renders back, and delete caches and stop the machine.

## Script: cloth and particle cost

Run it on the target machine at a smaller size first and use its
numbers, not the ones above.

```python
import bpy, bmesh, time

def fresh(frames):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.frame_start, sc.frame_end = 1, frames
    return sc

def add(sc, name, build):
    bm = bmesh.new()
    build(bm)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    sc.collection.objects.link(ob)
    return ob

def cloth_run(n, quality, self_collision, frames=40):
    sc = fresh(frames)
    ball = add(sc, 'ball', lambda b: bmesh.ops.create_uvsphere(
        b, u_segments=32, v_segments=16, radius=.5))
    ball.modifiers.new('Collision', 'COLLISION')
    sheet = add(sc, 'sheet', lambda b: bmesh.ops.create_grid(
        b, x_segments=n, y_segments=n, size=1))
    sheet.location.z = 1.0
    cm = sheet.modifiers.new('Cloth', 'CLOTH')
    cm.settings.quality = quality
    cm.collision_settings.use_self_collision = self_collision
    t = time.time()
    for f in range(1, frames + 1):      # stepping frames bakes the cache
        sc.frame_set(f)
    secs = time.time() - t
    ev = sheet.evaluated_get(bpy.context.evaluated_depsgraph_get())
    me = ev.to_mesh()
    centre = min(me.vertices, key=lambda v: v.co.x ** 2 + v.co.y ** 2)
    z = (sheet.matrix_world @ centre.co).z   # world, not local
    ev.to_mesh_clear()
    return len(sheet.data.vertices), round(secs, 2), round(z, 3)

for n, q, s in ((20, 5, False), (40, 5, True), (80, 5, True),
                (80, 12, True)):
    print('cloth grid', n, 'quality', q, 'self-collision', s,
          '-> verts, s for 40 frames, centre z (m):', cloth_run(n, q, s))

def particles_run(count):
    sc = fresh(60)
    em = add(sc, 'emitter', lambda b: bmesh.ops.create_grid(
        b, x_segments=4, y_segments=4, size=1))
    em.modifiers.new('P', 'PARTICLE_SYSTEM')
    st = em.particle_systems[0].settings
    st.count, st.frame_start, st.frame_end, st.lifetime = count, 1, 20, 50
    st.normal_factor = 2.0
    t = time.time()
    for f in range(1, 61):
        sc.frame_set(f)
    ps = em.evaluated_get(bpy.context.evaluated_depsgraph_get())
    alive = sum(1 for p in ps.particle_systems[0].particles
                if p.alive_state == 'ALIVE')
    return count, alive, round(time.time() - t, 2)

for c in (500, 100000):
    print('particles (count, alive at frame 60, s for 60 frames):',
          particles_run(c))
```

## Failure modes

- **Cloth passes through the product**: no Collision modifier, or the
  collision distance is bigger than the gap; measure in world
  coordinates before judging.
- **Cloth explodes or jitters**: quality too low or a stiffness
  mismatch; raise quality steps, lower the frame step.
- **Bake finished but empty**: the fluid case above; count files.
- **Different result on a second machine**: a different cache or a
  different version; bake once, ship the cache, render from it.
- **Particles never appear**: render type NONE, or no emission frames
  inside the range.

## Checks the agent can run

- Count cache files after a bake and fail the job on zero.
- Cloth rest height in world coordinates against the expected value.
- Alive particle count at the first and last frame against the plan.
- Time 20 frames, extrapolate, compare to the approved budget.
- How the motion feels is `viewer-or-check`.
