# Scene kit

Our own code for 3D scenes, run headless in Blender (`bpy`):

- `src/render/`: scripted multi-view renders, camera paths, product
  geometry from dimensions (unit BC-A).
- `src/terrain/`: real terrain and places from open map data (BC-B).
- `src/textures/`: AI textures and procedural models (BC-C).

Written by us from the documented behaviour of public tools; no code
is copied from them. See `docs/briefs/build-in-code.md`.
