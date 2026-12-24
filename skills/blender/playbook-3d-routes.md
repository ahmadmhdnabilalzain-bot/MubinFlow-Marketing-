# Playbook: 3D routes (turntable, jewellery macro, tower reveal)

Verified: 2026-12-10 (Blender 5.3.1, bpy; stand-in models, no client

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

work).

Read for: a product turned on a plinth, a jewellery close-up where the
stone count must be exact, or a tower reveal with sky, sun and an Arabic
title. The three templates are in `packages/edit/src/blender-tpl-*.ts`;
each turns a brief into checked job data, then runs one script in
`packages/edit/engines/blender/tpl_*.py`. Product truth, claims and
fonts go through [compliance](../compliance/SKILL.md).

Fits: a client's model shown whole, turned, in macro or in a tower
reveal. Does not fit: no model (ask for one or a scan), or a shot a
photograph and compositing already give.

Client pieces: the object comes from a generated, scanned or supplied
model (SKILL.md principle 12, `LEDGER.md` 5bd). Shapes built by script
here are for tests and camera plans only.

## Trigger

A client, scanned or generated model (GLB, OBJ, FBX);
the brand colour sheet; for jewellery the stone count and setting; for a
tower the developer's model, the title in Arabic and the
brand font file. Delivery size is the platform size. No 4K film is asked,
enlarged or exported (5ay): the job refuses anything over 1080p.

## Engine today

- The templates run Cycles on CPU or GPU. EEVEE needs a graphics
  library (a GPU, or Mesa in software: eevee-and-layer-settings.md);
  with neither the template says so and stops.
- A render is a still set (`stills`) or the whole film (mp4 from
  Blender's own encoder); the sequence is then cut and finished by the
  usual engine ([three-d-compositor-handoffs.md](
  three-d-compositor-handoffs.md)).
- Nothing here is a draft: the size and samples in the job are the
  delivery ones unless the job says otherwise.

## Steps

1. **Pick the template and refuse early.** `turntableJob`, `gemsJob` and
   `towerJob` return refusals before Blender starts: odd size, a size over
   1080p, a turn outside 6 to 14 s, a side picture or no model (5bd),
   no Arabic title picture. Done when the job
   data is accepted.
2. **Turntable.** Give a client, scanned or generated model. A side
   picture is refused: lathing it would draw the object in code (5bd).
   No model: ask the client for one or a scan, or give the piece to
   the picture seat as a generated film. One whole turn over a whole
   number of frames (`seconds x fps`); the last frame is the one before
   the first, so it loops. 8 to 12 s for a hero.
3. **Jewellery macro.** Give the client's ring or stone model
   (`model`): it is turned in macro and its stones are its own, so
   count them on the frame against the brief. Without a model
   `gemsJob` refuses: a band and stones built from shapes are drawn in
   code (5bd). What the test scene (`tpl_gems.py`) does, for a camera
   plan or a supplied model's materials: it counts by ray the stones
   the lens sees; stones are glass at index 2.42 with dispersion (Abbe
   55), with a world dark to the lens and a lit dome to everything
   else to refract; clip start is 5 mm, because the default 0.1 m cuts
   a ring held 0.1 m away; f/16 or smaller keeps the row sharp.
4. **Tower reveal.** Give the model; the stand-in stack of floors is
   refused (5bd). It is shown whole. The camera climbs and turns, set
   from `floors` x `floorHeightM`, so make those match the model's
   height; the sky is the multiple
   scattering sky with a sun that sets shadow direction and warmth. The
   Arabic title is a picture made by Pillow with raqm (HarfBuzz) from the
   client's font by `makeTitle`, laid on a plane in front of the camera
   and faded in between 72% and 88% of the film. Never Blender's own text
   for Arabic ([three-d-arabic-text.md](three-d-arabic-text.md)).
5. **Three test frames at delivery size**, then the film; check each in
   the order of the gate below.
6. **Hand the frames or mp4 on** to the film editor; colour stays
   Khronos PBR Neutral for products (brand colour), AgX for the sky shot.

## Decision points

- **No model**: the picture route is refused (5bd), for a draft too.
  Ask for a model or a scan, or make a generated film.
- **Stones fewer or more than the brief**: change the brief, never the
  render. A different count is a different product.
- **Sparkle**: a dark room makes glass invisible. Light the dome, not
  the stones; add dispersion only for gems and thick glass.
- **Engine**: Cycles for glass, gems, sky and shadows; EEVEE only on a
  GPU machine, for previews and matte work.
- **Tower**: the model is shown whole, with no floor reveal; say so in
  the storyboard.

## Quality gate

The render sits inside the delivery size; the turn closes (frame 1 and
frame N+1 are the same pose); the stone count read from the report
equals the brief and a viewer counts the same on the frame; the title is
Arabic, joined, reads right to left and has its marks; the brand colour
sampled on the product is within tolerance. Shine, taste and whether the
shape is the product are `viewer-or-check`. Frames are checked with a
viewer model against this gate; a verdict from a model is evidence, not
approval.

## Output

A frame set or an mp4 per shot, the job file, the report (stone count,
frame positions of each stone, Blender version) and the check notes. Renders
are not committed.

## Failure modes

- Frames washed out: key light too high; area watts count by size, so
  start near 14 W for a 0.5 m box at 0.7 m and read the histogram.
- A ring that is half missing: camera clip start. Set it below the
  nearest object.
- Black stand-in text on a bright floor: the fade multiplies alpha, not
  strength; check frame 1.
- EEVEE refuses on a box with no graphics library (`libEGL` in the
  log): switch to Cycles, install Mesa, or move to a GPU machine.


## Effort

Turntable of a model: 2 to 4 GPU minutes for 8 s at delivery size. A
macro still at 128 samples took about 1 minute on 4 CPU cores. A tower
reveal still took about 25 s at 24 samples (CPU). Time the job from the
proof run; the price is the catalogue's, never set here (4qq).

## Choosing

Deepened 2026-12-14; the engine measurements are in
cycles-settings.md.

- A client model exists: build from it (GLB, OBJ, FBX). None
  exists: ask for it or a scan; never the refused picture route (5bd).
- Glass, gems, a skyline: Cycles; not EEVEE, whose screen-space
  effects miss what is off screen.
- A tower with a supplied model: show it whole; not an invented
  floor reveal.
- A different stone count or product shape from the brief: change
  the brief with the client; never the render.
- Near alternative: a packshot photograph plus compositing, when
  the product exists and 3D adds nothing the buyer needs.
