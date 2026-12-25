# Procedural buildings and towers

Verified: 2026-12-14 (read in full; bpy 5.3.1 run headless; manual 5.3).
Pages re-read 2026-12-14: S406 (eight levels, realize, per-unique
processing all match), S411 (stable id, Poisson Disk), S414 (roof:shape
list matches).

Read for: building a tower, a block or a skyline from geometry nodes
and a seed: floors, facades, window grids, roofs, variation, level of
detail and memory. Streets and districts are in
city-streets-blocks-terrain.md; scattering whole buildings in
city-scatter-and-instancing.md. The runnable example is
`scripts/build-tower-block.py`.

Client pieces: the object comes from a generated, scanned or supplied
model (SKILL.md principle 12, `LEDGER.md` 5bd). Shapes built by script
here are for tests and camera plans only.

## 1. Build the tower from modules, not from a mesh

- **Decision rule**: a tower is a podium, a shaft of repeated floors
  and a crown, each a small node group with its own inputs (footprint,
  floor count, floor height, setback). One group per part, one seed
  for the whole. [judgment]
- **Default**: floor height 3.6 m for offices, 3.1 m for flats;
  window module 2.6 m wide; podium 2 to 6 floors; shaft 30 to 80
  floors for a skyline tower; crown 1 to 4 floors with a plant room.
  [judgment]
- **Depart when**: the brief names a real, recognisable landmark. Then
  use a supplied, scanned or generated model of it (5bd) and do not call
  it procedural.
- **Trap**: one big node tree with every part wired together. It
  cannot be reused, cannot be swapped by LOD, and one change
  re-evaluates everything. Groups are the unit of reuse.

Build the tree from a script as in three-d-geometry-nodes.md: the
interface sockets are inputs, the modifier carries the values, and a
seed is just an integer input. Measured on 5.3.1: set inputs through
`modifier.properties.inputs[identifier]['value']`; assigning
`modifier[identifier]` raises `id properties not supported for this
type` [S40].

- **Library file**: keep the tower node groups and variant collections
  in one library `.blend` and link them into each job with
  `bpy.data.libraries.load(path, link=True)`. Tested on 5.3.1: the
  group came in as a linked datablock with its `library` set to the
  file, so one fix in the library reaches every job that links it
  [S40]. Record the library's version in the job note.

## 2. Floors and repeats

- Repeat floors with **Instance on Points** over a **Mesh Line**: one
  floor module, N instances, offset by floor height. The instance is
  stored once however many floors there are [S406].
- Use a **Repeat Zone** only when floor n depends on floor n-1 (a
  setback that steps in every ten floors). Otherwise the zone is
  slower to read and to debug than a line of points [judgment].
- **Realize Instances** only at the end, and only when a later step
  (a boolean, a displacement unique to each floor) needs real
  geometry [S406].
- Node names to build from, all present on 5.3.1 [S40]:
  `GeometryNodeMeshLine`, `GeometryNodeInstanceOnPoints`,
  `GeometryNodeRepeatInput`, `GeometryNodeRepeatOutput`,
  `GeometryNodeExtrudeMesh`, `GeometryNodeSplitToInstances`,
  `GeometryNodeInstanceTransform` is absent; use
  `GeometryNodeTranslateInstances`, `GeometryNodeRotateInstances`,
  `GeometryNodeScaleInstances`.

## 3. Facades and window grids

- **Decision rule**: windows are a shader pattern beyond about 60 m
  from the camera, a modelled recess between 15 and 60 m, and real
  frames, mullions and sills inside 15 m. [judgment]
- **Default**: a shader grid built from world position. The script
  divides the horizontal coordinate (x plus y) by 2.6 and z by 3.6,
  takes the fraction for the window mask and the floor of the cell
  for a hash [S40]. World position, not object coordinates, keeps the
  grid square on a tower scaled to any height, because a unit cube
  scaled by 200 stretches its own texture 200 times.
- Windows lit at random: hash the floored cell with a White Noise
  texture and compare to a threshold. The script lights 35 per cent
  at night [S40]. A window that is a whole floor lit looks like an
  office; one in three lit looks like flats. [judgment]
- **Trap**: the Principled BSDF `Emission Strength` is zero by
  default, so a night shader that only sets the colour renders black.
- **Trap**: the grid is seamless only on axis-aligned walls. A
  rotated or curved tower needs UV or a per-face coordinate from a
  stored attribute.

## 4. Roofs, crowns and setbacks

