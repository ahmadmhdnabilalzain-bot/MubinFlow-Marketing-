# Playbook: Blender builds the scene, the picture model renders it

Verified: 2026-12-16

## Trigger

A picture or film where shape, camera or layout must hold, and the look
is the model's job. Not the route for a website's hero or section
pictures: the picture model makes those directly from the chosen concept
(`LEDGER.md` 4kp); a website uses this route only for a real object that
must keep its exact shape. Blender owns the
shape, the camera and the layout; Nano Banana 3 (pictures) or a film
model owns the look, taking the Blender passes as references.

## Inputs

The chosen concept picture (the style reference), the brief, the real
camera and lens from the shot row, the product file or measurements,
the signed `production-plan`. Maker facts:
[Nano Banana 3](../frameworks/makers-picture-nano-banana.md) and
`docs/benchmarks/makers/picture-nano-banana-3.md` [S40203].

## Reused, not rewritten

- Lens by field of view: `skills/film-producer/playbooks/
  previs-and-storyboard.md` step 5.
- Reference roles: [reference roles](../frameworks/reference-roles.md).
- Prompt wording: [Nano Banana
  notes](../frameworks/makers-picture-nano-banana.md).
- Model choice and the film model: [choose the
  model](choose-the-model.md), [film from a still](film-from-a-still.md).
- Plan and money: [write the plan](write-the-generation-plan.md),
  [confirm before paid](confirm-before-paid.md).
- The passes: `packages/scene-kit/src/render/README.md`. The GPU
  studio: `skills/web-developer/library/craft/gpu-studio.md` (the
  `skills/blender` pack has no `library/craft` pages).

## Choosing

Use this route when any one holds:

- the layout, camera angle or product shape must hold exactly;
- a set of pictures must match each other (one product at several
  angles, one room from several sides);
- a film's shots must share one geography.

Do not use it for one loose mood picture: a prompt alone is cheaper
and the scene build is wasted work [judgment]. A real product that
exists as a photograph is still composited or sent as a reference
([composite or generate](composite-or-generate.md)); Blender here
builds the set and stand-in shapes, not a claim about the real item.

## Steps

### 1. Build the scene in Blender

1. Take the lens and sensor from the shot row and convert to a
   vertical field of view (`previs-and-storyboard.md` step 5: 24 mm is
   32.5 degrees, 35 mm 22.6, 50 mm 15.9, 85 mm 9.4 on Super 35).
   Done when the spec holds `camera.fovDeg` as a number.
2. Set the canvas to a ratio Nano Banana 3 lists (1:1, 2:3, 3:2, 3:4,
   4:3, 4:5, 5:4, 9:16, 16:9, 21:9 and the extremes) [S40203]. The
   model's output follows the input picture's shape, so a canvas off
   that list is refused by the adapter. Done when
   `pickNb3Size(width, height)` in `google-current-image.ts` returns
   a ratio.
3. Model the shapes true to size: product from its measurements or
   file, set from the brief, the camera where the final camera will
   be. Grey (clay) materials are enough; give each object its own id
   so each gets a mask. Done when every object the prompt will name
   has an id.
4. Lights are rough: one key and soft fill, so shapes read. The look
   comes later from the model, not from the scene.

### 2. Render the passes (free of model calls)

`renderScene` in `packages/scene-kit` takes a scene spec and writes,
per view, pixel-aligned files: `<label>.png` (beauty, RGBA),
`<label>_depth.png` (16-bit grey, 0 near, 1 far, range in
`manifest.json`), `<label>_normal.png` (world normals, n x 0.5 + 0.5),
`<label>_mask.png` (object ids) and one `<label>_mask_<id>.png` per
object. Depth and masks are drawn through a flat material override,
so they line up with the beauty render pixel for pixel.

1. Ask for `passes: ["beauty", "depth", "mask"]`; add normals when a
   surface direction matters (curved glass, fabric folds).
2. Views: `packshotSet` for the usual angles (front, three quarter,
   left, right, back, top, low angle, detail), `turntable` for a spin,
   a `pose` view for one fixed camera. Done when the manifest lists
   one row per view the plan names.
