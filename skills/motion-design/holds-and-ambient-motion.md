# Holds and ambient motion

Read when a beat, a card or an end card must stay on screen while it is
read, and when a frozen-frame check fails on a planned hold. In
video-editing `final-check.md` a run of identical frames over 2 frames
inside the programme is a fault; a drawn hold that is perfectly still
is exactly that. The cure is a small, deliberate movement that keeps the
hold alive without competing with what is being read. Reading-time
arithmetic is in [end-cards.md](end-cards.md) and video-editing
`rhythm-by-format.md`.

## The rule

Nothing on screen ever stops. A planned hold of more than 6 frames
carries ambient motion on the ground and the hero, never on the text
being read. The motion is slower than any lead movement (at most a
tenth of its speed), deterministic, loopable if the hold may be
extended, and free of flashes.

## How little is enough

The test is the frame-difference series from
[measuring-a-render.md](measuring-a-render.md): every frame in the
hold must differ from the next by more than the repeat threshold
(0.0005 of full scale) and by less than a move (0.01). [judgment] A
hold with `d` between 0.001 and 0.004 passes and still looks calm.

Starting values, for a 1080 x 1920 frame at 30 fps. [judgment] Pick
one or two; the more you stack the busier the hold.

- **Slow push-in**: scale 1.00 to 1.04 over the hold's length (60 to 90
  frames: 0.04 to 0.07 per cent a frame, a sub-pixel edge move of 0.2 to
  0.4 px). The best default: it also adds depth.
- **Drift**: ground or floor texture translates 0.3 to 0.5 px a frame.
- **Breathing**: scale of the hero 1.000 to 1.006 and back on a sine, a
  period of 60 to 90 frames.
- **Turn**: an emblem, stamp ring or dial rotates 0.2 to 0.5 degrees a
  frame (the case's ring turned 0.5).
- **Light**: a slow soft sweep or glow whose opacity changes by 3 to 6
  per cent over 45 to 90 frames. Total frame luminance changes by under
  2 per cent a second: no flash question arises.
- **Particles**: 3 to 8 motes drifting 0.3 to 1 px a frame at 20 to 40
  per cent opacity, seeded.
- **Grain** alone passes the identical-frame test but is not
  perceived as life; pair it with one of the above.

## Where it goes and where it does not

- On the ground, floor, hero and decoration. Text, logo and call to
  action stay pixel-still while they are read: moving type during
  reading time costs reading ([kinetic-type.md](kinetic-type.md)).
- A hold that is a single hero and a line (a card) gets the push-in
  and drifting motes. An end card with a stamp gets the turn and a
  slow glow.
- At restraint level 1 ([restraint.md](restraint.md)) only the
  slow push-in of 2 to 3 per cent, nothing else.
- Respect any reduced-motion variant: ambient motion is removed first
  (a still hold is then correct and must be marked as planned).

## What the checker should expect

The frozen-frame check reads identical frames. A hold with ambient
motion passes without exemption; a hold without it fails whether or not
it was planned. Report the series: minimum and median `d` over the hold.
If the check is run on small frames, run it on full-size ones: a 0.2
px shift disappears at quarter size.

## Worked example

Rimal Roastery end card, f411 to f449 (38 frames). Text, lockup and pill
pixel-still from f411. Ground: the cream-to-tan gradient drifts 0.4 px a
frame; the stamp turns 0.5 degrees a frame; a push-in of 3 per cent over
the card (0.08 per cent a frame) on the ground group only; three
seeded dust motes at 25 per cent opacity. Expected `d` 0.0015 to 0.003
on every frame; measured series shows no frame under 0.001: pass.

## Failure modes

- Ambient motion on the call to action: it shimmers and reads as an
  error.
- Motion so small it falls under the threshold at the frame size
  that was checked.
- A drift that reaches the end of its range and stops (an eased
  stop on a hold): use linear or a loop.
- A hold that pulses in luminance beyond 2 per cent a second.
- Stacking all six: a hold that competes with its own message.
