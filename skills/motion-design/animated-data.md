# Animated data

Read when a chart, counter, timeline or map moves. The first rule is
that motion must not change what the data says. Numbers on screen are
copied from approved copy and checked word for word (video-editing
`final-check.md`); claims and statistics rules are the compliance
pack's. Reading-time holds are at home in video-editing
`motion-numbers.md`.

## Honesty rules (they hold still or moving)

1. **Baselines.** Bars and areas start at zero. A truncated axis
   makes a small difference look large and is a standard way a
   graph misleads [S41]. A line chart may leave zero only when the
   axis is labelled and the brief asks for the change itself.
2. **Size matches value.** Bar length ratio equals value ratio.
   Tufte names this the lie factor [S42]; as usually stated, the size
   of the effect shown divided by the size of the effect in the data
   should be 1 [unverified]. Measure it on the last frame: pixel length
   ratio within 2 per cent of the value ratio. [judgment]
3. **Area, not radius.** A circle or a square that encodes a value
   scales its area with the value, so its radius goes with the square
   root. When animating scale, the number a renderer interpolates
   changes visible area as its square; use the perceptual-scale
   output or compute the root yourself [S1].
4. **No 3D, no slant.** A tilted or three-dimensional pie or bar
   distorts what is read [S41]. Flat, always.
5. **The axis does not move under the bars.** Fix the axis for the whole
   animation to the range of the final data. If an axis must rescale,
   do it as its own stage before the values change, so the viewer
   never sees a bar change length because the ruler changed.
6. **Source and date.** A statistic or comparison carries its source and
   period on screen for the reading time. No source, no number.
7. **Real start.** A counter that runs from 0 to 34 per cent suggests
   growth from nothing. Start a counter at 0 only for totals. For a
   rate that changed, show the previous value as the start and label
   both.

## Why the staging rules

Research on animated statistical graphics found that animated
transitions improved viewers' accuracy against abrupt ones, with
tested durations of 1.25 seconds and 2 seconds; the design rules
behind it are congruence (the change is structurally what it appears to
be) and apprehension (the viewer can follow it), with slow-in
slow-out timing used throughout. Staged animation was not
significantly better than plain animation in one experiment, so stage
only when many things change at once, and animations that are too slow
increased errors [S36].

Rules taken from it [judgment on numbers]:

- Change one visual variable at a time when several differ: position,
  then size, then colour; each stage 9 to 15 frames.
- A whole chart transition fits in 36 to 60 frames at 30 fps; longer
  for complex ones, never over 90.

## Recipes (30 fps)

- **Bar grow**: each bar grows from the baseline, 15 to 21 frames,
  standard decelerate; stagger 3 frames in reading order; the value label
  appears when the bar is 99 per cent grown, 6-frame fade.
- **Comparison bars**: start together, same duration, same curve; a
  stagger of 0 to 2 frames. The viewer compares end states; do not make
  the larger bar land earlier because it is longer.
- **Line draw**: a line draws along the time axis, 30 to 45 frames,
  linear; a point marks the leading end; labels appear as the line
  passes. Time runs left to right in an English chart; the direction of
  an Arabic chart is `viewer-or-check`.
- **Counter** (a numeral that changes in place by sliding or wiping is
  a series of holds:
  [holds-and-ambient-motion.md](holds-and-ambient-motion.md)): from the
  start value to the exact final value, 24 to 45
  frames, ease out; use fixed-width digits so the line does not jitter;
  it ends on the supplied figure with the supplied format. Arabic or
  Latin digits as the destination language sets them (video-editing
  `arabic-titles.md`). Cap the speed: a counter that changes more
  than 2 digits per frame is unreadable, so show a smooth sweep, never
  claim intermediate values.
- **Ranking change** (bars swapping places): swap over 15 frames, on
  a standard curve, only when order is the message.
- **Timeline**: positions are proportional to dates; events appear in
  date order, 6 to 9 frames apart; a break in scale is drawn.
- **Map**: a pan or zoom takes 24 to 36 frames, standard curve;
  markers pop at 6 frames; a route draws at constant speed;
  labels never rotate. Use the client's approved base map; do not redraw
  borders or place names. The choice of boundaries and names is a risk,
  `held for machine check`.
- **Pie or donut**: avoid. If required, sweep clockwise from 12
  o'clock, 24 frames, linear per wedge, no 3D, at most 5 wedges, and label
  wedges directly.

## Checks

From the last frame and the spec:

1. Baseline value at the first frame equals the spec (usually 0).
2. Size ratio within 2 per cent of the value ratio (rule 2).
3. Final counter text equals the supplied string, character by character.
4. Source line present from the frame the first value is final until at
   least its reading time ends.
5. Text contrast and size as in video-editing `motion-numbers.md`.
6. Motion smoothness is `viewer-or-check`.

## Worked mini-example

Rimal Roastery: "34 per cent of customers reorder within 90 days".
Honest: one bar of 34 per cent against a 100 per cent track drawn at
the same width; grow 18 frames; the label "34%" fades in as the bar lands, with
no count, because it is a share of customers and not a total, and holds for 60
frames; source line "Rimal Roastery orders, last 12 months" held. Misleading and
rejected: two bars of 34 and 41 per cent on an axis that starts at 30. The
taller bar looks nearly three times as long.

## Failure modes

- A truncated axis in a bar chart.
- The axis ticks rescale during the grow.
- A counter overshoots (spring) past the final value and back.
- Rounded numbers on screen that differ from the approved copy.
- A circle chart scaled by radius.
- A chart that animates after its reading time has started.

## Choosing

- Chart kind by the claim: bars to compare quantities at one moment; a
  line for change over time; a counter for a single total or a rate;
  a ranking change for order; a map only when place is the point. If
  the claim is a share of a whole with two or three parts, a bar or a
  plain number beats a pie.
- Animate or show still: animate when the build order explains the
  data (components stacking to a total, a before and an after);
  show it still with one highlighted value when the viewer only needs
  the number. A transition between two states helps accuracy more than
  an abrupt change, but only at moderate length (the tested lengths
  were 1.25 and 2 seconds) [S36].
- Counter or hold: a counter for a total that the brief wants to feel
  big; a hold with a fade for a claim, a rate or a percentage the
  viewer must read exactly.
- Stage or move together: stage when several variables change at once
  (position, then size, then colour); move together when one thing
  changes.
- Live page against video: on a page keep the chart as real SVG or
  HTML with a text alternative of the figures; a canvas chart with no
  text hides the numbers from a reader of the page.

Traps: a counter that starts at zero for a rate that changed; an axis
that rescales under the bars; a bar that grows with the area of its
shape; easing on a line draw so the point appears to speed up for no
reason in the data; a source line that leaves before the reading time.
