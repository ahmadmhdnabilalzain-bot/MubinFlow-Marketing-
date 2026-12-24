# Camera match: lens, defocus, motion blur, shutter, haze

Verified: 2026-12-14

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

When you need X, read from the line of Y:
- An insert that looks too sharp or too clean: "Defocus", "Haze".
- Straight lines bend at the frame edge: "Lens distortion".
- A graphic slides on fast moves: "Rolling shutter", "Motion blur".
- Numbers for each: "Ran here".
- Which fix for which brief: "Choosing".

## When to use

Use when an element is placed into a plate and it must share the
plate's lens and camera behaviour. Light and grain are in
`frameworks/light-shadow-reflection.md` and
`frameworks/grain-sharpness-and-colour-match.md`; perspective and scale
in `frameworks/perspective-scale-and-lens.md`.

## Lens distortion

- Rule: undistort the plate, comp in the straight space, then
  redistort the result with the same numbers. Never leave a comp
  undistorted unless the brief asks for it.
- Start: shoot a grid or a checkerboard on the same lens and focus, or
  use the solver's lens fit (Blender refines focal length, optical
  centre, radial and tangential distortion [S7209]); OpenCV fits them
  from a checkerboard [S7217]. FFmpeg's `lenscorrection` takes k1, k2,
  cx, cy [S7208] and is for a draft.
- Overscan: undistorting a barrel lens pushes corners out. Ran here:
  k1 -0.10 on a 1920 by 1080 frame moved the corners 42 px (2.2% of
  width); k1 -0.25 moved them 186 px (9.7%). Render the straight
  plate with that much extra on each side, or the redistort shows
  black corners.
- Trap: the inverse of a strong distortion is solved by iteration. Ran
  here: with OpenCV's default settings, k1 -0.25 came back within 0.31
  px at the corners (k1 -0.10: 0.00005 px). Do the redistort with the
  same tool that undistorted, and check a grid.
- Depart when: a phone plate with a built-in lens correction. The
  maker already warped it; solve on the file you have.
- Vignette and chromatic aberration: copy them from the plate; a red
  and blue shift of 0.5 to 1.5 px at the edge on a cheap lens is
  common [judgment]. Add it to the insert after the redistort.

## Defocus

- Rule: the blur of an insert follows its distance from the focus
  plane, so a product 1 m beyond focus blurs by a size, not by a feel.
- Formula (thin lens): c = f squared x |S2 - S1| / (N x S2 x (S1 - f)),
  with f the focal length, N the f-number, S1 the focus distance and S2
  the subject distance, all in mm [S7223].
- Ran here (sensor 24.89 mm wide shown at 4096 px): 50 mm at f/2.8,
  focus 3 m, background 20 m: blur disc 42 px. 35 mm at f/2, focus 2
  m, background 6 m: 34 px. 85 mm at f/1.8, focus 4 m, subject 4.5 m:
  19 px. 24 mm at f/8, focus 3 m, background 30 m: 3.6 px.
- Start: read lens, f-number and focus distance from the shoot notes
  or the file's metadata; if unknown, measure the blur on an edge in
  the plate and match it by eye on a 200% view.
- Depart when: the plate was shot on a phone's portrait mode, whose
  blur is computed from depth and does not follow the formula.
  Match by eye.
- Trap: a gaussian blur is not a bokeh. A real out-of-focus highlight
  is a disc with the shape of the aperture; a gaussian removes it.
  Use a disc or polygon blur for a lit background.
- Bokeh: a blur by depth needs a depth map (see
  `relight-with-depth.md`); blur by zone is cheaper for a still.

## Motion blur and shutter

- Rule: blur length in pixels = speed in pixels per frame x shutter
  angle / 360 [S7222]. A 180 degree shutter at 25 fps exposes for
  1/50 s.
- Ran here: a 40 px per frame move smeared 19, 9 and 39 px at 180, 90
  and 360 degrees (expected 20, 10 and 40).
- Start: read the shutter from the metadata; if absent, assume 180
  degrees for film at 24 or 25 fps; a phone in bright light may use
  1/500 s or shorter, which gives almost no blur.
- Trap: adding blur to an insert that moves with the camera. If the
  plate is blurred by camera move, the insert shares it only if it
  moves relative to the plate. Take the blur from the track.
- Added frames (`frameworks/enlargement-and-added-frames.md`) change
  the shutter. Doubling the rate with a 180 degree shutter leaves a
  360 degree look. Say it in the pass.
- FFmpeg `tmix` averages n frames and ran here; it makes a draft blur
  from a high-rate render [S7208].

## Rolling shutter

- A camera that exposes row by row skews a fast move and wobbles on
  vibration [S7221]. It also breaks a camera solve, because one frame
  is many moments [S7221].
- Rule: shift each row back by speed x readout share x row / height.
- Ran here: a bar moving 40 px per frame with readout half of the
  frame time leaned 20 px across 1080 rows (1.06 degrees). A per-row
  shift of the same ramp brought it back to within 1 px.
- Start: a readout of 1/60 to 1/30 s is common on a phone [judgment];
  find it from a vertical post on a pan, then fit the share.
- Depart when: the wobble is irregular (hand shake on a long lens): a
  tool with a per-row warp must do it; do not hand fix.
- Trap: stabilise first and the skew changes; fix the rolling shutter
  before the stabilise.

## Haze and black level

- Rule: distance lifts the black and cuts contrast, and shifts toward
  blue-grey [S7224] or, in a UAE dust haze, toward a warm beige
  [judgment; dust storms are frequent, S7226].
- Model: result = scene x t + haze colour x (1 - t), with t =
  exp(-beta x d) and beta about 3.9 / visibility (a convention).
- Ran here: at visibility 8 km, t at 500 m, 2 km and 5 km is 0.78, 0.38
  and 0.09; at 3 km it is 0.52, 0.07 and 0.00. A skyline 5 km away at
  8 km visibility keeps 9% of its contrast.
- Start: lift the black of a far element until its darkest tone
  matches the darkest tone of a plate object at the same distance.
- Depart when: the haze is local (steam, a sprayed mist). Use a
  volume (`element-library.md`), not a distance ramp.
- Trap: a haze colour taken from the sky. The haze of dust is warmer
  than the sky overhead.

## Choosing

- Fits a wide lens, a street or a skyline: distortion and haze first.
  Not defocus; the depth of field is deep.
- Fits a tight shot, a product on a table: defocus and bokeh first.
  Not haze; the distance is small.
- Fits a phone plate: rolling shutter, then stabilise, then solve. Not
  a solve on the raw file.
- Fits a fast action beat: motion blur from the track. Not a gaussian.
- Does not fit: matching a plate with unknown lens and no notes. Say so
  in the pass, match by eye, and mark it for review.
- The formulas are physical ideas; the starting numbers are not
  standards.
