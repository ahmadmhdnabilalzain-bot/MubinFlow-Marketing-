# Blender products starter

A viewer and switcher for up to three products on a lit studio floor,
each one supplied model with a soft light map and a poster still for
low-power devices. No GSAP. Recipes: library/craft/cap-blender-model.md
and cap-blender-export.md.

- Set the products in `PRODUCTS` (`src/main.js`); each name needs
  `public/models/<name>.glb`, `<name>.light.webp` and
  `public/posters/<name>.jpg`, each a supplied, scanned or generated
  file with its record. The build stops and names each one missing.
- Replace the placeholder copy with the client's words.
- Reduced motion and weak devices get the poster; phones get the same
  model with the object framed under the copy.
- About 3 MB in total; the code is under 20 KB.