- OpenStreetMap names the roof shapes real buildings use: flat,
  skillion, gabled, half-hipped, hipped, pyramidal, gambrel,
  mansard, dome, onion, round, saltbox [S414]. Offer the few the
  city needs (flat with plant, domed for mosques and malls, hipped
  for villas) as an enum input.
- A crown is where a skyline gets its character: step the footprint
  in (Scale Elements on the top face set), add a spire as an
  instance, and put a light on it for night shots. [judgment]
- Plant rooms, lift overruns and water tanks sit on every flat roof;
  they are the cheapest realism in any aerial shot. [judgment]

## 5. Variation from a seed

- **Decision rule**: every random choice reads one seed plus a
  different offset per choice, so changing one choice does not
  reshuffle the others. The script adds 1, 2, 3 to the seed for
  width, depth and height [S40].
- Random Value changes its sockets with `data_type`, so reach the
  Min, Max and Seed inputs by name and take the enabled one (see
  three-d-geometry-nodes.md) [S40].
- Points keep a stable `id` when density or the mesh changes, and
  Random Value and Instance on Points read it, so a tower keeps its
  height when the neighbour is added [S411].
- **Skew heights**: a straight random height gives a flat-topped
  skyline. Raise a 0 to 1 value to a power near 2.2, then map to the
  height range; most towers stay mid-rise and a few climb. The
  script does this [S40]. [judgment]
- **Trap**: the same seed on a different Blender version can differ
  if a node's internal random changed; store the seed and the
  version in the job note and render a proof frame on upgrade.

## 6. Level of detail

- **Decision rule**: choose the level per shot, not per frame. Build
  three variants of each tower (hero, mid, far) and give each shot a
  collection of the variants it needs. [judgment]
- Per frame, geometry nodes can pick by distance: read the active
  camera (`GeometryNodeInputActiveCamera`), take the distance to
  each point and feed it to the **Instance Index** input of Instance
  on Points with its **Pick Instance** switch on (a switch on that
  node, not a node of its own; 5.3.1 has no `GeometryNodePickInstance`
  [S40]). Tested: ten points
  in a line from a camera at the origin, threshold 80 m; the five
  nearer picked the 20-face reference and the five farther the cube.
  Each variant must first be wrapped with Geometry to Instance, or
  the node finds no instances to pick from (zero were produced
  until it was) [S40].
- **Trap**: a level that changes inside a moving shot pops. Switch
  only where the swap lies beyond the depth of field or behind a
  haze, and add hysteresis so a tower at the boundary does not flip
  each frame. [judgment]
- **Trap**: the distance to the viewport camera is not the render
  camera in a headless run; a job has no viewport. Test with the
  render camera set as the scene camera [S40].

## 7. Memory

- Measured on 5.3.1: 10,000 copies of a 1,280-face sphere as
  instances added 2 MB of process memory and evaluated in under
  0.01 s; the same copies realized were 12.8 million faces, added
  858 MB and took 0.15 s to evaluate [S40]. Host memory is only the
  first cost: the render engine builds an acceleration structure for
  every realized face on the GPU.
- Nested instancing renders to eight levels; deeper trees must be
  realized at the end of the tree [S406]. A tower of floor modules
  of window modules is three levels; a block of those is four.
- Geometry-node instancing cannot be mixed with the property panel's
  instancing on the same object [S406]. Choose one per object.
- Almost every node processes each unique geometry once, not once
  per instance, so subdividing the floor module is cheap; the price
  is that every instance gets the same result until it is realized
  [S406].

## Which approach fits

Name the approach chosen and say why it fits this brief and why the
near ones do not (LEDGER 4gx). None is a default.
- **Node-group towers with a seed**: fits a skyline of many towers,
  a city the client has not drawn, a brief that will be revised.
  Does not fit a named landmark or the client's own tower.
- **Supplied or generated hero model**: fits the client's building
  and any tower within 60 m of camera. Does not fit 200 towers.
- **OSM footprints with a grammar add-on** (repos-and-add-ons.md):
  fits a real district that must be recognisable. Does not fit an
  invented city, or a place the client cannot be shown as real.
- **Shader window grid**: fits beyond 60 m. **Modelled recess**: fits
  15 to 60 m. **Full frames and sills**: fits under 15 m only.
- **LOD per shot**: fits a locked path. **LOD by distance in nodes**:
  fits a path that may change; it pops without hysteresis.

## Quality gate

The job note holds: seed, Blender version, the variants per tower, the
LOD rule, counts of instances and realized faces, and one proof frame
at the hero distance.
