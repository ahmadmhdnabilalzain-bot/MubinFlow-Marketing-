# Load a supplied product model on the web

Verified: 2026-12-14

When you need X, read from the line of Y: the starter is under
"Technique"; budgets under "Budget". Model sources are in
`cap-blender-model.md`.

## Technique

Take the supplied, scanned or generated model, load it in three.js
under the studio look from `3d-studio-look.md`, and show a still of it
first. Starter: `templates/blender-products-starter/` (copy it with
`site_workspace` act `seed`); it carries the viewer and switcher code,
and you supply each product's model, light map and poster. The seed
reply names what is missing, and the build stops until each is there.

Bring files in with `site_workspace` act `import`: the model into
`public/models/`, the poster into `public/posters/`. Posters come from
`media_render` route `shot` or from the picture seat.

## Who uses it

Apple's Siri hero is stills of the phone as separate pre-rendered
layers [S39340]. Stripe Press ships a lit book as a Draco glTF with KTX2
textures on one canvas [S39341]. A render for the cheap path, a
compressed model for the live path.

## Tools

`bpy` 5.3.1 runs Blender headless (GPL-3.0: a build tool, never
shipped) [S39342]. glTF-Transform's `optimize` compresses a model
(meshopt or Draco; ktx2 or webp textures) [S39343].

## Budget

- Keep each model small enough for a phone: say its weight and face
  count in the build notes.
- Compress textures (webp or KTX2) before delivery; a file the viewer
  cannot decode is not shipped.
- Reduced motion and weak devices get the poster only.
