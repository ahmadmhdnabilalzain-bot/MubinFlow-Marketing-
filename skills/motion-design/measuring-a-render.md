# Measuring a render

Verified: 2026-12-14

Read before judging any rendered motion. An agent cannot watch a
render, so it asks for numbers and frames, computes what they allow,
and marks the rest. The inputs are those of video-editing
`inputs.md` (fourteen, by number): 2 sampled frames, 3 shot
boundaries, 6 file data (with constant or variable frame rate and bit
rate), 7 pixel statistics (with a luminance histogram per sampled
frame), 10 difference scores, 13 per-frame luminance series, 14 the
viewer's report. This file adds the measures that matter for motion and
says what each can and cannot show. What the agent concludes goes into
[faults-and-diagnosis.md](faults-and-diagnosis.md).

Fits: judging any rendered motion by numbers and frames, since an agent cannot
watch a render.

Not for: defining the inputs themselves, which are those of video-editing
`inputs.md`.

## What a still gives and does not give

A frame shows where things are, how big, what colour, what is
readable and what is cut off. A consecutive pair shows how far
something moved. Nothing a still or a score gives can show smoothness,
weight, snap or taste. The viewer's report (input 14) can speak to
motion, stutter, flicker and whether text can be read in motion; an
item it is sure about is `viewer confirmed`, an item it is unsure of
or lacks is `held for machine check`. `viewer-or-check` is defined once, in
`inputs.md`, with the statuses used below. Never write "feels smooth",
"has weight" or "looks natural" as a finding from stills; write the
measure, and mark the rest `viewer-or-check`. Where a measure and the
viewer disagree, the measure wins and the report says so.

## The order of cost

1. **File data** (6): size, frame rate, frame count, pixel format and
   alpha, colour tags, duration. Compare with the spec at once.
   A mismatch here explains many later symptoms.
2. **Difference series** (10 extended to every frame): the score of
   change between each frame and the next, 0 to 1 of full scale,
   mean absolute difference.
3. **Luminance series** (13): average luminance per frame and flash
   pairs.
4. **Bursts**: consecutive frames, requested only where the first
   three show a question or the event carries risk (a spring, a large
   move, moving text).
5. **Crops at 100 per cent**: edges of keys, logos, small text.
6. **Viewer**: a blind model viewer judges what is left.

## Measures from the difference series

For a render at 30 fps, `d[k]` is the score between frame `k` and `k+1`.

- **Repeated frames**: `d[k]` equal to 0 (under 0.0005) outside a
  planned hold. A single repeated frame inside a move is a dropped
  frame; a regular pattern (every fifth frame) means a frame-rate
  mismatch between render and export (24 to 30, 25 to 30, 30 to 60).
- **Holds**: runs of near-zero `d`. Hold length in frames is the
  run length; compare with the spec's hold and the reading time.
- **Uneven steps**: during a constant-speed move `d` should be
  steady. A coefficient of variation (spread divided by mean) over a
  segment of constant speed above 0.35 flags judder. [judgment]
- **Spikes**: a `d` over 4 times the median of its beat is a jump:
  a cut, a flash, a first frame of an easing that is too fast, or a
  glitch. Match it to a spec row.
- **Motion budget**: share of frames with `d` above 0.01 in a beat
  against the choreography budget ([choreography.md](choreography.md)).
- **Loop closure**: score between the last and first frame of a loop
  against the typical `d`.
- **Determinism**: the same frame rendered twice differs by exactly 0.

## Measures for pops, dead stops and stepping

Three faults a viewer sees in motion and a still never shows. The
tool is `motionChecks` in `packages/video-tools` (`motion-checks.ts`);
it reads every frame as stored, none repeated or dropped, as a grey
thumbnail 96 by 54, and reports frame numbers and seconds. The
thresholds are named constants in that file; change them there, not in
a note. The idea of measured motion checks and a sheet of 36 frames
comes from an open repository [S17818]; the code and the thresholds
are ours. [judgment]

- **Pop**: fails when one frame is far from both neighbours while they
  are close to each other. This is the studio's `findJumps`: both steps
  over 6 times the median step and over 0.012.
- **Dead stop**: fails when a move's last step is at least 0.008
  (`DEAD_MIN_STEP`) and at least half its fastest step
  (`DEAD_PEAK_SHARE`), and the picture is then still for 5 frames.
- **Stepping**: fails when, in a move of 6 frames or more, at least 15
  per cent of the steps repeat (`STEP_REPEAT_SHARE`; a repeat is a step of
  0.001 or under). Still runs up to 4 frames (`GAP_MAX`) belong to the
  move.

- A cut is one big step that stays; it is never a pop. A planned hold
  longer than 4 frames ends a move; it is not stepping.
- A stepped move reports its effective rate: the frame rate times the
  share of steps that move. 24 to 30 pulldown repeats a fifth of the
  frames and fails the 15 per cent line on purpose.
