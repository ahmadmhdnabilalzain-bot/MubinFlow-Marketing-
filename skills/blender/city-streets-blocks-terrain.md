# Streets, blocks, districts, terrain and water

Verified: 2026-12-13 (bpy 5.3.1; OpenStreetMap wiki and licence page
read the same day).

Read for: laying out a city, from real map data or from nothing;
terrain, coast and water; roads. Buildings are in
city-buildings-procedural.md; the tools named here are judged in
repos-and-add-ons.md.

Client pieces: no city or landscape built by script is used as a picture
(5bc). Use a generated film or picture, or a supplied or scanned model.
What follows is for tests and camera plans only.

## 1. Real map or invented city

- **Decision rule**: invent the city unless the brief needs a place
  a viewer will recognise. A real district brings licence duties,
  accuracy duties and a viewer who knows what is missing; an invented
  Gulf city brings none of them. [judgment]
- **Default**: an invented coastal city (a creek or marina, a spine
  road, a financial district of towers, low-rise districts behind),
  named plainly in the job file as invented.
- **Depart when**: the client's own site or district is the subject
  (their tower, their plot). Build that plot from the client's
  drawings and fill the rest with the invented city.
- **Trap**: a real skyline with invented towers. A viewer reads it as
  the real place; say which is which in the delivery note.

## 2. OpenStreetMap data

- The data is under the Open Database Licence: free to copy and
  adapt if OpenStreetMap and its contributors are credited and the
  licence is stated; a database built on it may be shared only
  under the same licence [S413]. A rendered film is not the
  database, but credit the source in the film's notes. Whether a
  derived building dataset is shared is a question for the
  compliance owner before it leaves the agency. [judgment]
- Buildings carry the tags a generator needs. `building:levels`
  gives storeys; `height` and `min_height` give metres, and
  `min_height` is measured from the ground to the bottom of a
  floating part while `height` still runs to the top; a complex
  building is an outline (`building=*`) plus parts
  (`building:part=*`) with their own height and roof [S414].
- **Decision rule**: height from `height`, else `building:levels`
  times the storey height, else a district default drawn from the
  seed. Most buildings carry none of these, so the default decides
  most of the skyline. [judgment]
- **Trap**: a footprint with no tags is a box of the default height.
  Mark which buildings are defaults in the report; a viewer at street
  level will see the sameness first.
- **Trap**: Gulf cities change faster than the map. A tower finished
  last year may be missing or a plot. Check the map against recent
  imagery before promising accuracy. [judgment]

Getting the data:
- The Overpass API answers queries over the map; the free public
  servers are made for small projects and can overload, so for a
  city-sized pull use a regional extract filtered with a tool, or
  your own server [S416].
