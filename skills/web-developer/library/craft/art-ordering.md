# Art ordering: how the page gets real art

Verified: 2026-12-15

The 20 award-level sites in the [study set](study-set.md) look as they
do because of their art: illustration, film, photography, authored 3D,
sound. Code alone does not make that. Read this before the first
section of any page that needs a picture, a loop, a texture, a model
or a sound, and again whenever a slot is still empty.

## The rule

Placeholder art is banned (owner, 4iy): no CSS or SVG blobs, arches,
suns, waves, grey boxes or label-only tiles standing in for a picture.
A slot that needs art gets one of four things, in this order:

1. art you ordered with your own tools (below);
2. a file the client supplied, with its licence;
3. an honest empty state written in your report: "slot hero-image
   not filled: reason", with the page built so it still works;
4. nothing. The slot is removed from the design.

## Choose the route

- A photograph-grade picture, wide or phone crop: `media_make` act
  `make`; lands as png or webp.
- A short loop or a seamless texture: `media_make` act `make`; lands
  as mp4, webm or png.
- A modelled object, lit and rendered: the Blender starter and
  `media_render`; lands as png or mp4. Only where a real object must
  keep its exact shape; a website order's heroes come from the chosen
  concept picture, not from a Blender layout.
- A real object the visitor turns by hand: the Blender starter, glb
  export; lands as glb or gltf. Not a live scene built for the look.
- Clicks, whooshes, an ambient bed: Web Audio synthesis in code; no
  file.
- Recorded or composed sound: the sound designer, via the plan; ogg,
  mp3 or wav.
- A diagram, chart, icon, logo or words: HTML, SVG or the client's
  file; nothing is ordered.

A real person's likeness or a real brand's logo is never ordered:
use the client's own photograph or file (ask the account manager).
Generated art is called "made", never "photographed" (see
[GPU studio](gpu-studio.md), "Licence notes").

## Pictures, loops and textures: `media_make`

Everything here sits under your landing page build task, as
[GPU studio](gpu-studio.md) explains.

Generated pictures need a signed generation plan. For a web page that
plan is opened when the signed landing page spec declares
`piece-is-generated` on its first screen. If the spec lacks it, ask
the CRO specialist for a revised spec; do not order the pictures.

Which picture goes to which model, by case:

| Case | Setting | Model |
| --- | --- | --- |
| Photos, products, interiors | `need: site-imagery` | Nano Banana 3 |
| Hero and mood pictures | `need: site-imagery` | Nano Banana 3 |
| Pictures that carry words | `need: site-imagery` | Nano Banana 3 |
| People and faces | `need: people` | Nano Banana 3 |

Picture models are Nano Banana 3, Flux 3.1 and Muse Image 2, chosen
by kind (4zm); site pictures, whose layers are lifted out, go to Nano
Banana 3. If the adapter is off, the call is refused: report it.

1. List every art slot of the page first: name, size, wide and phone
   crop, light direction, palette, what sits over it. One list, all
   slots, before any call.
2. The generation specialist writes and signs the generation plan.
   Each site picture is an asset with the setting
   `need: site-imagery`; that setting sends it to Nano Banana 3, as
   does `need: people`. The site setting has no fallback: a plan that
   names another model for a site picture is refused. You do not
   write the plan. If a slot is missing from it, ask for an
   amended plan; never ask the tool for what the plan does not name.
3. Write each prompt with the rules in
   [GPU studio](gpu-studio.md), "Prompt rules for Nano Banana 3 site
   pictures": plain sentences, material, light, lens, palette from the
   client's brand, no words or logos in the picture.
4. Before the plan goes to the lead or the owner, run the picture plan
   through `check-picture-plan.mjs` and the
   generation specialist's `checklists/plan-review.md`; a failing plan
   is not sent.
5. Call `media_make` with `act: make`, one asset of the plan at a
   time, for your own piece only. Make the phone crop as its own
   asset, not a crop of the wide one.
6. Read the answer. A refusal names plan, money, attempt or route:
   report it and stop; do not split an ask to get round a limit.
7. The quality reviewer accepts or refuses each attempt; a redo needs
   its refusal and is limited to two attempts an asset.
8. A loop or texture is ordered the same way when the plan lists it.
   If the plan can only make stills, say so; never fake a loop with CSS
   or move a still with a filter to pass as film.

## Modelled 3D: Blender starter and `media_render`

Authored 3D is the one art kind only real files can give, so it is
also what decides the page's grade ([grading](study-set.md)).

1. Seed `templates/blender-products-starter` with `site_workspace`
   act `seed`; write one script per object as
   [Blender modelling](cap-blender-model.md) says.
