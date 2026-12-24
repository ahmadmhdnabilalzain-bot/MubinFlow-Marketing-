# Speed and time

Verified: 2026-12-14

Read before any speed change, hold, reverse or retime. Speed is the
editor's cheapest repair for generated footage and the easiest to
overuse.

## What generated footage does with time

- A film made from a still often moves slowly or floats: hair, cloth and
  liquid drift. A speed-up of 110 to 125 per cent makes the motion read
  as intended and shortens the clip's weak end. [judgment]
- Frame rate is a property of the clip: conform every clip to the film's
  rate with the suite's `conform`, and write the rate in the
  `rough-cut`. A clip is brought to the timeline rate by true in-between
  frames, never by repeated frames; if that is not possible, refuse the
  take. A cinematic film stays at 24; all other movement shows 30 to 60
  new frames a second (5ai).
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
- Deliver at the film's rate. Never make 30 fps from 24 by repeating one
  frame in four; refuse the take or ask for true in-between frames. Write
  the rate of each file in the `video-deliverable`.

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
offer it [S19]), then resize, then grade last. The only enlargement is a
plain resize of 720p to 1080p: no generation upscaler and nothing past
1080p (5ay). Grading before this means the colourist grades twice. A reframe saves nothing across
the delivery matrix when the wide frame is still needed: the wide
version must be made anyway, so check the matrix before you crop. Grain
on a merge is one layer over the whole merge, see [generated
faults](generated-faults.md), Texture across a merge.

## Writing speed in the `rough-cut`

In the shot row's `why`, write the percentage and the reason: "112 per
cent: the steam drifts at 100". The `rhythm` field gives the ASL after
retiming. A timeline position is in frames at the film's rate.

## Settings reference (FFmpeg filters page, read 2026-12-14) [S12700]

Run here on a 3 s, 72-frame, 24 fps test clip; frame counts below are
what `ffprobe -count_frames` reported.

- `setpts=PTS/1.25` speeds picture to 125 per cent: 59 frames out of
  72. Divide the timestamps to speed up, multiply to slow down.
- `fps=24` converts to a constant rate by duplicating or dropping
  frames; it blends nothing. `fps=30` on the 72-frame clip gave 90
  frames: one repeat in four, the judder named above.
- `framerate=fps=24` makes new frames by linear blend of two source
  frames. Range `interp_start` 15 to `interp_end` 240 (of 255);
  `scene` default 8.2 cuts the blend at a scene change. Not for
  interlaced media. On `setpts=PTS*1.5` it gave 108 frames in 0.16 s:
  smooth on still-like clips, ghosting on fast limbs.
- `minterpolate` modes: `dup` repeats, `blend` averages, `mci` moves
  pixels along estimated motion. `mci` takes `mc_mode` (`obmc` default,
  `aobmc` adaptive), `me_mode` (`bilat` default, `bidir`), `me`
  (`epzs` default), `mb_size` 16, `search_param` 32, `vsbmc` 0 or 1
  (smaller blocks at object edges, less blur), `scd` (`fdiff` default)
  with `scd_threshold` 10. On the test clip at 1.5 times slower it gave
  106 frames in 1.5 s, ten times the cost of `framerate`, and two
  frames short of 108: it loses frames at the clip's end; check it.
- `atempo` takes 0.5 to 100. Above 2 it skips samples rather than
  blending; chain two (`atempo=sqrt(3),atempo=sqrt(3)` for 3) [S12700].
  A speed change that keeps pitch is `atempo`; one that follows the
  picture's rate (a tape-stop) is a resample, done in the sound pass.

## Which retime for which shot

| Shot | Method | Why |
|---|---|---|
| Drift in cloth, steam, liquid | `setpts` 105 to 125 | no new frames needed |
| Slow a still-like subject | `framerate` | blend hides itself |
| Slow a subject with limbs | `minterpolate` mci, `vsbmc=1` | blend ghosts |
| 24 to 30 for a platform | keep 24 if cinematic, else refuse the take | no repeats |
| Scene change inside the clip | cut the clip first | all modes tear |

## Traps

- `minterpolate` on a clip with a cut inside it smears across the cut
  unless `scd` is on; trim to one shot first.
- Slow motion made twice (a service, then `minterpolate`) compounds
  the smear; interpolate once, at the first step of the repair order.
- Counting a retimed clip by source frames: the timeline length is the
  count after `setpts`, so read it with `ffprobe` and not by sum.
- Audio left at 100 per cent under a sped picture: the voice drifts.

## Choosing

- **`setpts` only** fits generated clips that drift. Not a shot that
  must run slower than 80 per cent: there are no frames to show.
- **`framerate`** fits a still-like subject and a fast turnaround. Not
  a hand, a wheel or a cut-in: it ghosts. Near alternative `mci`,
  rejected here because it costs ten times as much for no gain on a
  still-like subject.
- **`minterpolate` mci** fits a hero shot with moving limbs and a
  deadline that allows a look at every frame. Not a clip with a cut
  inside, or a batch of fifty: the cost and the end-frame loss.
- **Leave the speed alone and cut shorter** fits any shot that does not
  need slow motion; most do not.

## Failure modes

- Slow motion as decoration: it exposes every fault for longer.
- Ramps on three shots: reads as an effect, not a moment.
- Retiming a locked film: it shifts sound; see [picture lock](picture-lock.md).
- Speed above 150 per cent: the subject looks like a time-lapse; use a
  cut instead.
