# Grain, sharpness and colour match

Verified: 2026-12-06

## When to use

The last step of any insert: after place, track and light, make it the
same material as the plate. Not the grade: the film's look is the
grade pass's.

## Grain and noise

- Footage has noise and often grain; a render or a photograph cut-out
  is cleaner than the plate. A clean insert in a grainy plate looks
  pasted. Film grain is a texture of the image itself [S9]; in digital
  footage it is sensor noise.
- Method: measure the plate's noise in a flat area (standard
  deviation of luma over a 32 px patch on a plain wall), then add noise
  to the insert to match within 20 per cent. Starting range 1 to 3 per
  cent of full scale. [judgment]
- Grain is a layer over the frame, not a texture on the object. Make
  it fresh on every frame, at the insert's pixels, and never move,
  track or scale it with the insert. Add it after all other steps on
  the insert only; a whole-frame pass is for a shot rebuilt from clean
  layers, since it would double-count the plate's own grain.
- A retimed plate holds or blends its grain with its frames: put the
  insert's grain at the output frame rate, or a slowed plate shows
  frozen grain beside live grain. [judgment]
- Denoising a plate before an insert is placed is allowed only to repair
  a fault (repair playbook); strong denoise makes the insert stand out
  as the one thing with texture.

## Sharpness

- Compare the 10 to 90 per cent edge width of the insert with that
  of a plate object at the same depth; match within 0.5 px at a frame
  1080 px wide (a 1080 x 1920 vertical). [judgment]
- Add 0.3 to 0.6 px blur to a crisp insert on a soft plate. [judgment]
- Never sharpen to match; sharpening brings halos.
- An insert that looks like a toy: measure the plate's blur first, see
  [when the insert looks like a miniature](
  perspective-scale-and-lens.md).
- An enlarged plate is softer than its size suggests; match to what is
  seen after the enlargement.

## Sharpening halo: how wide, and what to set

Read when a designer sharpened an enlarged still and an edge glows.
An unsharp mask adds amount times (original minus blurred) to the
picture [S57]. Treat the radius as the blur's sigma (tools differ:
GIMP says radius is how many pixels either side of an edge change
[S57]; test yours on a step chart). On a step edge:

- Peak overshoot beside the edge = amount x step height / 2. Radius
  6 px, amount 150 per cent, a dark bottle (0.1) on a pale ground
  (0.9): 1.5 x 0.8 / 2 = 0.6 of the range, so the bright side clips.
- Width of the halo, taken as the band still more than 2 codes of 255
  over the true level: about 2 to 2.5 x the radius on each side, so
  12 to 15 px for radius 6; 1.9 x at amount 50 per cent on a
  half-height step (arithmetic, [judgment]).
- So the width follows the radius and the height follows the amount.
  A bigger enlargement needs a smaller radius at the final size.

Set radius 1 px or less at final size and amount 60 per cent or less,
or no sharpening; then read the 2 px band beside the edge on black,
grey and white grounds (matte-quality): within 6 levels of the plate
[judgment]. Tell the designer: the halo is the filter, not the
photograph; resize first, sharpen last and once, and keep the
unsharpened original.

## Colour

- **Black and white points**: the insert's blacks within 3 per cent of
  the plate's blacks; whites no brighter than the plate's.
- **Neutral**: grey patches in the insert within 4 levels of the plate's
  neutral in each channel. [judgment]
- **Saturation**: the insert's saturation within 10 per cent of the
  nearest plate object of the same kind; a pack may be more saturated
  than the room (it is the subject), but not by more than 15 per cent
  unless the grade does it. [judgment]
- **Product colour truth**: where a product's own colour is the claim
  (a coffee label green, a uniform), the colour is held to the brand
  reference within the tolerance the brand sheet sets; the match to the
  plate moves light, not hue. To test it, estimate the plate's light
  colour from a neutral (the pack's white, a grey wall), divide it
  out of the product's colour patch, and measure the CIELAB colour
  difference (delta E 2000) against the supplied photograph or brand
  value. Starting limit 3, where delta E 1 is the design unit of a
  just noticeable difference [S32]. [judgment] A warm lamp makes a
  green label read olive: that is the light and passes; a green that
  has gone olive after the light is divided out fails.
- A composite corrects with a simple, recorded transform; a grade
  can be written as ASC CDL: slope, offset and power per channel, and
  saturation, with `out = (in x slope + offset) ^ power` [S8]. Give the
  numbers in the pass so the grade pass can place them.

## Bit depth and banding

Smooth gradients (a wall, a sky, a blurred backdrop) show steps if the
chain is 8 bit [S14]. Work at 10 bits or more where the tools allow,
and add 0.5 to 1 per cent noise before the final encode: dither is
noise applied on purpose to randomise the step error and hide bands
[S15].

## Tests

- Patch statistics on the same flat area before and after: noise,
  black point, neutral.
- A 100 per cent crop of the insert's edge beside a plate edge.
- Full-reference comparison of the plate region outside the insert
  before and after your work: it must be unchanged (structural
  similarity near 1.0 [S17]). A change means the match touched what it
  should not.

## When the standard move is wrong

- Grain addition on a plate that will be heavily compressed by the
  platform: grain costs bitrate and the encoder smears it; use the
  lowest amount that still matches, and check the delivery profile.
- A product shot in an art-directed, clean look (a clinic, a luxury
  brand) may have no visible grain: match the cleanliness, not an
  idea of film.

## Failure modes

- A pack with a perfect colour match and no grain.
- Added noise that moves with the object, not the frame (the grain is
  glued to the insert): grain is a layer over the frame.
- Dither added and then removed by a denoise.
- Frozen grain on a slowed shot.
