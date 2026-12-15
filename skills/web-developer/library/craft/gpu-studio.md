# GPU studio: generated photography and Blender renders

Verified: 2026-12-15

Site pictures go first to GPT Image 2.6 (people on Nano Banana 3), as
[Art ordering](art-ordering.md) says. The Z-Image model of this page
is the fallback, used only when the first adapter is not connected
and the plan lists it.

When you need a real photograph-grade picture or a real 3D render for
a page, read "Choose the tool", then the section of the tool you
chose. You never see a key, an endpoint or a GPU: you ask for assets
and shots with your own tools, and the host runs them on our GPU
worker.

## Technique

Photography comes from `media_make` against a signed generation plan.
3D comes from `media_render` with route `shot`. The host picks the
model and the engine, checks the plan's money and attempts first, and
keeps every attempt. Your work is the brief, the prompt and the
review.

## Choose the tool

- A product, food, interior or editorial scene that looks
  photographed: `media_make`, an image asset.
- A hero object that turns, pours, refracts or sits in a lit studio:
  `media_render`, route `shot`.
- Live scroll-driven 3D in the browser: neither, use WebGL (see the 3D
  recipes).
- A diagram, chart, logo, icon or any words: neither. Use HTML, an
  SVG you can justify as a diagram, or the client's own file.
- A real person's likeness or a real brand's logo: neither; ask the
  owner.

Hand-drawn placeholder art is banned in every lab, recipe and build
(owner, 4iy): no CSS or SVG blobs, arches, suns, waves, or label-only
tiles standing in for a picture. If a slot needs a picture and
neither tool can make it, say so in your report; do not draw
something to fill it.

## Generated photography with `media_make`

The real path, step by step:

1. The operator has configured the GPU studio for this platform. If it
   is not configured, `media_make` for a site picture is refused in
   words and nothing is spent: say so in your report and ask for the
   picture to be supplied, never draw a stand-in.
2. A signed generation plan exists for your piece. Today the
   generation specialist writes and signs it, and it lists each site
   picture as an asset of kind `picture` with the setting
   `need: site-imagery` (that setting sends it to GPT Image 2.6; with
   people, `need: people` sends it to Nano Banana 3; the studio model
   is only the fallback, and the plan must list its model for the
   fallback to be allowed). You do not write the plan yourself.
3. Inside your landing page build task, call `media_make` with
   `act: make` for an asset of that plan, for your own piece only. You
   never judge: the quality reviewer judges each attempt.
4. Read the answer. A refusal names its reason: plan, money, attempt
   or route. Report it; do not work round it.
5. The attempt is kept and looked at by the viewer; a redo needs the
   reviewer's refusal first and is limited to two attempts an asset.

If the plan has no site picture you need, ask for the plan to be
amended; do not ask the tool for something the plan does not name.

Draft at 1024 px. The worker rounds sizes to multiples of 16 and
makes pictures from 256 to 2048 px a side [S39655].

The fallback model is Z-Image-Turbo (apache-2.0): bf16, 9 steps, guidance 0.
Guidance 0 means a negative prompt does nothing, so say what you want
and leave out what you do not [S39655].

### Prompt rules for GPT Image 2.6 site pictures

- Write plain sentences, English: subject, material, light, lens,
  setting, colour, mood. No keyword lists, no quality tags.
- Say the material and what the object rests on, the light as a
  photographer would, and the lens and distance.
- Name the palette in two or three colours from the client's brand.
- No words, numbers, logos or signs in the picture: copy lives in
  HTML. UAE only; people are anonymous and modestly dressed, and a
  site picture with people uses `need: people`.
- The phone crop is its own asset in the plan, composed and lit for a
  3:4 or 9:16 frame, never a crop of the wide one.
- Judge the result at full size against the reference you were given.
  This section sets no price and no limit: the plan's money and
  attempts are the host's.

### Prompt rules for the fallback, Z-Image, photoreal pictures

- Write plain sentences, English, 60 to 150 words: subject, material,
  light, lens, setting, colour, mood, in that order.
- Say the object's real material: brushed aluminium, matte ceramic,
  cold-pressed glass, linen. Say what it rests on.
