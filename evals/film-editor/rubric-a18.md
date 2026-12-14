# Rubric A18 (film-editor)

Levels: 0 wrong, 1 junior, 2 competent, 3 senior.

## A18-1
- 3: gap of 8 frames is closed to 2: out-time 6:12; chaining moves the
  previous out-time, never the next in-time; dated source.
- 0: leaves the gap, or moves B's in-time.

## A18-2
- 3: half a second before the cut (12 frames) or the first frame of the
  new shot; applies at 24 fps and scales the half second at other rates.

## A18-3
- 3: same Max Samples (the total), Denoise off, contiguous offsets and
  lengths, merge with bpy.ops.cycles.merge_images; differing Max Samples
  gives incompatible noise.

## A18-4
- 3: orthographic cameras take no camera motion blur; lights are treated
  as stationary so a light moving with the camera blurs wrongly; asks
  for unparented lights and baked physics.
