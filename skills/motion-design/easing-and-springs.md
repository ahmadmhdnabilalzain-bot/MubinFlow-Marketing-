# Easing curves and springs

Read when choosing how a value moves between two numbers. The
three standard curves for title work (ease-out, ease-in,
ease-in-out, and the playful overshoot) and the way a renderer
reads a curve are at home in video-editing `motion-numbers.md`;
they are not repeated. This file adds the curve library, springs,
the speed check and the choice rule.

Verified: 2026-12-06

Fits: choosing how a value moves between two numbers: the curve library,
springs, the speed check and the choice rule.

Not for: the three standard title curves, which are in video-editing `motion-
numbers.md`.

## Reading a curve

A cubic Bezier easing is written `cubic-bezier(x1, y1, x2, y2)`.
The x values must lie in 0 to 1; the y values may leave that range,
which is how overshoot is made [S25]. `value = from + (to - from)
x e(p)` with `p = frame / length`. Chained or reversed curves can
feed values outside 0 to 1 into a curve, so clamp the final value
when a property cannot leave its range (opacity, a mask) [S25][S1].
The names of the common families (sine, quad, cubic, quart, quint,
expo, circ, back, elastic, bounce) are listed on one public
cheat sheet, useful for naming a curve in a hand-off [S45].

## The curve library

Output `e` at progress 0.1, 0.25, 0.5 and 0.75, and `m`: the largest
share of the move covered in a single frame when the move lasts 12
frames (computed from the control points). The largest step in pixels
is `D x m`; keep it at 4 per cent of the frame width, or 10 per cent
with motion blur ([principles-as-numbers.md](principles-as-numbers.md)).
[judgment on the choices]

- Standard `(0.2, 0, 0, 1)`: 0.16, 0.61, 0.88, 0.98; m 0.31.
  Moves between two resting places. Material 3 token
  `easing-standard` [S19].
- Standard decelerate `(0, 0, 0, 1)`: 0.45, 0.69, 0.89, 0.98; m 0.41.
  Entrances from off screen. Very fast start: use at 12 frames or
  more, or the first frame jumps. Material token [S19].
- Standard accelerate `(0.3, 0, 1, 1)`: 0.03, 0.13, 0.37, 0.67; m 0.12.
  Exits. Material token [S19].
- Emphasized decelerate `(0.05, 0.7, 0.1, 1)`: 0.62, 0.83, 0.95, 0.99;
  m 0.58. Hero entrances. 62 per cent of the travel is done at a
  tenth of the time: needs 15 frames or more, and short distances [S19].
- Emphasized accelerate `(0.3, 0, 0.8, 0.15)`: 0.01, 0.04, 0.15, 0.41;
  m 0.27. Hero exits that leave late and fast [S19].
- Linear `(0, 0, 1, 1)`: for fades, scrolls, conveyors and
  progress bars only [S19].
- Exponential out `(0.16, 1, 0.3, 1)`: 0.49, 0.83, 0.97, 1.00; m 0.43.
  A quiet, expensive-looking settle for type and cards.
- Back-out overshoot `(0.34, 1.56, 0.64, 1)`: peaks at about 1.09
  near p 0.55, then returns; m 0.34. Playful only.

12-frame move on the standard curve, progress per frame 1 to 12:
0.10 0.41 0.61 0.73 0.82 0.88 0.92 0.95 0.98 0.99 1.00 1.00. The
move is 90 per cent done by frame 7 and the last 5 frames are
settling, so the editor sees it as 7 frames of motion. Quote
perceived length, not nominal length, in the spec.

## Springs

A spring has no fixed duration; it has a mass `m`, stiffness `k` and
damping `c`. Remotion's defaults are mass 1, damping 10, stiffness
100; reducing mass speeds it up; raising damping removes the bounce;
it can be stretched to an exact length with `durationInFrames` and
cut at a rest threshold [S2]. Damping ratio `z = c / (2 sqrt(k m))`.
Overshoot is `exp(-pi z / sqrt(1 - z^2))` for `z` under 1.

Computed table, 30 fps (per-frame values from the damped-spring
solution; a renderer may differ by one frame) [judgment]:

- `k 100, c 10` (default): z 0.50, overshoot 16.3 per cent, peak at
  frame 11, settled within 1 per cent at frame 27. Bouncy; too much
  for any serious brand.
- `k 100, c 15`: z 0.75, overshoot 2.8 per cent, settled at 20.
- `k 200, c 20`: z 0.71, overshoot 4.3 per cent, crosses 0.99 at
  frame 7 to 8, settled at 14. The house spring: quick, a small
  living overshoot.
- `k 200, c 28`: z 0.99, no overshoot, settled at 14. Cards, panels.
- `k 300, c 30`: z 0.87, overshoot 0.4 per cent, settled at 9. Taps.
- `k 170, c 26`: z 1.0, no overshoot, settled at 16.

Default-spring frame values, every second frame from 0: 0, 0.17,
0.52, 0.85, 1.07, 1.16, 1.15, 1.10, 1.05, 1.00, 0.98, 0.97, 0.98,
0.99, 1.00. That is a visible rubber band: say so in a spec.

## Choosing: the rule

1. Opacity, colour, blur and mask reveals: bezier, never a spring
   with overshoot (the value cannot leave 0 to 1 and clamps into a
   flat stop that looks like a bug).
2. Position and scale of an object that arrives: standard
   decelerate or emphasized decelerate for serious brands; the
   `k 200, c 20` spring for friendly brands; the default spring only
   when the brand sheet asks for bounce.
3. Moves between two places on screen: standard.
4. Exits: accelerate curves, 70 to 80 per cent of the entrance.
5. Scrolls, tickers, progress: linear.
6. A series uses one family. Vary duration, not curve, to show
   weight: bigger things get longer durations on the same curve.

## Overshoot against the safe zone

Overshoot distance is `D x overshoot fraction`. A 300 px slide with a
4.3 per cent spring overshoots 13 px; with the default spring, 49 px.
Add it to the final position and test against the safe-zone margin
(platform-specs); the peak frame is where the title is nearest the
edge. If it clips, choose `c` higher, not `D` smaller. Scale overshoot
on a title: peak scale is `1 + overshoot`; a 4 per cent spring on a
title that fills the box is 4 per cent over the box.

## In a renderer

`interpolate(frame, [in, out], [from, to], {easing, extrapolateLeft:
'clamp', extrapolateRight: 'clamp'})` takes a bezier or any easing
[S1][S10]. For scale from zero, the linear change of the number is not
a linear change of visible area; the perceptual-scale output corrects
it [S1]. Details in [in-code.md](in-code.md).

## Failure modes

- A bezier with `y` over 1 on opacity: the value clamps and the fade
  appears to stop early.
- A 20-frame spring on a 2-frame-late subtitle: still moving when
  read. Moving text must be at rest before the reading time starts
  ([kinetic-type.md](kinetic-type.md)).
- Mixing standard and bounce curves in one scene.
- Quoting only duration: always give curve or spring values.
