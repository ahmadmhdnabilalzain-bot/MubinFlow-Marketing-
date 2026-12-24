# Playbook: 3D routes (turntable, jewellery macro, tower reveal)

Verified: 2026-12-10 (Blender 5.3.1, bpy; stand-in models, no client
work).

Read for: a product turned on a plinth, a jewellery close-up where the
stone count must be exact, or a tower reveal with sky, sun and an Arabic
title. The three templates are in `packages/edit/src/blender-tpl-*.ts`;
each turns a brief into checked job data, then runs one script in
`packages/edit/engines/blender/tpl_*.py`. Product truth, claims and
fonts go through [compliance](../compliance/SKILL.md).

Client pieces: the object comes from a generated, scanned or supplied
model (SKILL.md principle 12, `LEDGER.md` 5bd). Shapes built by script
here are for tests and camera plans only.

## Trigger

A client, scanned or generated model (GLB, OBJ, FBX);
the brand colour sheet; for jewellery the stone count and setting; for a
tower the developer's model or elevations, the title in Arabic and the
brand font file. Delivery size is the platform size. No 4K film is asked,
enlarged or exported (5ay); `allow4k` stays unset.

## Engine today

- The templates run Cycles on CPU or GPU. EEVEE needs a GPU: on a
  machine without one the template says so and stops.
- A render is a still set (`stills`) or the whole film (mp4 from
  Blender's own encoder); the sequence is then cut and finished by the
  usual engine ([three-d-compositor-handoffs.md](
  three-d-compositor-handoffs.md)).
- Nothing here is a draft: the size and samples in the job are the
  delivery ones unless the job says otherwise.

## Steps

1. **Pick the template and refuse early.** `turntableJob`, `gemsJob` and
   `towerJob` return refusals before Blender starts: odd size, 4K not
   asked for, a turn under 6 s, no height for a picture, stones that
   cannot sit on the arc, no Arabic title picture. Done when the job
   data is accepted.
2. **Turntable.** Give a model or one side picture on a plain or
   transparent ground, plus the real height in metres. A picture is
   lathed: radius and colour per row, so it makes bottles, cans, jars
   and caps. It is a stand-in shape, never the exact product; tell the
   client, and ask for the model or a scan where shape is the sale.
   One whole turn over a whole number of frames (`seconds x fps`); the
   last frame is the one before the first, so it loops. 8 to 12 s for a
   hero.
3. **Jewellery macro.** Give the stone count, stone radius, the arc the
   stones span and the lens. The job refuses a count that does not fit
   without touching (gap under 2.15 radii). The scene then counts the
   stones the lens can see: a ray from the camera to each stone, and the
   stone must fall inside the frame. The run stops, with the count it
   found, if that is not the brief. Stones are glass at index 2.42 with
   dispersion (Abbe 55); they need something to refract, so the world is
   dark to the lens and a lit dome to everything else. Camera clip start
   is set to 5 mm, because the default 0.1 m cuts a ring held 0.1 m
   away. Depth of field at f/16 keeps the row sharp.
4. **Tower reveal.** Give the model, or take the stand-in (a twisted
   stack of floors). Floors grow in from the base over the first 62% of
   the film; the camera climbs and turns; the sky is the multiple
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

- **Model or picture**: a client model always wins. The picture route is
  for a draft the client approves, or for round products only.
- **Stones fewer or more than the brief**: change the brief, never the
  render. A different count is a different product.
- **Sparkle**: a dark room makes glass invisible. Light the dome, not
  the stones; add dispersion only for gems and thick glass.
- **Engine**: Cycles for glass, gems, sky and shadows; EEVEE only on a
  GPU machine, for previews and matte work.
- **Tower model supplied**: shown whole, no floor reveal; say so in the
  storyboard.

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
- EEVEE refuses on a CPU-only box: switch to Cycles or move to a GPU
  machine (`libEGL` in the log).
- A picture lathe upside down: Blender pixel rows run from the bottom.

## Effort

Turntable of a model: 2 to 4 GPU minutes for 8 s at delivery size. A
macro still at 128 samples took about 1 minute on 4 CPU cores. A tower
reveal still took about 25 s at 24 samples (CPU). Quote from the proof
run before promising a price.

## Choosing

Deepened 2026-12-14; the engine measurements are in
cycles-settings.md.

- A client model exists: build from it (GLB, OBJ, FBX); not the
  picture route, which is for round products and drafts.
- Glass, gems, a skyline: Cycles; not EEVEE, whose screen-space
  effects miss what is off screen.
- A tower with a supplied model: show it whole; not an invented
  floor reveal.
- A different stone count or product shape from the brief: change
  the brief with the client; never the render.
- Near alternative: a packshot photograph plus compositing, when
  the product exists and 3D adds nothing the buyer needs.
