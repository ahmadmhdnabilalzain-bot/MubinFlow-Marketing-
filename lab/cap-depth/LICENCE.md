# Licences in this lab

- `public/art/*.webp`: rendered by the project with Blender (bpy) from
  `tools/blender/scene.py` and graded by `tools/compose.py`. The terrain
  is generated from maths in `tools/blender/terrain.py`; there is no
  third-party model, texture or photo. Released CC0 by the project.
  Raw renders stay in `art/_raw/` (git-ignored).
- No fonts are bundled: the pages use the system font stacks.
- Code dependencies (astro, react, three, @react-three/*, postprocessing)
  are MIT licensed and are installed from the lockfile, not committed.
