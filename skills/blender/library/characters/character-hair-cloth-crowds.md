# Characters: hair, fur, cloth and crowds

Read: 2026-12-13 from the Blender 5.3 manual; read again in full 2026-12-14.
Re-run on bpy 5.3.1 that day: the hair asset file and its 31 node groups, the
recipe below (inputs Hair Length 1.0, Control Points 12, Density 10, Viewport
Amount 1.0, Seed 0; default 132 curves; Density 1000 gave 12,484 curves on a
12.6 m2 sphere, against 12,483 first time, the scatter being random), the
Principled Hair `parametrization` and `model` enums, and the cloth defaults
(quality 5, collision quality 2, ANGULAR, self collision off, mass 0.3,
tension 15, distance 0.015, disk cache off). The cloth pages (S714 to S717) and
hair pages (S719 to S721) were re-read
the same day and match: smooth after cloth, self collision recommended,
one cache per subdivision level, Surface UV Map and equal transforms, hair
physics experimental, Principled Hair Cycles only. The cloth bake timing and
the crowd test were not repeated. S756 to S759 are Blender Studio blog pages,
so their habits are study only. Steps marked [S755] were run with the bpy
5.3.1 module on 2026-12-13; steps marked [unverified] were not run. Numbers
marked [judgment] are examples to measure on the render machine.

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead.

Read for: grooming hair and fur, dressing a character in simulated
cloth (including long garments), and filling a scene with many
people. Generic cloth and particle cost and the bake-before-sending
rule are in [three-d-simulations.md](../../three-d-simulations.md); render
cost in [render-engines-and-cost.md](../../render-engines-and-cost.md).

## Choosing

- A stylised or wide shot with hair: fits hair cards or clumps; does not fit
  strands, because nobody sees them.
- A hero closeup with hair: fits strand curves with Principled Hair; does not
  fit cards, because they show at 100 per cent.
- A long hem (never Emirati dress on a generated person): fits cloth
  simulation on the lower half;
  does not fit a rig alone, because it will not swing.
- A tight uniform: fits body weights; does not fit cloth, because it adds cost
  and no motion.
- A crowd of sixty: fits distance tiers; does not fit one method for all,
  because cost or look breaks.

In the job note say why the chosen method fits this brief and why
the near alternatives do not (LEDGER 4gx). Where none fits, say so.

## Methods at a glance

- **Hair curves.** Decision rule: pick them when hair shows closer than a
  medium shot. Starting point: Generate Hair Curves, then clump and smooth
  [S719]. Depart when: a wide shot, where cards are enough. Trap: a surface
  without a UV map or with different transforms [S719].
- **Hair dynamics.** Decision rule: pick it only for long hair that must
  swing. Starting point: Animation mode, rigged sway [S720]. Depart when: a
  shot needs real physics. Trap: Physics mode is experimental [S720].
- **Cloth simulation.** Decision rule: pick it for garments that must swing.
  Starting point: simulate the lower half, pin the shoulders, bake [S717].
  Depart when: tight clothing or a mascot, where a rig does it. Trap: a cache
  left behind on the artist machine [S717].
- **Crowd tiers.** Decision rule: pick by distance from the camera. Starting
  point: foreground rigged, mid linked duplicates, far baked. Depart when: the
  crowd is out of focus. Trap: instances move in step [S755].

## Hair and fur

Decision rule: pick the cheapest hair that survives the closest
shot.

- Wide shot, or stylised: mesh clumps or hair cards with an alpha
  texture; EEVEE or Cycles.
- Medium shot, mascot fur: curves from Generate Hair Curves, thin and
  short; Cycles.
- Close, photoreal: curves with Principled Hair and many strands;
  Cycles.

- Hair is curve geometry made with hair nodes: Generate, Interpolate,
  Duplicate, guides (braid, clump, curl) and deformers (frizz,
  noise, roll, smooth, trim) [S718].
- Generate Hair Curves needs a surface and a **surface UV map**; the
  surface transforms must match the modifier object's, or hair lands
  in the wrong place [S719]. For hair that follows guide curves, use
  Interpolate instead [S719].
