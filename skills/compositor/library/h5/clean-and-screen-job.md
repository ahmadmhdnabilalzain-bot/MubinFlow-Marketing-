# Playbook: clean plate, screen and solve job

Verified: 2026-12-14

## Trigger

Something must come out of a moving shot, a screen must be replaced,
or an element must sit in 3D. Read `clean-plates-and-beauty.md` and
`camera-solve-and-screens.md`.

## Steps

1. Ask the client now for a clean plate of the same framing and the
   lens notes; we book no shoot (4so).
2. Phone plate: rolling-shutter fix, then stabilise, then track.
3. Choose: plane track for a flat screen; 3D solve for a travelling
   camera; tripod solve for a pan; temporal fill for a moving object;
   inpaint for a small spot.
4. Solve: clean the tracks, solve, test with a cube at the origin;
   state the RMS with `scripts/comp-check.mjs solve rms width`.
5. Screen: pin four corners, smooth the track, lift the black, add the
   reflection, hide the bezel, check the frame-rate bars.
6. Removal: fill, add grain, check that no truthful mark or safety
   item was taken out.
7. Beauty: the least that passes; pores stay.
8. Read the watching note; measure the patch in code.

## Choosing

- Plane track: a flat screen or sign. 3D solve: a travelling camera
  with parallax. Tripod solve: a pan from a fixed point.
- Temporal fill: a moving object that leaves the area; a mean leaves a
  ghost. Inpaint: a small spot only; on a brick wall it turns to mush.
- Near alternative: ask the client for a clean plate; cheaper than any
  fill if they can still film it.

## Quality gate

- Solve RMS at most 0.5 px up to HD, 1 px at 4K, and the cube does not
  slide on any frame.
- Screen corners jitter under 0.5 px after smoothing.
- A face at 100% shows pores.
- No ghost, step in grain or smear at the edge of a fill.
- Every generated fill is labelled and logged.

## Output

Pass rows for each fix with method, measure and before and after; the
clean-plate request note; the label list.

## Failure modes

- A good RMS with a drifting scale.
- A mean used for a clean plate: a ghost stays.
- Inpaint on a brick wall: mush.
- Beauty that changed the person.
- A non-commercial video model used on a paid job.
