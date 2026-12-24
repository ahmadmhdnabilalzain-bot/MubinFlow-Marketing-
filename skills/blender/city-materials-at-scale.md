# Materials at city scale

Verified: 2026-12-14 (read in full; bpy 5.3.1 run headless; manual 5.3).
Pages re-read 2026-12-14: S429, S403, S409, S428, S25, S417 (CC0, any
use), S20200; S425 (ambientCG home) shows no licence text, so its CC0
claim rests on S616, read the same day (CC0 1.0, commercial use).

Read for: giving thousands of buildings, a street and a skyline
believable surfaces without a texture per object: trim sheets,
procedural grime, glass towers, wet streets and texture memory. The
general PBR rules are in three-d-materials.md.

## 1. Few materials, many looks

- **Decision rule**: a city uses a handful of shared materials, and
  each building varies them through a per-instance random value, an
  attribute or its world position. Never a material per building.
  [judgment]
- The Object Info node's Random output is a number unique to one
  object instance, between 0 and 1, for material shading only [S429].
  The Attribute node with type Instancer reads Geometry Nodes
  instance attributes, searching from the innermost instancing layer
  outward [S429]; only up to 4 layers of Geometry Nodes instancing are
  searched, so a tower of floors of windows (three layers) is safe
  and a deeper tree is not [S429]. Store a tint or a seed with Store Named
  Attribute on the instances, read it in the shader.
- **Default**: base colour in a narrow band (a few concrete, glass and
  stone tints), a per-tower roughness offset of plus or minus 0.1,
  window grid from world position (city-buildings-procedural.md).
- **Depart when**: a hero building is seen from under 15 m. Give it
  its own textures and normal maps; the shared set serves the rest.
- **Trap**: Object Info Random does nothing in light or world shading
  [S429].
- **Trap**: every building identical in tint. A skyline's variety is
  mostly colour and value, not shape; set the tint range before the
  shapes.

## 2. Trim sheets and tiling textures

- **Decision rule**: one trim sheet per material family (podium
  stone, cladding panel, curtain-wall frame, roof membrane), UV
  mapped by the generator to strips of the sheet. Tiling textures for
  ground. [judgment]
- We use no free-library material; for the record, Poly Haven and ambientCG
  assets are CC0 [S417][S425]. Read each asset's page for its
  scan resolution before choosing a size.
- **Default**: 2K for hero buildings, 1K for the mid-ground, 512 for
  far; share one image across every building of a family. [judgment]
- **Trap**: UVs from a generator that uses the whole tile for every
  face. Use a UV rule that reads the face's height and width in
  metres, so a stone course is the same size on a podium and a tower.
- **Trap**: normal maps on a tower seen at grazing angles from 400 m
  shimmer in animation; at that range, fade the normal to zero and
  let roughness carry the surface. [judgment]

## 3. Texture memory

- Out of memory on the GPU: first lower texture resolution; each step
  from 8K to 4K to 2K to 1K cuts pixels by four times; the manual's figures are
  256 MB, 64 MB,
  16 MB and 4 MB per image [S409].
- The Texture Cache stores images as tiled, mipmapped `.tx` files in
  a `blender_tx/` folder beside the image, so only the tiles and
  resolutions needed are loaded; it reduces memory and start time on
  scenes with many image textures, with a small speed cost and more
  disk used [S403]. Generate them before the render:
  `blender scene.blend --command maketx` for every image in the
  file [S403].
- Cycles limits texture size from a setting: `texture_limit_render`
  and `texture_resolution_render` exist on 5.3.1; the limit is off by
  default, takes 128 to 8192 and the resolution scale defaults to 1.0
  (read 2026-12-14) [S40]. Use them to
  test how a scene looks at half size before committing the art.
- **Decision rule**: texture memory budget is a number in the job
  note, not a feeling: sum of image width times height times four
  bytes per colour image, mipmapped adds a third. [judgment]
- **Trap**: a procedural material that evaluates five noise layers
  for every pixel of a tower fills nothing in memory and everything
  in time. Move expensive procedural detail to a bake when it does
  not change.

## 4. Procedural grime, dust and weathering

- **Decision rule**: grime is a mask multiplied into base colour and
  roughness: streaks below ledges, darker at the base, lighter on
  upper surfaces where rain washes. [judgment]
- **Default**: a Noise Texture (distortion on) in world position,
  stretched in z to make streaks, mapped through a Color Ramp, mixed
  at 10 to 25 per cent. Dust in the Gulf collects on horizontal
  surfaces: drive a lighter, rougher layer by the normal's z. [judgment]