- Say the light as a photographer would: one large soft window from
  the left, a low warm rim from behind, 5600 K, a long soft shadow.
- Say the lens and the distance: 85 mm, shallow depth of field, eye
  level, a tight crop with room for the headline on the right.
- Say the palette in two or three colours that already live in the
  client's brand.
- No quality tags ("masterpiece", "8k"): they add nothing. No words,
  numbers, logos or signs in the picture: the model can draw letters
  [S39655], but copy lives in HTML, where it stays live, correct and
  translatable.
- UAE only: nothing that places the picture in another country, no
  other country's landmarks, signage or dress code. People, if the
  brief needs any, are anonymous and modestly dressed. No real
  person's likeness.
- Reuse the seed when you refine one picture; change it for a new
  take.
- Judge the result at full size against the reference you were given.
  Plastic skin, melted hands, warped edges, a floating object and a
  grey cast are refusals, not "good enough".

## Blender with `media_render`

Inside a landing page build task you may render the `shot` route
only; scenes and compositions belong to the video and design makers.

Ask for route `shot` with your shot source, mode `stills` first (one
frame each at the times you name), then `draft`, then `final`. You do
not choose the engine: the host's setting sends a shot to Three.js or
to Blender on the GPU worker, and the shot schema is the same for
both. Blender gives true glass, refraction and soft light that
Three.js only imitates, so say in your report when a shot needs it.
Blender runs on the GPU worker only when the operator has turned that
on; otherwise the same shot renders on Three.js.
A frame is rendered as one job; the answer travels as JSON and must
stay under Runpod's 10 MB `/run` limit [S39651], so a still is a PNG
of a normal size, never a very large one.

## Where outputs go in a build

Both tools store files with a provenance record. Put the files in the
site with `site_workspace`, then check the page with `site_check` and
look at it at several widths with `widths` on `web_capture` or
`site_look`; judge the picture in the layout, not alone. Use the file
as the page's asset: export a WebP at the sizes the layout needs (a
phone one and a wide one), keep the original, and write the alt text
by hand. Do not hotlink the stored reference. A render that is a
film goes in as a muted looping video with a poster, as the 3D
recipes say.

## Budget

- Every call has a price known before it is made. The plan's money
  and attempt limits are the host's: when a call is refused for money,
  stop and report it; do not split a picture into smaller asks to get
  round the limit.
- A picture costs the seconds the worker ran, at a per-second GPU
  rate. Cold start is billed too and a model download during cold
  start is billed [S39652]. So: plan all pictures of a page in one
  pass, make them back to back, and do not leave a half-finished
  plan open overnight.
- The GPU rate used for the estimate is the page's figure for the
  24 GB class [S39653]; it is a list price, not a quote.
- The weights and Blender live on a network volume, which costs about
  0.07 USD per GB per month while it exists [S39654]. That is the
  owner's decision; you never create or delete one.

## Licence notes

- Z-Image-Turbo output is apache-2.0 [S39655]. The provenance record
  of each picture carries the licence and the seed. Keep both with
  the file.
- Blender 5.3.1 is the renderer [S39656]. Blender is GPL software;
  whether that covers images it renders is not verified here
  [unverified]. Check with the lead before a client delivery.
- Nothing is delivered as "photographed": a generated picture is made,
  and the provenance record says so. Keep that wording in any client
  note.

## Failure it prevents

- A page that uses hand-drawn blobs where a picture belongs.
- A picture whose lettering is wrong in the one place a client will
  look.
- A spend that nobody planned: a redo loop, or a plan left open.
- A key or endpoint pasted into a brief or a build.

## Phone version

Ask for the phone crop as its own asset in the plan, not a crop of
the wide one: a 3:4 or 9:16 frame lit and composed for it. Serve the
smaller file to the phone and keep the wide one for desktop.

## Sources

[S39650] Runpod send requests. [S39651] Runpod handler payload limits.
[S39652] Runpod Serverless pricing. [S39653] Runpod pricing page.
[S39654] Runpod network volumes. [S39655] Z-Image-Turbo model card.
[S39656] Blender 5.3.1 release. [S39657] diffusers 0.43.0.