- A move that ends with its last step under 0.008 is too slow to read
  as a stop; the measure passes it and the burst (above) judges it.
- Verdicts are `pass`, `fail` or `held for machine check`. A clip under
  12 frames, a clip with no motion, or a move under 6 frames is held
  with a stated reason; it is never `pass`. [judgment]
- Run these on the lossless or high-quality master. A heavy
  re-encode adds noise to still frames and can hide repeats.

A fail goes into the report line as `F07  f45  logo  pop  steps 5.5%
in, 5.6% out  fail`. The sheet that shows the frames is in
[scoring-sheet.md](scoring-sheet.md), "Reading the contact sheet".

## Measures from a burst

A burst is `N + 6` consecutive frames of an event: 2 before its `in`
and 4 after its `out`. For an element, locate its bounding box in each
frame (template match, or the spec's own layer drawn alone) and
read position, size and opacity.

1. **Start and end frames**: the first frame where progress
   exceeds 0.02 and the first where it exceeds 0.98. Compare with the
   spec's `in` and `out`; within 1 frame is a pass.
2. **Progress curve**: `p[k] = (x[k] - x[start]) / (x[end] - x[start])`.
   Compare with the spec's curve at `k / N`. A maximum error under
   0.05 means the curve was carried out. [judgment]
3. **Largest step**: the biggest `|x[k+1] - x[k]|` in pixels. Compare with
   the limit (4 per cent of width unblurred, 10 per cent blurred).
4. **Overshoot**: the extreme `x` beyond the final value as a share of
   the travel, and the frame it happens on. Add it to the final
   position and compare with the safe zone.
5. **Rest frame**: the first frame after which the step is under 0.5
   px. This is when reading time starts for moving text.
6. **Text speed** (moving text): bounding-box step per frame in px;
   for a crawl compare with 5 px per frame at 30 fps
   ([kinetic-type.md](kinetic-type.md)).
7. **Blur**: for a blurred move, blur length in px against the step
   times the shutter fraction.

## Measures from stills

- Safe zone: the element's bounding box against the destination's
  zone (platform-specs).
- Tone bins: the luminance histogram of input 7 in 16 bins, counting
  bins with at least 1 per cent of the pixels, over the frame (9 or
  more), or over the lit area for a dark scene (7 or more); the rule and
  the reason are in [depth-and-richness.md](depth-and-richness.md).
- Contrast: text colour against the sampled background behind it at
  start, middle and end (4.5 to 1, video-editing `motion-numbers.md`).
- Size: text height in px against the minimums.
- Colour: sampled brand colours against the sheet's hex values.
- Edge strips of keys and mattes
  ([compositing-basics.md](compositing-basics.md)).
- Logo end frame against supplied artwork ([logo-reveals.md](logo-reveals.md)).
- Data marks: bar length ratio against value ratio
  ([animated-data.md](animated-data.md)).

## From the luminance series

Flash counting and the share of frame changed follow video-
production `accessibility.md`; the definition of a general flash is a
pair of opposing changes in relative luminance of 10 per cent or more
of the maximum where the darker image is below 0.80 [S22]. Fades and
dissolves are smooth ramps; a transition that shows a spike and a
return is a flash.

## Report of a check

One line per finding, in this order: id, frames, element, input used,
measured, spec, verdict.

```
F03  f84-90  hook.*  burst+d  step 0 at f86 (repeat)  spec 6f ease  fail
```

Verdicts are those of video-editing `inputs.md`: `pass`, `fail`,
`not checked: <input>`, `viewer confirmed`, `held for machine check`,
`automated check` (only Arabic lettering on screen and a paid broadcast spot's
script read-back) and `not applicable: <reason>`. An item
without its input is never `pass`.

For a drawn piece the applicable items and the replacements (palette
values at a pixel, glyph and layout checks, cue frames against the
edit list) are in video-editing `final-check.md`, "Which items apply to
which kind of piece"; this file adds the motion measures.

## Failure modes

- Judging smoothness from a pair of stills.
- A burst of 5 frames around a 30-frame spring: the settle is
  invisible. Burst length is event length plus 6.
- Comparing bounding boxes of text that includes a drop shadow.
- Reading `d = 0` as a fault in a planned hold.
- Trusting a single sampled frame to say a render is deterministic.

## Choosing

- Frame-difference series: fits any hold, loop or freeze question; it is
  the cheapest test. Does not tell you a move is smooth; use the burst.
- A burst of consecutive frames: fits a smoothness or a speed question
  on one move. Costs a render of a short range.
- Luminance series: fits flash and fade checks, including the
  three-flash rule [S12518]. Does not tell you about colour.
- A still: fits layout, contrast and safe-zone checks. Does not show
  motion; never sign off a move from stills alone.
- Quarter-size against full-size: quarter size fits legibility checks;
  full size is needed for sub-pixel motion and edge quality.
- Order of cost: cheapest check first, and stop at the first fail.
