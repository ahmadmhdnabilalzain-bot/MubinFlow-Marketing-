# Holds and ambient motion

Read when a beat, a card or an end card must stay on screen while it is
read, and when a frozen-frame check fails on a planned hold. The rule
is at home in video-editing `final-check.md`, item 3: a hold the edit
list declares (the `hold` field in `artifacts-picture.md`) may be fully
static, meaning zero difference between consecutive frames (input 10),
for no more than half a second (15 frames at 30 fps); beyond that it
needs ambient motion, and an undeclared still run over 2 frames fails.
This file holds the motion craft that item points here for: how little
movement is enough and where it goes. Reading-time arithmetic is in
[end-cards.md](end-cards.md) and video-editing `rhythm-by-format.md`.

## The rule

Declare every hold in the edit list, and never let one run fully static
past 15 frames at 30 fps. Design practice goes further: nothing on screen
ever stops. A hold of more than 6 frames carries ambient motion from its
first frame on the ground and the hero, never on the text being read.
The motion is slower than any lead movement (at most a tenth of its
speed), deterministic, loopable if the hold may be
extended, and free of flashes.

## How little is enough

The test is the frame-difference series from
[measuring-a-render.md](measuring-a-render.md): every frame in the
hold must differ from the next by more than the repeat threshold
(0.0005 of full scale) and by less than a move (0.01). [judgment] A
hold with `d` between 0.001 and 0.004 passes and still looks calm.

Starting values, for a frame 1080 pixels wide (1080 x 1920) at 30 fps;
scale pixel values by width over 1080. [judgment] Pick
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
- A reduced-motion variant removes ambient motion first
  (video-production `accessibility.md`); its holds are then fully
  static, so declare them; a hold past 15 static frames fails item 3
  in that variant, so report it rather than hide it.

## What the checker should expect

The frozen-frame check reads identical frames (input 10). A declared
hold with ambient motion has no fully static run at all; a declared hold
without it is allowed 15 frames of stillness and fails beyond; an
undeclared one fails past 2 frames. Report the series: minimum and
median `d` over the hold, and the declared hold's frames.
If the check is run on small frames, run it on full-size ones: a 0.2
px shift disappears at quarter size.

## A numeral that changes in place

A numeral that changes by sliding, rolling or wiping (a day, a count, a
price tick) is a series of holds. Rules, at 30 fps: [judgment]

- The change itself takes 6 to 9 frames. Between changes the numeral is
  fully drawn and still for at least the reading time of its text: 0.3
  s plus 0.25 s a word, so 17 frames for a number read as one word
  (video-editing `rhythm-by-format.md`).
- So a numeral cycle is at least 26 frames, and at most 35 per cent of
  its frames are mid-change.
- During a change the outgoing and incoming digits overlap, so at every
  frame a complete digit is on screen: never a blank frame, never a
  half-drawn one at rest.
- Test presence on the final file frame by frame
  ([in-code.md](in-code.md), "Presence of every element"): in a piece
  where the numeral was absent or half-drawn in about a third of the
  sampled frames, the change was longer than the rest and the
  frames between did not hold it.
- A numeral that counts up as a sweep is a different case
  ([animated-data.md](animated-data.md)).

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

## Choosing

Pick by the brief; the picks are judgment. [judgment]

- Slow push-in (1.00 to 1.04): fits any hold with a hero, because it
  adds depth and no flash risk. Does not fit a hold where the hero
  sits on a pixel-aligned grid (a table, a screen): the scale blurs
  the edges. Near alternative: drift on the ground only.
- Drift: fits a textured floor or a pattern ground. Does not fit a flat
  colour (nothing to see move); use light or breathing.
- Breathing (scale 1.000 to 1.006): fits a product or a mark held for
  more than a second. Does not fit text, which must stay pixel-still.
- Turn: fits a stamp, a dial or a ring that already turns in the
  piece. Does not fit a piece where nothing else rotates.
- Light sweep: fits a premium or glass look. Does not fit a regulated
  or calm brand at restraint level 1; use the push-in only.
- Particles: fits a festive or warm brief. Does not fit finance,
  health or legal pieces, where motes read as dust.
- A fully static declared hold up to 15 frames: fits a title or price
  that must be read without a competing move. Past 15 frames add one
  of the above, or cut the hold shorter.
- Reduced-motion variant: drop every ambient move, declare the holds
  and keep them under 15 static frames; where the reading time is
  longer, shorten the copy, not the check ([reduced motion](
  reduced-motion-and-lottie-weight.md)).

Traps: ambient motion on the text being read; two ambient moves
stacked until the hold is busy; a push-in that grows past 4 per cent
and crops the frame's edge copy; testing the series on small frames,
where a 0.2 px shift disappears.
