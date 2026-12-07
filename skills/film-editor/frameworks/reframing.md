# Reframing

Verified: 2026-12-06

Read to change a shot's shape or size inside the edit: a punch-in, a
crop for another ratio, a push, a re-frame to hide a fault. It is the
main way to get "another angle" from a generated shot; see also
[one source, many angles](../playbooks/one-source-many-angles.md).

## The limit: pixels

A crop shows fewer pixels; blown up to the delivery size it softens.

- Compute it: the crop's width in source pixels divided by the delivery
  width. Below 1.0 is an upscale. Keep it at 1.0 or more for finished
  work. A source 1350 pixels wide, delivered at 1080, allows a punch-in
  of 125 per cent at exactly 1.0; a source 2160 wide allows 200 per cent.
- A generated clip is often made smaller than the delivery size. Ask the
  plan's `settings`: if a shot is made at 720 pixels wide and delivered
  at 1080, every crop is an upscale. Plan for it: enlargement is a
  service not yet connected [S19]; plan the shot size from the start or
  keep crops to 100 per cent.
- Sharpness is measured, not guessed: the suite's `lookAt` returns
  sharpness per shot [S19]. A punch-in that loses more than a fifth of
  the shot's measured sharpness is too far. [judgment]

## Uses

- **A second angle from one shot**: a wide, a medium punch-in at 115 to
  125 per cent, a close punch-in at 150 per cent only where the source
  allows. Change the scale by one step (at least 1.25 times, [judgment])
  or 30 degrees to avoid a jump cut. A source 1440 wide, delivered at
  1080, stops at 133 per cent: that is two framings (100 and 133), not
  three, because 100, 120 and 133 are less than a step apart. Take the
  third angle from another shot or leave it out.
- **Hide a fault**: crop it out, if the fault is at an edge, by moving the
  frame, not the clip.
- **A slow push**: 3 to 8 per cent over the shot; start after the first
  motion, end before the cut.
- **From horizontal to vertical**: a 16:9 shot gives a 9:16 crop that is
  about 32 per cent of its width. Plan the shot in 9:16 from the start;
  a reframed wide is soft and loses the composition.
- **Another platform's ratio**: re-frame each shot; do not centre-crop the
  whole film. Check the subject in each shot (the suite's `lookAt`
  contact sheet).

## Safe areas

Keep the subject and words inside the platform's safe zone for each
version ([platform-specs](../../platform-specs/SKILL.md)). A reframe that
moves the subject can push it under the buttons.

## Failure modes

- A punch-in that cuts off the top of a head or the product's label.
- A push that never stops: a move has a start and an end.
- Reframing a shot with text: the text moves with it. Do text last.
- A move on a generated clip that already has a camera move: the two moves
  fight. Check the plan for the shot's camera.
