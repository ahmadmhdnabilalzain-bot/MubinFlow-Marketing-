# Faults and their diagnosis from frames and scores

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read when a render looks wrong, or a check has failed. Each fault
gives the symptom in the data, the cause to test first, and the
exact change. Measures are in [measuring-a-render.md](measuring-a-render.md);
what a viewer must still judge is `viewer-or-check`. A fix is
re-checked with the same input that found the fault, plus every
input it could touch. Thresholds are starting points. [judgment]

## Judder

- Symptom: during a steady move the difference score `d` alternates
  high and low, or shows repeated frames (`d` = 0) every few frames.
- Check first: file data. Does the render's frame count equal
  `duration x fps` of the spec? Is the export frame rate the render's?
- Cause: (a) a frame-rate conversion (render 24, export 30 repeats a
  frame in five); (b) a move whose step is not whole pixels on a
  hard-edged element; (c) a stagger that is off by one on repeating
  items.
- Change: render and export at the same rate; for pixel-grid art
  snap positions to whole pixels or use sub-pixel smoothing; recompute
  stagger from the token.

## Strobing

- Symptom: largest step in a burst over 4 per cent of the frame width
  unblurred (43 px on a frame 1080 pixels wide; scale by width over
  1080), edges double or ghost.
- Cause: distance too large for the length of the move, or a curve with
  a steep start (standard decelerate, emphasized decelerate) on a
  short move.
- Change, in this order: lengthen the move to 12 or 15 frames; shorten
  the distance; switch to the standard curve; add motion blur at 180
  degrees with 8 samples ([in-code.md](in-code.md)). Re-measure the
  largest step.

## Text that moves faster than it can be read

- Symptom: moving text with a step over 5 px per frame (a crawl),
  or the rest frame of a line later than the start of its reading time.
- Check: rest frame (step under 0.5 px) against `in + reading time`.
- Change: shorten the entrance so rest comes earlier, or move the
  reading time start to the rest frame and lengthen the hold by the
  difference; slow a crawl to 150 px per second or less; cut words.

## A hold too short

- Symptom: a text element's visible frames after rest are fewer than
  reading time (0.3 s plus 0.25 s a word in English, 0.3 s per word in
  Arabic, video-editing `rhythm-by-format.md`).
- Change: extend the hold to the reading time; if the beat cannot
  grow, cut words; never speed the exit to buy time.
- Opposite fault: a hold with `d` = 0 past 15 frames at 30 fps: add
  ambient movement or cut the beat
  ([holds-and-ambient-motion.md](holds-and-ambient-motion.md)).

## Overshoot that clips the safe zone

- Symptom: the extreme position in a burst, after the end of
  the move, lies inside the platform's margin or off the frame.
- Cause: a spring or a back-out curve whose overshoot share times the
  travel is larger than the distance to the margin.
- Change: raise damping (the `k200 c28` spring has none), or clamp
  overshoot, or shorten the travel so `D x overshoot` fits; never move the
  final position inward to hide it.

## A key with a fringe

- Symptom: edge strip 1 to 3 px outside the matte differs from the
  new background by over 8 per cent in luminance, or green exceeds
  the larger of red and blue by over 8 levels.
- Check first: alpha mode in the file (premultiplied read as straight
  darkens edges) and whether the despill ran.
- Change: set the alpha mode; despill; shrink the matte 0.5 to 1 px
  and feather 0.5 to 1.5 px; add light wrap 5 to 15 per cent; if hair
  fails, the shot is re-lit or cut
  ([keying-and-roto.md](keying-and-roto.md)).

## A track that slips

- Symptom: the anchor's distance from the feature at sampled frames
  exceeds 2 px on a frame 1080 pixels wide (scale by width over 1080)
  and grows with time.
- Check first: was the track smoothed, and was a perspective surface
  tracked with a single point?
- Change: re-track with planar or four points; unsmooth a lock-on
  track; split the shot at an occlusion; cut or re-light the bad
  frames ([tracking-and-repair.md](tracking-and-repair.md)).

## Flicker and non-determinism

- Symptom: the same frame rendered twice differs; or a flash pair
  appears in the luminance series with no spec event.
- Cause: a clock, an unseeded random, a font or image not loaded, an
  animation not driven by the frame; for a transparent WebM from a
  distributed render, chunk edges ([in-code.md](in-code.md)) [S7][S6].
- Change: remove the clock; seed the random; wait for assets; move
  the render to one pass or to ProRes with alpha.

## Flash thresholds

A general flash is a pair of opposing changes in relative luminance of
10 per cent or more of the maximum, where the darker image is below
0.80. The limit is no more than three flashes in any one second, or
flashes below the thresholds; the area test is a combined flashing
area of at most 25 per cent of a 10 degree field of view, which the
guidance sets as a 341 by 256 pixel block on the reference screen
[S22]. Run the luminance series and report flashes per second and
the share of the frame changed. Looking at it is `viewer-or-check`.

## Banding, softness, shimmer

- Banding: visible steps in a smooth gradient or glow; the sampled
  gradient has fewer than 64 distinct levels across a long ramp.
  Change: 10-bit or float working depth, 0.5 to 1 per cent noise
  ([compositing-basics.md](compositing-basics.md)).
- Softness: a raster scaled up. Change: re-render the source at the
  final size or larger, or draw it as vector.
- Shimmer: hairlines of 1 px or under on a moving element crawl
  between frames. Change: widen to 2 px or add blur of 0.5 px, or add
  motion blur.

## Other faults, shorter

- Dark fringe on alpha overlays: straight versus premultiplied
  mismatch (hand-off states the mode).
- Black box instead of alpha: format with no alpha
  ([transparency-and-delivery.md](transparency-and-delivery.md)).
- Text over text in a dissolve: sampled frame at the join; exit the
  first before the dissolve.
- A flash in a transition: luminance series; reduce the brightness
  step below 10 per cent of the maximum or lower the count [S22].
- A logo end frame that differs from the artwork: restore uniform
  scale only ([logo-reveals.md](logo-reveals.md)).
- Chart bar ratio wrong: axis not at zero or scale animated.

## Order of diagnosis

1. File data against the spec. 2. Difference series. 3. Luminance
series. 4. Bursts at the flagged events. 5. Crops at 100 per cent.
6. Blind model viewer. Write each fault as: id, frames, input, measured, spec,
cause, exact change ([feedback-notes.md](feedback-notes.md)).

## Failure modes of diagnosing

- Fixing the symptom in the render when the cause is the spec
  (a tool that clamps differently).
- Re-rendering without a changed variable: the same fault returns.
- Declaring a fault from one frame of a burst.

## Choosing

- Fix the cause or the symptom: measure first. A high step is cured by
  length or distance before blur; blur on a bad move only hides it.
- Re-render or patch: re-render the piece when the fault is in timing or
  geometry; patch in the encode step (colour tags, loudness) when the
  picture is right.
- Stop or escalate: a fault that survives two cycles of change and
  re-check goes to the creative director agent with the measured data;
  nothing goes to the owner.
- Which check first: file data (frame count, rate, size), then the
  difference series, then frames looked at, then a viewer panel for
  what a number cannot judge.

Traps: changing two things per cycle; fixing the frame that was
sampled and not the one beside it; a threshold from this file applied
to a piece the brief set another rule for.
