# Playbook: an integration job, lens and light match

Verified: 2026-12-14

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

## Trigger

An element is placed in a plate and does not sit: too sharp, too clean,
wrong blur on a move, lines bend, or the element looks pasted. Read
`camera-match.md` and `relight-with-depth.md`.

## Steps

1. Take the shoot data: lens, f-number, focus distance, shutter
   angle, frame rate, camera and whether it was a phone. Where a
   figure is missing, say so in the pass.
2. Undistort the plate if a lens fit exists; comp straight; redistort
   with the same numbers. Add overscan for the corners.
3. Defocus: compute the blur disc from the formula for the element's
   distance; use a disc blur, not a gaussian, on lit highlights.
4. Motion blur: blur length = speed x angle / 360; check it with
   `scripts/comp-check.mjs blur speed angle`.
5. Rolling shutter on a phone plate: fix first, then stabilise, then
   track.
6. Haze and black level: lift the element's black by distance
   (visibility from the plate; a dusty day is warmer).
7. Light: key side, softness and colour; wrap and spill; shadows.
8. Grain last; play at speed and on a phone.

## Choosing

- Lens fit and redistort: the plate shows bend; use the same numbers
  both ways.
- Disc defocus: lit highlights; a gaussian only for plain areas.
- Haze and black lift: an element far from camera; take it from the
  plate's visibility, not the sky colour.
- Near alternative: ask for a reshoot with lens notes; right when no
  lens data exist and the element sits in a hero close-up.

## Quality gate

- Blur on the element is within 2 px of the same-distance plate
  object at a 200% view.
- A grid or straight edge stays straight after the redistort.
- Black of the element matches a plate object at its distance.
- The motion blur length is stated in px and angle.
- The element holds on frame 1, the middle and the last frame.

## Output

Pass rows for lens, defocus, blur, haze and light, each with its
number. The shoot data table with the gaps named.

## Failure modes

- A gaussian blur where a disc was needed.
- Redistort with another tool's numbers: corners black or bent.
- Haze taken from the sky colour.
- Blur added twice: once by the camera move, once by the comp.
- Added frames change the shutter and no one says.