- Importers: BlenderGIS brings in shapefile, GeoTIFF elevation and
  OpenStreetMap XML, and can fetch web maps, OSM buildings and roads
  and SRTM elevation inside Blender [S418]. Blosm imports OpenStreetMap,
  Google 3D cities (not used: others' pictures)
and terrain; its free base version
  and paid Pro version differ, and the repository carries no licence
  file [S419]. The licences and verdicts are in
  repos-and-add-ons.md.
- The importers are interactive add-ons. A headless job runs them
  once on a machine with a screen, saves the result as a `.blend`
  with the footprints and tags as attributes, and the render job
  starts from that file. [judgment]

## 3. An invented street network

- **Decision rule**: draw the network as curves, then make roads from
  them, so a street is one editable curve and not a stretched mesh.
  [judgment]
- **Default**: a spine road along the coast, a secondary grid at a
  right angle to it with 90 to 130 m between streets, and one
  radial or diagonal road to break the grid. Blocks are what the
  streets enclose. Dubai-style superblocks run 250 to 400 m a side
  with the arterials at the edge. [unverified]
- Roads from curves: **Curve to Mesh** sweeps a flat profile along
  each street [S40]. The lane count is the profile width: 3.65 m a
  lane is a common design figure; check the figure the client's
  region uses before quoting it. [unverified]
- Junctions: fillet the corners with the **Fillet Curve** node so
  a kerb turns at a radius and not at a point [S40].
- Blocks: **Split Edges** before **Scale Elements** shrinks each
  face into a separate block with the gap left as the street.
  Without the split, the faces share vertices and shrink together.
  [judgment]
- **Districts**: tag each block with a district id (a Random Value
  over cluster centres, or noise over the map) and let the id drive
  building height range, footprint, density and material. Heights
  fall away from the centre: a financial core of towers, a ring of
  mid-rise, low-rise beyond. [judgment]
- **Trap**: a perfect grid reads as a game level. Break it with one
  diagonal, one curved street, one plaza and different block sizes.

## 4. Terrain

- **Decision rule**: flat unless the shot needs relief. Most Gulf
  city shots are a flat coastal plain with a skyline; relief is
  dunes or the Hajar foothills behind. [judgment]
- **Default**: a subdivided Grid displaced by layered noise, with the
  noise amplitude masked to zero under the city so towers do not
  float or sink. For real relief, import elevation (BlenderGIS
  reads GeoTIFF and SRTM) [S418].
- Put towers and roads on the ground with the **Raycast** node from
  above, which returns the hit position and distance on the target
  geometry [S426], or **Sample Nearest Surface** for a snap;
  both nodes exist on 5.3.1 [S40].
- **Trap**: terrain at the city's resolution is huge. Keep one mesh
  for the city footprint at metres of detail and a coarse mesh,
  displaced further, outside the camera's reach. [judgment]
- **Trap**: scale. Blender's unit is the metre; a skyline is
  thousands of them. Set the clip end and the viewport clip to cover
  the far towers (a clip end of 10,000 m for a 5 km view) or the far
  towers are cut off silently. [judgment]

## 5. Water

- **Decision rule**: the sea or creek is a plane with a shader unless
  the camera is below 30 m over the water, where a displaced surface
  earns its cost. [judgment]
- The **Ocean** modifier makes a displaced surface from spectrum
  settings: resolution, spatial size, wave scale, wind velocity,
  choppiness, depth, foam; 5.3.1 defaults were resolution 7, spatial
  size 50 and wave scale 1.0, and it has repeat, foam, spray and
  normals options [S40].
- Water colour is mostly the sky reflected plus a darker absorbing
  colour; do not make it blue by itself. Add a roughness that rises
  with distance so the far water is not a mirror. [judgment]
- **Trap**: shallow Gulf water is turquoise over pale sand. A
  deep-blue sea reads as a different coast. [judgment]
- The sky itself is the biggest light on the water: see
  city-sky-light-atmosphere.md.

## 6. Roads

- Asphalt: dark, rough, with a lighter worn centre where wheels do not
  run and cracks and patches at low strength; lane lines are decals
  or a second mesh strip raised by a few millimetres so they do not
  fight with the road in depth. [judgment]
- Kerbs, pavements and central reservations are separate strips; the
  kerb is the line the eye follows in an aerial. [judgment]
- Wet roads and reflections are in city-materials-at-scale.md.
- **Trap**: z-fighting between a road and a lane line on a distant
  frame. Raise the line by 2 to 5 cm and, if it persists at the far
  edge, bake it into the road's texture instead of a mesh. [judgment]

## Which approach fits

Say which approach was chosen, why it fits, and why the near ones do
not (LEDGER 4gx).
- **Invented city**: fits most briefs; does not fit a recognisable
  district. **Real map data**: fits a recognisable district; does not
  fit when licence, accuracy or a changing skyline cannot be met.
- **Curve-built streets**: fits a city that will be edited. **A plain
  grid of blocks**: fits a distant skyline only; it reads as a game
  level close up.
- **Flat plain**: fits a coastal skyline. **Imported elevation**:
  fits hills, wadis or dunes in frame.
- **Shader sea plane**: fits camera above 30 m. **Ocean modifier**:
  fits low over water; it costs more per frame.

## Quality gate

The job note states whether the city is real or invented, the data
source and its licence, the share of buildings on default heights, the
clip distances, and one top-down map frame to check the layout before
any beauty render.
