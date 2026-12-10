# Scene kit

Our own code for 3D scenes, run headless in Blender (`bpy`):

- `src/render/`: scripted multi-view renders, camera paths, product
  geometry from dimensions (unit BC-A).
- `src/terrain/`: real terrain and places from open map data (BC-B).
- `src/textures/`: AI textures and procedural models (BC-C).

Written by us from the documented behaviour of public tools; no code
is copied from them. See `docs/briefs/build-in-code.md`.

## Textures and procedural models (BC-C)

`src/textures/` does the same jobs as
[dream-textures](https://github.com/carson-katri/dream-textures)
(AI textures, seamless tiles, projection onto a model) and
[SpaceshipGenerator](https://github.com/a1studmuffin/SpaceshipGenerator)
(seeded procedural models). Written by us; no code copied.

- `generateTexture(port, spec)`: prompt to tile, best of a few tries,
  with albedo, height, normal, roughness and AO maps. The model is a
  `TexturePort`; `mediaTexturePort` connects it to the Media port
  (estimate first, ceiling, real cost).
- `makeSeamless`, `seamScore`, `tilePreview`: seamless on both axes or
  one, and a measure of the seam.
- `applyTextures`: Blender (bpy) maps a set onto a model by its UVs,
  by box projection, or through a camera; `mode: "depth"` draws a
  depth picture to hand an image model.
- `makeShip`, `makeSkyline`, `makeArcade`, `makeProps`: seeded models
  (OBJ and MTL out). Same seed, same model.

Proof run: `scripts/proof-textures.ts` (a few paid calls, capped).
## Terrain and places (BC-B)

`src/terrain/` does the same job as BlenderGIS (domlysz/BlenderGIS):
places from open map data, brought into a scene and flown over. Written
by us from its documented behaviour; no code copied.

Place spec (a bounding box) in, one scene JSON out, then a flyover:

```ts
const res = await placeToFlyover(
  { name: "al-ain", bbox: { west: 55.72, south: 24.03, east: 55.8,
    north: 24.1 }, flight: { kind: "reveal", altitude: 380, seconds: 6,
    fps: 12, clearance: 60, lookAhead: 0.15 } },
  { fetch }, "out/al-ain");
```

- Elevation: open Terrarium tiles on AWS, decoded and resampled onto a
  grid (`elevation.ts`). At most 64 tiles per place.
- Buildings, roads, water, land use: OpenStreetMap through Overpass,
  with mirror fall-over (`osm.ts`); heights from `height`, else
  `building:levels`, else an estimate that is noted in the credits.
- Ground texture: drawn by us from that vector data and hill-shaded
  from the elevation (`ground.ts`). No imagery is downloaded.
  Satellite imagery is never fetched: most providers forbid it. A
  user may supply an image they own (`imagery.kind: "user"`, with its
  licence text); OSM standard tiles are not used because their policy
  forbids bulk download.
- Georeferenced placement: a local metre frame at the box centre; the
  scene keeps the origin lon/lat so anything can be placed back.
- Drone path: orbit, spiral, line or reveal around a focus point,
  smoothed, never below the ground or the tallest building plus the
  clearance (`drone.ts`).
- Credits: `CREDITS.txt` beside every render, from `sources.ts`.
- Rendering: `terrain_render.py` through bpy, then ffmpeg.

`standInTown` makes a seeded town in OSM shape for tests and for
when the map servers cannot be reached; a scene says so in its notes.
`proof.ts` is the proof run.
