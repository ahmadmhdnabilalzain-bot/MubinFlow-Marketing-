# Scattering at city scale: instances, collections, memory

Verified: 2026-12-14 (read in full; bpy 5.3.1 run headless; manual 5.3).
Pages re-read 2026-12-14: S406, S411, S409, S403, S408 (all match; two
additions below).

Read for: putting hundreds of thousands of buildings, trees, lamp
posts, cars and clutter into one scene without running out of memory,
and keeping the viewport usable. The small scatter recipe is in
three-d-geometry-nodes.md; buildings in city-buildings-procedural.md.

## 1. Instance by default, realize by exception

- **Decision rule**: everything repeated is an instance until a step
  needs it to be unique geometry. Realize only the object that needs
  it, not the scene. [judgment]
- An instance stores which geometry it uses and a transform, so the
  render engine holds one copy of the geometry however many places
  it appears [S406].
- Measured on 5.3.1 (10,000 copies of a 1,280-face sphere): instanced,
  2 MB more process memory; realized, 12.8 million faces and 858 MB
  more [S40]. At 100 times that count, realizing needs 85 GB of host
  memory before any render starts. The scene dies in the evaluation,
  not in the render.
- **Depart when**: a boolean, a displacement unique per copy, a
  physics bake or an exporter needs real geometry. Realize that
  object alone, at the end of the tree [S406].
- **Trap**: a Realize Instances node left in a library group by
  whoever built it. Search the tree for it before a city-scale run.
- **Trap**: processing nodes run once per unique geometry, so a
  Set Position noise placed after the instancing moves every copy
  identically [S406]. For per-copy variation, drive a shader from the
  instance's random value or an attribute.

## 2. Points: how many, and where

- Distribute Points on Faces has a Random mode and a Poisson Disk
  mode with a Distance Min; the points get a stable `id`, and the
  density is points per square metre [S411].
- **Decision rule**: Poisson Disk for anything people read as placed
  by hand (trees, lamp posts, parked cars) and Random for ground
  clutter. [judgment]
- **Default**: density from a mask, not a constant: trees dense in
  parks and sparse on roads, with the mask a painted attribute or a
  distance to the road curve. [judgment]
- **Trap**: Poisson Disk with a Distance Min too large for the
  density caps the count silently: no new points are added past the
  limit [S411].
- Measure before a run: add a Viewer or read the instance count from
  the evaluated depsgraph (`sum(1 for i in dg.object_instances if
  i.is_instance)`), as `scripts/build-tower-block.py` does [S40].

## 3. Collections and variants

- Hold each variant (five tower types, eight tree types) in one
  collection and instance the collection, picking by index: Instance on
  Points with its **Pick Instance**
  switch on and a random **Instance Index** [S40].
- A scatter that places all variants equally looks mechanical. Weight
  the choices (60 per cent common, 5 per cent rare) with a Random
  Value mapped through thresholds. [judgment]
- Give each variant a random rotation about the vertical axis and
  scale of plus or minus 10 per cent. Never rotate a tower that shows
  a facade pattern unless the pattern follows (see the grid trap in
  city-buildings-procedural.md).
- **Trap**: variants of very different cost in the same pick. A
  400,000-face tree picked as often as a 3,000-face one decides the
  memory. Count faces per variant before the weights. [judgment]

## 4. Viewport against render

- A city is unusable in the viewport at render density. Use the
  **Is Viewport** node to feed a lower density or a lower variant
  into the same tree, so one file serves both [S40].
- A headless job has no viewport, so it always takes the render
  branch. Prove the branch by a dry run that reports the instance
  count and does not render (the script's `--dry-run`) [S40].
- Instances shown as bounding boxes or points in the viewport cost
  almost nothing; a render is unaffected. [judgment]
- **Trap**: a viewport branch that is wrong in the render, found at
  the end. Render one frame from the render branch before trusting a
  light viewport build.

## 5. Graphics memory

- When the GPU lacks memory the render stops with an out-of-memory
  error; the first remedy is smaller textures, because 8K, 4K, 2K and
  1K images differ in memory by four times each step [S409].
- Cycles settings that trade memory for time [S403]:
  - **Tile Size** renders large images in tiles cached to disk; the
    default 2048 suits most; 1024 or 512 reduces memory at a small
    cost.
  - **Texture Cache** uses `.tx` files, tiled and mipmapped, so only
    the tiles and resolutions needed load; it cuts memory and start
    time on scenes with many image textures at a small speed cost,
    and can be built with `blender scene.blend --command maketx`.
  - **Use Compact BVH** reduces RAM and renders slower.
  - **Spatial Splits** speed scenes that mix large and small
    polygons (a city has both: ground and roofs against window
    frames) at the cost of build time and some memory.
  - The Acceleration Structure panel is absent on an OptiX device.
- **Persistent Data** keeps render data in memory between frames for
  faster animation, at the cost of memory [S403]. For a city
  flythrough the geometry build is large, so turn it on and check
  the memory margin on the first three frames. With several view
  layers only one layer's data is kept [S403].
- **Decision rule**: if the scene does not fit the 24 GB card, cut
  textures and instance counts first, then rent the 48 GB card
  (render-engines-and-cost.md). Do not tune the BVH first. [judgment]
- **Trap**: a texture per tower. Share a few trim sheets
  (city-materials-at-scale.md) and vary by shader.

## 6. Hide what cannot be seen

- Objects can be made invisible to chosen ray types, and this is
  cheaper than a shader trick because the object is skipped in ray
  traversal; instanced objects inherit visibility from the parent
  [S408].
- Far buildings behind the camera still cast shadows into the view
  and bounce light: hide them from the camera, not from shadows.
- The Simplify panel's **Use Camera Cull** and **Use Distance Cull**
  make objects outside the frustum, or beyond a set distance,
  invisible to rays; they are off until switched on there [S408].
  Culling an object also removes the light and shadow it would
  throw into the frame, so cull only what is far from the frame
  edge. [judgment]
- Delete geometry outside the frame for a single-shot frame, never
  for a flythrough. [judgment]

## Which approach fits

Say which approach was chosen, why, and why the near ones do not
(LEDGER 4gx).
- **Instances**: fits any repeat that stays identical. **Realized
  copies**: fits only a step that needs unique geometry (a boolean, a
  cache, an export), on that object alone.
- **Poisson Disk points**: fits trees, lamps, parked cars. **Random
  points**: fits ground clutter, where spacing is not read.
- **Light viewport branch**: fits an interactive build. It does not
  fit a headless job, which always takes the render branch.
- **Texture cache and tiles**: fit many large textures. **Smaller
  textures**: fit first when a card is nearly full. **A larger card**:
  fits when content cannot be cut.

## Quality gate

The job note holds: instance count per variant, faces per variant,
realized objects named, peak memory in a three-frame test, texture
sizes, and the branch (viewport or render) the numbers come from.
