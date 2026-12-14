# Blender products starter

Real, modelled products on a lit studio floor: a bottle, a lantern and
a phone, each one compressed model plus a soft lightmap, a still
render as the poster for low-power devices, and a switcher between
them. Recipes: library/craft/cap-blender-model.md and
cap-blender-export.md. No GSAP.

- Swap the products in `PRODUCTS` (`src/main.js`); each name needs
  `public/models/<name>.glb`, `<name>.light.webp` and
  `public/posters/<name>.jpg`.
- The Blender scripts in `blender/` (stored as `.py.txt`; write each
  back out as `.py` first) build the three products from
  code. Pass them to `media_render` (build, bake, export, still); they
  write the model, the lightmap and the poster into `public/`.
  `common.py` holds the shared helpers; `textures.py` draws the label,
  screen and fabric (replace the invented name and demo screen).
- Replace the placeholder copy with the client's words and the sample
  label and screen with the client's own art.
- Reduced motion and weak devices get the poster; phones get the same
  model with the object framed under the copy.
- About 3 MB in total; the code is under 20 KB.