2. Render stills with `media_render` route `shot`, mode `stills`
   first, then `draft`, then `final`. A render that is a film goes in
   as a muted looping video with a poster.
3. To get the glb itself, call `media_render` route `shot` with mode
   `model`: it exports an authored .glb, the way you make an
   agency-scale 3D asset. Then optimise it as
   [Blender export](cap-blender-export.md) says:
   meshopt, webp textures, a weight you wrote down. A model that
   turns on the page is a glb or gltf; a render is not one.
4. Keep the glb path: the build record's `grade.authored3d` names it
   (see "Honest grade" in the [study set](study-set.md)).

## Sound

- Default: synthesis in the browser. Clicks, whooshes and a soft bed
  come from Web Audio; the recipes are in
  [web audio](../m13/web-audio.md) and the
  [gallery sound example](../m13/example-gallery-sound.md). No file,
  no licence, no weight. The first screen stays silent; sound starts
  on a click and has a visible off switch.
- When the idea needs recorded or composed sound (a field recording,
  a music bed), ask for it through the generation plan: the sound
  designer makes it and the quality reviewer accepts it. Order it by
  the same steps as a picture. No outside sound library is added.
- A sound that cannot be switched off, or plays on load, fails the
  never list (M5).

## Bring each file into the site: `site_workspace` act `import`

An ordered file lives in the client's files, not in the workspace. It
reaches the site only by an import; never hotlink its stored reference.

```
{ act: "import", ref: <MarketingFileRef>, path: "public/art/hero-wide.webp" }
```

- `ref` is the file reference the tool answered with (a picture from
  `media_make`, a render from `media_render`, a supplied file).
- `path` is where it lands in the workspace. Use one folder
  (`public/art/`) and names that say the job: `hero-wide`,
  `hero-phone`, `bed-loop`. The path must keep the file's extension.
- The act copies the bytes. Allowed extensions: png jpg jpeg webp avif
  svg mp4 webm glb gltf bin ktx2 hdr exr ogg mp3 wav json. Anything
  else is refused: convert it first, or report it.
- Limits: 60 imports a task and 25 MB a file. Plan the page's art
  within them; an import that fails for size is a plan fault, not a
  retry.
- After each import, read the file's size, wire it into the page,
  write the alt text by hand, and run `site_check`. Judge the art
  in the layout at several widths, never alone.

## Check list before the art counts

- Every slot is a real picture, loop, model or sound, or a written
  empty state. No stand-in.
- Phone and wide versions exist; the phone one is served to phones.
- Weights are inside the page budget; loops are muted with a poster.
- Provenance (seed, licence, attempt) is kept with each file and the
  hand-over notes say "made", not "photographed".
- Models: the glb path is in `grade.authored3d`, or the grade stays
  "weekend".

## Failure it prevents

- A page of blobs and arches where the studied sites show illustration
  or film.
- A "3D" claim resting on a render or a CSS trick, not a model.
- A file that exists but never reaches the build, because it was
  hotlinked or never imported.
- Sound that autoplays, or a bed nobody can switch off.

## Phone version

Order the phone crop as its own asset, 3:4 or 9:16, lit and composed
for it. A loop gets a poster and is not loaded at all under reduced
motion or on a coarse pointer with a low tier ([performance
tier](3d-performance-tier.md)).

## Layered art from one picture (read 21 Dec 2026)

For a page with depth (parallax, text tucked behind a subject), split
one approved picture instead of ordering four. fal's Nano Banana 3
layer split returns 3 to 6 transparent layers on the full canvas, the
inpainted background first, in stacking order [S17631] (official);
Google names it layer decomposition, to be rearranged or animated
[S17630] (official). A reported walkthrough stacks such layers on
depth planes that scroll at different rates, with text placed behind
a subject, and says no hand masking is needed [S17635] (reported).

- Name every layer to be separated; an unnamed object stays in the
  background plate. Ask for hidden parts to be rebuilt, keep the
  source ratio, use `high` thinking [S17630] (official; S17631 same).
- Feed the layers to the layer-stack block (`web-blocks/layers.md`) at
  the same canvas size, one layer each, bottom to top. Words are never
  in a layer (4qg); the page sets them, between two layers if wanted.
- Concept pictures after payment (4rp) stay flat and fast. Split only
  the concept the client picks, at build time: it is one more call.
- Check: stack the layers and compare with the source; shadows may be
  lost on restacking [S17632] (reported), and a shifted or enlarged
  cutout is a fail [S17630] (official).
- The real product must stay the real product: relight, upscale and
  re-angle, never misrepresent it [S17635] (reported).
