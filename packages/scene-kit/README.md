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
