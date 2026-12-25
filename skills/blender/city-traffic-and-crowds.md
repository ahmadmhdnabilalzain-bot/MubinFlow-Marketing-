# Traffic, crowds and what not to simulate

Verified: 2026-12-13 (bpy 5.3.1, run headless).

Read for: moving cars, pedestrians, boats and birds through a city
shot at a cost the rented machine can pay. Physics simulations in
general are in three-d-simulations.md; scatter and memory in
city-scatter-and-instancing.md.

## 1. Decide what moves

- **Decision rule**: motion costs only where the lens can read it. In
  an aerial above 150 m, cars are dots that must move smoothly along
  lanes; people are invisible and need no motion. At street level,
  people and cars need body motion, wheels and shadows. [judgment]
- **Default for a skyline flythrough**: cars as instances on lane
  curves, no pedestrians, a few boats on the water, a bird layer if
  the shot has sky. Everything else is static.
- **Depart when**: the brief is a street-level shot with people as
  the subject. Then use a few animated characters baked and
  instanced (section 4), never a simulation.

## 2. Traffic on curves with geometry nodes

- **Decision rule**: one lane is one curve; cars are points that
  move along it by scene time. No physics, no particles. [judgment]
- The recipe, tested on 5.3.1 [S40]:
  1. Make 40 points on a mesh line; take the index divided by 40 as a
     start offset in the 0 to 1 range (vary it with a random value
     for uneven spacing).
  2. Add scene frame times a speed (0.01 of the curve per frame).
  3. Wrap the sum into 0 to 1 with the Math node's `WRAP` operation
     so a car that leaves the end enters at the start.
  4. **Sample Curve** in Factor mode returns position, tangent and
     normal at that factor; Set Position puts the point there, and
     Instance on Points places the car with a rotation aligned to the
     tangent.
  Measured: on a 400 m line, the first points sat at x of 4, 14, 24,
  34 and 44 on frame 1 and at 104, 114, 124, 134 and 144 on frame 26;
  100 m in 25 frames at 0.01 per frame is 4 m a frame [S40].
- Speed in metres per second is the curve length times the factor
  per second; derive it from the speed limit (80 km/h is 22.2 m/s)
  and the frame rate, not by eye. [judgment]
- Lane offset: shift each car sideways by the lane index times 3.5 m
  along the normal. Lane widths vary; take them from the street
  profile used to build the road (city-streets-blocks-terrain.md).
- Queues and junctions: put the cars on separate curves per
  direction and stop them by a speed curve that is zero during a
  red phase. Cars that cross at a junction without a signal pass
  through each other; stagger the phases so the cars on each
  curve are never at the crossing together. [judgment]
- **Trap**: Wrap and Sample Curve use the factor, not length. On a
  long avenue and a short side street the same factor speed gives
  different real speeds; use the Length mode for a true speed.
  [judgment]
- **Trap**: a car that turns by interpolating its angle near a
  corner swings its back through the kerb. Build the turn into the
  curve (a fillet) and let the tangent turn it.
- **Trap**: motion blur on instances needs the instance `id`; keep
  the stable ids from the points, or blur streaks across the frame
  when the instance count changes [S406].

## 3. Cars: how many and how detailed

- **Decision rule**: three car shapes (saloon, SUV, van) in six
  colours is a convincing flow from above; a hundred models is not
  needed. [judgment]
- Colour mix for the UAE: a large share of white, then silver, black
  and grey; strong colours are rare. [judgment] Check against
  local reference footage before using fixed percentages.
- Headlights and tail lights at night: emissive meshes, not lights.
  Real lights per car do not scale (city-sky-light-atmosphere.md,
  light tree). Rear lights red, front white to warm, with a small
  strength. [judgment]
- A car's wheels do not need to turn from above 100 m. Under that,
  rotate the wheel by speed over radius from the same scene time.

## 4. Crowds

- **Decision rule**: a crowd is baked animation instanced many
  times with different offsets, never a rig per person. [judgment]
- **Method**: export a walk cycle as a short run of mesh variants
  (or an Alembic or USD cache), hold the variants in a collection,
  and use Pick Instance with the index set to the frame plus a
  random offset, modulo the cycle length. Geometry nodes instancing
  keeps one copy of each frame [S406]. [judgment]
- Move each person along a path by the traffic method above, at 1.3
  m/s for a walk. [judgment]
- Rig-based crowds (an armature per person, an action each)
  evaluate every rig on every frame; they fit tens of people in
  frame, not thousands. [judgment]
- **Trap**: all instances in step. A random offset on the cycle index
  and a plus or minus 15 per cent speed removes the marching look.
- **Trap**: characters in clothes and faces of a real culture.
  Dress and behaviour in UAE shots must read as the place and be
  respectful; no modelled or generated person wears Emirati national
  dress or is presented as Emirati; the creative director signs off
  crowd scenes, and no real person's likeness is used without release
  (the pack's escalation rule in SKILL.md).

## 5. Boats, birds and air traffic

- Boats: instances on a curve with a bob driven by a sine of scene
  time and a wake as a stretched, translucent mesh strip; no fluid
  simulation. [judgment]
- Birds and aircraft: points on curves as for cars, with the
  altitude set per shot. A plane crossing a skyline is a slow 200
  m a second dot unless it is near the camera. [judgment]

## 6. What is too costly to simulate

- **Fluid simulation** of sea, fountains or rain at city scale:
  cost grows with the volume simulated; render the sea as a displaced
  surface (Ocean modifier, city-streets-blocks-terrain.md) and rain
  as an animated streak texture or a particle sheet. [judgment]
- **Rigid bodies** for debris, thousands of cars or crashing towers:
  each body is a collision test per frame; fake with keyframed
  instances unless the shot is a destruction scene, in which case
  tell the lead the cost before a job is approved.
- **Cloth** for flags and banners: one or two hero flags can be
  simulated; the rest are a looped wave baked once and instanced
  (three-d-simulations.md).
- **Smoke and fire** from chimneys or a building fire: a baked
  volume cache at modest resolution, or a looped sprite sheet on
  cards for far shots. [judgment]
- **Decision rule**: a simulation is included only after a cost test
  on three frames, and a baked cache is stored so the render
  machine does not simulate. Simulation belongs on the cheap
  machine, rendering on the rented GPU. [judgment]

## Which approach fits

Say which approach was chosen, why, and why the near ones do not
(LEDGER 4gx).
- **Cars on curves by scene time**: fits an aerial or a fixed lane
  flow. **Physics or particles**: fit a crash or a gathering; too
  costly for a flow. **Nothing moving**: fits a locked frame.
- **Baked instanced crowd**: fits tens to thousands in mid-shot.
  **Rigged characters**: fit a handful in close view.
- **Baked smoke or a sprite sheet**: fits far shots. **A live
  simulation**: fits only a hero, after a three-frame cost test.

## Quality gate

The job note holds: lanes and speeds in metres per second, car count,
variants and colours, crowd method and count in frame, what is
baked, and the cost test of any simulation that stayed.