3. Where it runs: `renderSceneRemote(spec, outDir, { endpointId,
   key })` in `packages/scene-kit` sends the scene to our GPU studio
   as a `blender` job and writes the same files and `manifest.json`
   as a local `renderScene` (no local Blender needed). It refuses
   model files and hdri backgrounds, and a failed job fails with the
   studio's words. The `media_render` route `shot` is the route for
   a build task; it is not this runner. The passes cost no model
   call and count nothing against the picture cap. The worker's
   seconds belong to the studio's own GPU cap, which the gpu-studio
   page's budget section describes.
4. A render comes back as JSON under 10 MB; keep stills at delivery
   size, never very large (same page).

### 3. Render the look with Nano Banana 3

Call: Nano Banana 3 through fal (4qi). The limits below were read in
`packages/media-gen/src/google-current-image.ts`; check each on the fal
model before relying on it. Up to 14 references in all (the page: up to
10 objects and 4 characters); the adapter refuses more. Each reference
adds an input allowance to the estimate, so send what the shot needs
and no more [S40203].

Which pass is which reference (a role means nothing to the model unless
the prompt says it, so number them in the prompt):

| Ref | File | Role in the prompt |
|---|---|---|
| 1 | clay beauty | the layout and the camera: keep them |
| 2 | depth | the distances: nearer and farther stay as drawn |
| 3 | normals (if any) | the surface directions |
| 4 | object ids | which region is which object |
| 5 | concept picture | the style: material, light, finish |
| 6+ | real product photos | the product's appearance, one per view |

Whether the model reads a supplied depth or normal picture as
geometry is not found on the pages (they list depth and normals as
things it can make); so ref 1 carries the layout, refs 2 to 4 are
extra guidance, and a small test shows whether they help
[unverified]. Drop a ref that does not change the result.

Prompt wording, positive only (the page advises it: "an empty street",
not "no cars"): name the refs in order and say what to keep and what
to change. Write it through the [prompt method](
../frameworks/prompt-method.md), not copied from here. The shape:

> Image 1 is the clay layout: keep every shape, the camera angle and
> the framing exactly. Image 2 is its depth: nearer things stay
> nearer. Image 5 is the style: take its materials, light and
> finish. Render the layout as the finished picture: the bottle in
> frosted glass with a brushed brass cap, soft window light from the
> left, a pale stone counter, a shallow depth of field.

No words, logos or Arabic are asked of the model
([rule](../frameworks/arabic-in-images.md)). Thinking level, background
and ratio: see
"What the adapter does today".

### 4. Check it still lines up (drift)

1. Overlay the object mask outline on the result at 100 per cent.
2. Pass when each object's edge sits on its mask edge, with no object
   moved, resized or dropped; near-misses of a few pixels at 1K are
   allowed [judgment]. The camera and framing equal the clay beauty.
3. Drift is a fail. Re-run once as a hard-mask edit (the page's
   hard-mask edit, v1beta): base picture the clay beauty, mask a
   same-size binary PNG, white where the model may change pixels and
   black where they are kept. Edits stay inside the white, so a
   silhouette cannot leave its mask. Threshold the object mask first
   if it is not strictly black and white.
4. The re-run is the second and last attempt (`LEDGER.md` 4k). A
   third is never made: change the shot or the layout.

### 5. Layers

Two ways, said plainly by what the code can do today.

- Cut the layers yourself from the object masks (our masks line up
  with the passes, and the result is checked against them in step 4).
  Each object's mask cuts its pixels from the result onto a
  full-canvas PNG; the background fills the rest; 3 to 6 layers
  [judgment]. No model call. The hidden area behind a cut object is
  not filled: say so, or ask the model for the layer split.
- Ask the model: the page says it splits a flat picture into 3 to 6
  full-canvas layers with the hidden background filled in, and that
  the API gives a layered SVG with live text [S40203]. See the
  adapter limits next, then [layered poster](layered-poster.md).

### 6. Films