- The Principled BSDF Sheen layer simulates very small fibres, and
  the manual notes it can stand for dust on any material [S428].
- **Trap**: the same noise scale on a podium and a tower. Weathering
  is larger on tall surfaces; scale it by height. [judgment]
- **Trap**: grime so strong it hides the facade grid from the first
  100 m. Cap its effect on window glass at a small amount; glass is
  washed.

## 5. Glass towers and reflections

- **Decision rule**: a distant tower's glass is an opaque, glossy,
  tinted surface that reflects the sky and its neighbours. Real
  refraction is for towers under about 150 m from camera; there
  the viewer sees through the glass to floors, lifts and ceilings.
  [judgment]
- Transmission renders glass and liquids; the surface both reflects
  and transmits [S428]. **Thin Wall** switches the surface to a
  slab of zero thickness, intended for thin structures such as
  window sheets [S428]; a pane should be thin-walled so the ray
  does not refract through a closed volume. [judgment]
- Transmission bounces default to 12 on 5.3.1 [S40]; the number of
  bounces a ray needs through a double-glazed wall is small, and
  each costs time. Set it to 4 to 6 for a city and compare. [judgment]
- Reflections in a glass tower are mostly of the sky and of the next
  tower; a curved facade stretches them. A flat tower with a
  perfectly mirror sky looks like a screen: add a little roughness
  and a slight tilt in the panel normals (0.5 to 1 degree) so each
  panel catches a different part of the sky. [judgment]
- **Trap**: the tower shows nothing but the sky. Put a gradient and a
  few buildings in the reflection: a real environment map,
  or let Cycles trace it from the neighbouring towers; EEVEE's
  screen-space reflections only see what is in view (section 7).
- **Trap**: interior cards. A view into lit floors from 40 m needs
  floor and ceiling slabs behind the glass; empty windows read as
  paper. Add a cheap interior shader (a few random room colours
  from the cell hash) behind the glass before any geometry. [judgment]

## 6. Wet streets and rain

- **Decision rule**: wet is three changes: base colour darker by 30
  to 50 per cent, roughness near 0.05 in puddles and 0.2 on damp
  asphalt, and a coat so a thin reflective layer sits over a darker
  base [S428]. [judgment]
- The Principled Coat layer simulates a clear coat or lacquer on top
  of the base, with its own weight, roughness and tint [S428]; it
  is the right model for a water film. Typically weight is 0 or 1
  for physically based materials [S428].
- Puddles: a low-frequency noise mask on the road's z, thresholded;
  deeper where the terrain is lower. A flat road with uniform wet
  looks like glass.
- Reflections of lights on wet roads are the signature of a night
  city. They also cost: every lit window and lamp is reflected. Check
  noise on the road first, because that is where fireflies show.
  [judgment]
- **Trap**: Gulf cities are mostly dry. Wet roads belong to a rain
  shot or to a washed street, not to the default night. Say so in
  the brief.

## 7. Clean EEVEE or Cycles for materials

A material that relies on a ray-traced reflection of other towers is a
Cycles material (render-engines-and-cost.md). EEVEE's ray tracing is off by
default on 5.3.1 (`use_raytracing` False, method SCREEN when switched on;
the other value is PROBE) [S40]. Screen-Trace traces against the screen depth
buffer and falls back to light probes when the ray leaves the view [S20200];
the limits page adds that screen-space effects disappear at the screen
border and lack the thickness of objects [S25]. So a tower reflecting a
building behind the camera shows the probe's blur, not the building:
place light-probe spheres (up to 128 are active, the page says) or use
Cycles [S25].

## Which approach fits

Say which approach was chosen, why, and why the near ones do not
(LEDGER 4gx).
- **Shared materials with per-instance tint**: fits a skyline.
  **A material per building**: fits only a hero building.
- **Opaque glossy glass**: fits towers beyond about 150 m. **Real
  transmission with thin wall**: fits under 150 m, where interiors
  show. **Interior cards**: fit between, cheaply.
- **Trim sheets**: fit facades and podiums. **Tiling scans**: fit
  ground and roofs. **Pure procedural**: fits when memory is the
  limit and the surface never needs close inspection.
- **Wet roads**: fit a rain or washed-street brief only.

## Quality gate

The job note lists each shared material, the textures and sizes,
the memory budget against the card, the glass method per distance
band, and a 100 per cent crop of one glass facade and one road
patch.