- The hair node groups ship inside Blender 5.3.1 as the asset file
  `procedural_hair_node_assets.blend` (Generate, Interpolate, Clump,
  Braid, Curl, Frizz, Smooth, Trim and more) [S755]. Headless recipe,
  run on 5.3.1 [S755]:
  ```python
  import bpy, os
  d = bpy.utils.system_resource('DATAFILES', path='assets')
  f = os.path.join(d, 'nodes', 'procedural_hair_node_assets.blend')
  with bpy.data.libraries.load(f, link=False) as (src, dst):
      dst.node_groups = ['Generate Hair Curves', 'Clump Hair Curves']
  c = bpy.data.hair_curves.new('hair')
  c.surface = body                      # the mesh object
  c.surface_uv_map = body.data.uv_layers[0].name
  hair = bpy.data.objects.new('hair', c)
  bpy.context.collection.objects.link(hair)
  m = hair.modifiers.new('gen', 'NODES')
  m.node_group = bpy.data.node_groups['Generate Hair Curves']
  m.properties.inputs['Input_15']['value'] = 1000.0   # Density
  ```
  Inputs and defaults found: Hair Length 1.0, Control Points 12,
  Density 10 per square metre, Viewport Amount 1.0, Seed 0 [S755].
  Set them through `m.properties.inputs[identifier]['value']`;
  `m['Input_15'] = ...` raises a TypeError [S755]. Density 1000 on a
  sphere of area 12.6 m2 gave 12,483 curves; Hair Length 0.3 shortened
  them; the default gave 123 to 132 curves on the same sphere (the
  scatter is random) [S755]. `bpy.ops.object.curves_empty_hair_add()`
  makes a CURVES object whose first modifier is the Hair Dynamics
  group [S755].
- Groom recipe [judgment]: 2,000 to 5,000 guide strands, interpolate
  to 50,000 to 150,000 render strands, add Clump and Frizz at two
  scales, a little Noise, Smooth last, Trim the tips.
- Hair Dynamics has two modes: Animation (follows the surface) and
  Physics (XPBD thin rods with collision); Physics is marked
  experimental [S720]. Starting point: Animation mode plus bone-driven
  sway. Depart for a long fall of hair that must swing, and bake it.
- **Principled Hair BSDF** is Cycles only; colour by melanin and
  redness, or by direct colour; Random Color and Random Roughness
  vary each strand [S721]. Keep variation low for realistic hair
  [S721]. On 5.3.1 the node has `parametrization` ABSORPTION, MELANIN
  or COLOR and `model` CHIANG or HUANG [S755]. A hair object made from
  script (`bpy.data.hair_curves.new`, `add_curves([6] * 3000)`, then
  each `points[i].position`) with this shader rendered in Cycles on the
  CPU at 320 x 180 and 16 samples in 0.5 seconds [S755]. EEVEE does
  not take this node [S721]; for EEVEE use a Principled BSDF on curves
  with a ramp look [unverified].
- Fur on a mascot: same nodes, 5 to 20 mm strands, a Surface UV map
  with a density mask painted by vertex group [judgment].

Cost [judgment]: strands drive memory and time. A full head at
150,000 strands in Cycles adds seconds per frame and a few
hundred megabytes; the 24 GB card is enough; test the hair-heavy
closeup first.

## What the studios do

Blender Studio's rules for Sprite Fright show where not to spend
[S756][S759]:
- No hair simulation: hair was rigged so animators keep control
  [S756]. Strands were first ruled out, then used but kept thick and
  simple [S756].
- No cloth simulation: body parts hidden under clothing were deleted
  [S759].
- Minimal noisy surfaces and no glossy surfaces; even the eyes had one
  animated highlight [S756].
Starting point for a marketing mascot: copy them. Simulate only what the shot
needs to swing, and only when the rigged version cannot do it
[judgment].

## Cloth

- Cloth is a modifier in the stack; the result is cached; it is
  CPU-intensive [S714]. Put Smooth after Cloth in the stack [S714].
- Physical settings: mass, air viscosity, bending model, tension,
  compression, shear and bending stiffness, with matching damping
  [S715]. Internal springs make volumes such as a hood [S715].
- Collisions: enable collision on the body (the collider), not on the
  cloth; colliders must be meshes; set Quality, Distance and Impulse
  Clamping; turn on Self Collisions [S716]. Higher quality means
  fewer tears and slower runs [S716].
- Headless bake, run on 5.3.1 [S755]: set `point_cache.frame_start` and
  `frame_end`, then call `bpy.ops.ptcache.bake(bake=True)` inside
  `bpy.context.temp_override(point_cache=cloth_modifier.point_cache)`;
  it returned FINISHED and `is_baked` was true (a memory cache; the
  disk cache was off, so save the blend file with the cache or turn on
  `use_disk_cache` and keep the cache folder).
- Bake: set start and end, Bake; clear the cache after moving or
  editing the object; use equal subdivision for render and preview
  because each level is cached [S717].