1. Build the camera move in Blender (a `pose` view per key frame, or
   an orbit or spiral) and render clay frames. The start and end
   frames go through step 3 and 4 as stills; they are the accepted
   stills, the first and last frame of the shot.
2. Pick the film model by [choose the model](choose-the-model.md); run
   it as [film from a still](film-from-a-still.md): start still, end
   still on one ratio (`end_image_url`), or the clay clip as the
   reference clip where the model takes one.
3. Keep shots short, 2 to 3 seconds a beat and at least 4 seconds a
   shot as that playbook says. One geography across shots means one
   Blender set, a new camera per shot, and the same style reference
   in every start still.

## What the adapter does today

Read from `google-current-image.ts` on 2026-12-16. Never promise more.

- The request carries `thinking` (minimal, medium, high), `background`
  (auto, transparent, opaque), `task` (`upscale`, `svg_layering`,
  `layer_split`) and `layers`; `generate` passes them. Without
  `thinking` the body still sends "minimal" (the page default is
  medium): ask for `high` on a layer split. A transparent picture is
  png only. An option the pages do not give for a task is refused with
  its reason, never dropped: no thinking or background on an upscale,
  no background on a layered SVG.
- Masked edit: a reference with role `mask` is the hard mask (png, one
  only, 2K at most, no `task` with it). The base is the reference with
  role `base`, else the first other picture, and is the only one
  tagged `base_image`; further pictures go as untagged references, as
  the Cloud page states. The sheet cannot yet name the `base` role
  (`refs.ts`, `sheet.ts`): put the base first.
- Layer split: `task` `layer_split`, `layers` 3 to 6, one source
  picture, png, words that name each layer, background unset or auto,
  a call time limit of 300000 ms. There is no task field on the wire:
  the page makes it a request of words. The answer's pictures all come
  back, in order (layer 0, the inpainted background, first), each with
  its mime type, in `made.images` beside the usual first picture; the
  estimate counts one picture a layer. Storing every layer is the
  caller's work: the store path keeps only the first picture today.
- Layered SVG: `task` `svg_layering` with `layers` (the raster layers
  asked, each billed as a picture), words alone, 1K or 2K, call time
  limit 300000 ms; the answer is the svg then its png preview. With a
  reference picture it is refused: the Interactions spelling is not
  found (the Cloud page shows it for generateContent only), so a
  layered SVG of a Blender-referenced picture is not possible; do not
  promise it.
- Upscale: `task` `upscale`, 1 to 14 pictures, no words, no ratio, 2K
  or above; one picture back per input, each counted in the estimate.
- A larger still only when print needs it, with a call time limit of
  300000 ms; 8K is never picked by the adapter.
- Every picture carries a SynthID watermark. The announcement also
  names C2PA content credentials on the Interactions API [S40203]; do
  not strip either.

## Cost

Every Nano Banana 3 call, including the hard-mask re-run, is a
generated picture: it counts against the picture cap of the order and sits in
the plan's estimate and attempts ([write the
plan](write-the-generation-plan.md)). Each asset carries its `confirmed` setting
before a paid call ([confirm before paid](confirm-before-paid.md)). One scene,
many views, is cheaper in model calls than many separate prompts only if every
view passes the drift check at the first attempt [judgment]. The Blender passes
cost no model call.

## Accept rows

- Every object in the mask set is present, on its mask edge, at the
  same size; the camera and framing equal the clay beauty.
- The look comes from the style reference, and the brand colours
  match the sheet.
- No lettering, logo or Arabic came from the model.
- A set of pictures: the same lens feel, light direction and
  materials in every view; a page match: the picture overlays the
  live 3D page's frame.
- Film: each start and end still passed the drift check.

## Failure modes

- A canvas on no listed ratio: the adapter refuses it.
- Sending every pass as a reference "to be safe": cost up, result no
  better; test each.
- Prompt written as "do not change the layout": a negative; say what
  stays.
- Trusting the preview: overlay the mask, do not eyeball.
- Promising a layered SVG from references: the adapter refuses it.

## Effort

A scene build of an hour or two a set, passes minutes on the GPU, one
model call a view, and ten minutes a view to check drift [judgment].
