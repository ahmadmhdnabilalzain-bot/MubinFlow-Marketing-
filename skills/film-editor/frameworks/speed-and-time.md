# Speed and time

Verified: 2026-12-06

Read before any speed change, hold, reverse or retime. Speed is the
editor's cheapest repair for generated footage and the easiest to
overuse.

## What generated footage does with time

- A film made from a still often moves slowly or floats: hair, cloth and
  liquid drift. A speed-up of 110 to 125 per cent makes the motion read
  as intended and shortens the clip's weak end. [judgment]
- Frame rate is a property of the clip: conform every clip to the film's
  rate with the suite's `conform`, and write the rate in the
  `rough-cut`. Mixed 24 and 30 fps clips judder where the conform
  repeats frames.
- Frame interpolation (more frames) tears on real footage; FFmpeg's
  `minterpolate` exists [S11] and the suite does not offer it [S19]. A
  model that adds frames is a service not yet connected; ask for it in the
  open issues, never fake it.

## The arithmetic

- Frames on the timeline = source frames x 100 / speed. A window of 108
  source frames at 120 per cent fills 90 frames; a window of 90 at 115
  per cent fills 78. A speed-up shortens the film: count it before
  promising a length.
- Speed for a fit = window frames x 100 / frames needed. A 62-frame
  window that must fill 66 runs at 94 per cent.
- Conform a clip of another rate in real time: a 29.97 fps window of 150
  frames lasts 5.0 s and fills 120 frames at 24 fps (about one frame in
  five is dropped). Never change the speed to make the frames fit.
- Deliver at the film's rate. Making 30 fps from 24 repeats one frame in
  four, which shows as judder on pans; do it only where a destination
  demands it, and write the rate of each file in the `video-deliverable`.

## Rules

1. A change of 90 to 125 per cent is invisible to most viewers. Use that
   range freely on generated clips.
2. Below 80 per cent, motion must have been shot at a high rate. A
   generated clip has no extra frames: slow motion shows as stutter or
   as an interpolated smear. Use below 80 per cent only on a still-like
   subject (steam, a pour of thick liquid) and look at it.
3. A ramp (100 to 40 to 60 per cent over 6 to 12 frames, and back) goes on
   one key moment, once per film, on a clip with real movement. Never on
   speech or a face.
4. Reverse a clip only when physics survives it: a pour reversed is a
   known trick; a person reversed is a fault.
5. Hold (freeze) 6 to 12 frames on a payoff; a longer hold needs a
   reason, such as a text to read.
6. Never change the speed of picture that sits under a placed voice: the
   voice is cut to the picture's length, so a later speed change breaks
   it. Decide speed before the voice is placed.
7. A clip with a ramp, hold or reverse has no sound in the suite [S19];
   the sound pass supplies it.

## Joining real and generated action

Match speed first, within the limits above, then cut at the peak of the
movement and check the frames either side. The method and its checks are
in [cut-point rule](cut-point-rule.md), section Joining real and
generated action. [judgment]

## Retiming to fit

When a shot is a few frames too long or short:

- First choice: change the in or out within the fault-free window.
- Second: a speed change of 3 to 8 per cent over the whole shot.
- Third: slip (move the window inside the clip).
- Last: a hold on the last frame of 4 to 6 frames, if the frame is
  still and clean.

## Repair order between real and generated footage

When a shot needs more than a retime, work in this order: interpolate
first (where a frame-adding service is connected; the suite does not
offer it [S19]), then enlarge only accepted shots, then grade last.
Enlarging before interpolating magnifies the smear, and grading before
either means the colourist grades twice. A reframe saves nothing across
the delivery matrix when the wide frame is still needed: the wide
version must be made anyway, so check the matrix before you crop. Grain
on a merge is one layer over the whole merge, see [generated
faults](generated-faults.md), Texture across a merge.

## Writing speed in the `rough-cut`

In the shot row's `why`, write the percentage and the reason: "112 per
cent: the steam drifts at 100". The `rhythm` field gives the ASL after
retiming. A timeline position is in frames at the film's rate.

## Failure modes

- Slow motion as decoration: it exposes every fault for longer.
- Ramps on three shots: reads as an effect, not a moment.
- Retiming a locked film: it shifts sound; see [picture lock](picture-lock.md).
- Speed above 150 per cent: the subject looks like a time-lapse; use a
  cut instead.