- Dressing steps [judgment]: 1) body in a relaxed pose, 2) pin the
  shoulders and neck through a vertex group, 3) run 20 to 40 frames
  of pre-roll to let the cloth settle, 4) blend into the animation.
- Long flowing garments (never Emirati dress on a generated person)
  swing at the hem but hang from the shoulders: pin the upper half, simulate the
  lower half, and keep an inner body-fitted layer weighted to the rig
  so it never shows the body through [judgment].
- Run on 5.3.1 [S755]: a cloth modifier starts with Quality 5, collision
  quality 2, the ANGULAR bending model and self collision off. A
  60 x 60 grid (3,600 faces, self collision on) dropped on a sphere
  collider settled on top of it (the centre vertex rested about 4 cm
  above the sphere) and 60 frames stepped in 8.9 seconds on this
  machine's processor. Trap: evaluated vertex coordinates are in the
  cloth object's local space, so a check must add the object's
  location.
- Trap: the body penetrates the cloth after a fast move. Raise Quality
  steps and Collision Quality, or slow the move; clamp the impulse
  [S716].
- Trap: the baked cache stays on the artist machine. Save the cache
  folder with the blend file and test a render on the target machine.

Cost [judgment]: cloth is CPU time, usually 1 to 10 seconds per frame
for a dress at 30,000 faces and quality steps 5 to 10; bake once,
then each render frame only reads the cache. Rent a CPU-heavy
machine only if the bake is longer than the render [judgment].

## Crowds

Decision rule by distance from the camera [judgment]:

- Foreground, 1 to 10 people: individually rigged, hand polished.
- Mid, 10 to 200: linked duplicates, NLA offsets, material variants.
- Far, 200 and more: baked animated mesh cache, or looped planes.
- Distant specks: image-sequence planes, or a blur.

- Linked duplicates share mesh data; give each its own NLA strip
  offset by a random frame count so no two walk in step [S727].
  Vary clothing colour and hair by material, not geometry.
- Geometry nodes can scatter instances (Instance on Points with Pick
  Instance and a random variant; see
  [three-d-geometry-nodes.md](../../three-d-geometry-nodes.md)).
  Run on 5.3.1 [S755]: three instances made from an Object Info node
  of one animated object all sat at that object's position at the
  current frame, so they move in step. Per-person time offsets need
  separate linked duplicates with offset NLA strips, or one baked mesh
  cache per variant; plain instancing of a single rigged walker cannot
  offset time.
- Boids (particle flocking) can steer a flock or a stream of people;
  the particle physics type `BOIDS` exists on bpy 5.3.1 [S19006];
  for a marketing film, a few lines of walkers on
  paths with offsets are easier to direct.
- Open crowd add-ons found were unlicensed or unclear, so none is
  used (see [repos-b3.md](repos-b3.md)).
- UAE example: a mall atrium with 60 shoppers, 8 individually posed
  near the camera and 52 as linked duplicates with offset walk cycles
  [judgment].

Cost [judgment]: unique deforming meshes cost time and memory per
frame; linked duplicates share the mesh but still deform per frame.
Render foreground and crowd as separate layers (EXR with depth), so a
change to the crowd re-renders only the crowd.

## Cost on the rented GPU

Hair costs memory and time per frame; cloth and hair physics cost
processor time once, at the bake; a crowd costs per unique deforming
mesh. Time the heaviest frame with all three visible and price it as
in [render-engines-and-cost.md](../../render-engines-and-cost.md).
Example, not a measurement: a 480-frame shot at 45 seconds a frame
is 6 hours, about AED 29 with the 20 per cent allowance.

## FFmpeg finish

Composite layers rendered separately: `ffmpeg -i crowd.mp4 -i hero.mp4
-filter_complex "[0:v][1:v]overlay" out.mp4` for 8-bit proofs; use the
EXR route in
[three-d-compositor-handoffs.md](../../three-d-compositor-handoffs.md)
for the final. Join with
[tool-ffmpeg-assembly.md](../../../motion-design/tool-ffmpeg-assembly.md).

## Failure modes

- Hair floats or sits wrong: surface transform differs [S719].
- Hair too uniform: random colour and roughness off [S721].
- Cloth explodes: tight collision; raise quality, clamp impulse
  [S716].
- Cloth lost on the render machine: cache not copied [S717].
- Crowd walks in step: no NLA offsets.

## Quality gate

Closest-shot hair frame viewed at 100 per cent; cloth plays 30 frames
past the last shot with no jump; cache present beside the file;
crowd offsets random; three timed frames and the cost estimate in the
job note.
