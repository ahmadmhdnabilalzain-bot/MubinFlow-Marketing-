# Dust, scratches, banding and flicker: the repair order

Verified: 2026-12-14

When you need X, read from the line of Y:
- White specks or a hair on a frame: "Dust and dirt".
- Steps in a sky or a wall: "Banding".
- Brightness that pumps frame to frame: "Flicker".
- Which repair for which brief: "## Choosing".

## What it is

Four faults reach a compositor: dust and dirt (a few frames, small),
scratches (a line, often the same place for many frames), banding
(steps in a smooth gradient, from 8-bit or heavy compression) and
flicker (level changes frame to frame). Each has a different cure, and
the wrong cure adds a worse fault: a blur over dust, a denoise over
banding. `playbooks/repair-generated-faults.md` holds the generated
flicker case; this file holds the rest.

## Dust and dirt

Rule: use the neighbouring frames first, a spatial fill second.
Start: take the median of three frames (before, this, after) inside a
mask round the fault; only where the area moves too fast for that, paint
from the frame before or after, then inpaint.
Depart when: the camera or subject moves more than a few pixels between
frames (the median ghosts); then stabilise the patch by a track first.
Trap: a median over the whole frame; it removes noise and grain and
makes the repair patch look different from its surroundings. Mask it.
Ran here (OpenCV 5.1, synthetic 512 x 288 gradient, four white discs
3 px across on the middle of three frames): mean error inside the mask,
unrepaired 72.1 grey levels; temporal median 0.0; `cv2.inpaint`
(Telea, radius 3) 0.8. On a still plate the median does not exist and
inpaint is the tool; on moving film the median is exact only because
the synthetic plate did not move. Real film would sit between.

## Scratches

Rule: a vertical scratch is one column of the frame; find it by the
column mean against its neighbours; repair by the neighbouring columns
(a 1 to 3 px wide mask, filled from left and right) or by the frames
either side if the scratch moves from frame to frame.
Trap: auto-removal on a plate with real vertical detail (a door frame,
a stripe on a shirt): the tool eats it. Mask the zone; keep the detail.

## Banding

Rule: the cure for 8-bit banding is noise and more bits, not blur.
Banding is the quantisation of a smooth ramp; spreading the step with
dither hides it, and keeping the working space at half or float stops
it forming in the comp.
Start: work in half float; add grain (or 0.5 to 1 level of noise) before
the final 8-bit write; for a delivered 8-bit file with bands already in
it use the FFmpeg `deband` filter or `gradfun` and then check [S10807].
Depart when: the footage is going to a lossy encode; the encoder
re-creates bands. The FFmpeg manual says `gradfun` is "designed for
playback only" and must not be used before lossy compression, as the
compression loses the dither [S10807]. Add the noise after you
know the encode; test as `frameworks/phone-and-encode-test.md` says.
Trap: a deband range smaller than the band is wide does nothing visible.
Ran here (FFmpeg, a 1,920 px ramp from 0.20 to 0.30, 8-bit): the ramp
has only 26 levels, each band 75 px wide, 25 steps. Added noise of 0.7
level (before the round) gave 1,213 transitions with a mean run of 1.6 px:
the steps are gone as a visible edge. `deband` with range 16 left the
mean error against the ideal ramp at 0.256 level (was 0.250) and cut the
mean band to 16 px (113 steps); range 150 gave 6 px (313 steps). So
the filter turns hard steps into fine ones; it does not make a true
gradient. `gradfun` radius: the page says 8 to 32; the build here
refused 64 and accepted up to 32 (its message said 4 to 32).

## Flicker

Rule: measure first, then fix. Flicker is a change in mean level between
neighbouring frames that the scene does not explain (lights, a flash,
a compression cycle).
Start: take the mean luma per frame; the frame-to-frame difference above
a few levels, with no cut and no light, is flicker. Fix by dividing each
frame by its smoothed level (a temporal average over 5 to 9 frames) and
multiplying by the target.
Depart when: the scene really changes (a flash, a pass of a car): mask
those frames out of the level estimate.
Trap: smoothing across a cut; the level jumps. Break the average at
every cut. See `tools.md` ("Measures from frames") and
`library/h5/tools-open-code.md` for the measure.

## Choosing

- Fits dust: restoration of an old brand film, a phone clip with a lens
  speck, a generated clip with a stray artefact. Median on moving
  footage that has a held camera; inpaint on a still.
- Fits banding: a sky, a studio backdrop, a dark gradient on a phone
  screen. Fix at source (more bits, noise) before any filter.
- Fits flicker: LED walls, time-lapse and AI clips.
- Does not fit: a deep blemish across many frames of a moving face;
  that is beauty or clean-plate work (`library/h5/clean-plates-and-beauty.md`).
- Does not fit: grain that is wanted; match it, do not remove it.
- Near alternatives: an AI restorer (Topaz, ComfyUI repair, see
  `comfyui-repair.md`): fast on soft footage, invents detail; not for a
  face a person will recognise or a product whose detail must be true.
