# Playbook: a product packshot scene for a website (exact shape only)

Verified: 2026-12-16

Fits: a website order that must show a real object whose exact shape has to
hold: a client's own product or packshot.

Not for: hero and section pictures, which are made by the picture service;
this is the only website use of Blender.

## Trigger

A website order must show a real object whose exact shape has to hold:
a client's own product or packshot (`LEDGER.md` 4kp). This is the only
website use of Blender. The object is the client's own file, a scan or a
generated model, never basic shapes (5bd). Hero and section pictures are made
by the picture model from the chosen concept, with no Blender layout first,
and a grey clay layout is never copied into the picture model. This file is
the scene builder's half: what to make, how to frame it for a page, what to
hand over. The render step, passes and drift check are in Blender scene, then
render (`../generation-specialist/playbooks/blender-scene-then-render.md`); the
picture rules are in website pictures:
`../generation-specialist/playbooks/website-pictures-from-concept.md`;
the flow is in [website order](../industry-playbooks/website-order.md).

## Inputs

The chosen concept picture (`website-concept-pictures`), the business
read, the real product's measurements or file, the page's slots (a wide
and a tall hero, the text side per language), the brand colours.

## Steps

1. Read the slots first. A page has a wide hero (16:9 or 21:9) and a
   tall one (4:5 or 9:16), in English and in Arabic. Write them as a
   table: slot, ratio, text side, text-safe box as fractions of the
   frame. A start point: wide, the text side about 40 per cent of the
   width and 60 per cent of the height; phone, the text is a band above
   the picture (about a third of the height) that does not flip with the
   language [judgment]. The Creative Director and the Web Developer
   choose 16:9 or 21:9 and 4:5 or 9:16. Done when every slot has a row.
2. Import the model (client file, scan or generated; 5bd) true to size in
   metres, transforms applied, one object per
   thing the prompt will name. Give each a stable kebab-case name, group
   first and a two-digit number for repeats (`waiting-panel-03`); the
   reference page allows ten objects, so group small ones into one mask.
   The masks and the model's prompt use the names. Clay materials only; the
   look is the model's job, not the scene's.
3. Place the camera by the lens (field of view from the shot row), then
   move the subject out of the text-safe box with lens shift, not by
   turning the camera: shift keeps vertical lines straight and equals
   rendering a larger view and cropping off centre [S20201]. In Blender
   a positive horizontal shift moves the contents left, in units of the
   sensor width; write the sign in the slot table. The scene kit's
   camera spec holds no shift (read from `spec.ts`): the same result is a
   render on a wider canvas, cropped off centre, on every pass alike.
   Done when the box is empty in the clay render and the lines stay
   upright.
4. One camera per slot, same scene. The tall camera is not the wide one
   cropped; it frames the subject larger so it holds on a phone.
5. The Arabic edition mirrors the layout: flip the shift sign and move
   the subject to the other side of the frame, so the text side is the
   right. Do not mirror the product: a real product has one handed
   form, and any label on it reads the right way round. Done when both
   editions have a clay render with the box empty. Build both editions
   from one source by moving objects to mirrored positions; geometry that
   carries meaning (a tick, a glyph) keeps its shape.
6. Light rough, one key and a soft fill, so the shapes read; the passes
   (beauty, depth, normals, object masks) come from the scene kit, free
   of model calls. Hand the Generation Specialist the manifest, the
   slot table and the object names.
7. A moving product is a layer or a short loop render, applied by the
   chosen `website-motion`; no live 3D scene is built for the page's
   look. Only where the visitor turns the real object by hand, export
   one `.glb` from this scene: +Y up, modifiers applied, optional Draco
   mesh compression [S20202] [S20204]; the Web Developer's build then
   prunes unused data and compresses the mesh and textures [S20203]
   within its own weight budget.
8. The fallback is a still of the same scene from the same camera: the
   poster for reduced motion or a slow link. One per slot and edition,
   from the same slot table. The Creative Director decides clay or the
   model's final; the final matches the approved concept picture.
9. Where the reviews' fix lists disagree (a screen's form, the phone
   crop), do not pick: list the conflict for the Creative Director, who
   approves the clay render before any model call (`LEDGER.md` 4kd).
10. Judge before hand-off with [judging a finish](judging-a-finish.md):
   the box empty (only floor and backdrop in the object-id pass, and a
   steady tone in the beauty), objects true to size, no object touching
   the frame edge, the shapes readable at phone width.

## Accept rows

- Every slot has its own camera and clay render, both editions.
- The text-safe box is empty in each; vertical lines are upright.
- Object names are stable and match the prompt's names.
- A loop, if any, is within the Web Developer's budget and has a poster
  from the same camera.
- No product mirrored for Arabic.

## Failure modes

- The subject centred, then the headline lands on it.
- The camera rotated to make room: the verticals lean.
- One wide render cropped for the phone.
- Blender used for a hero that is not a real object's exact shape.
- A grey clay layout copied into the picture model.

## Effort

A day for the scene and two slots; the loop and poster, half a day.
