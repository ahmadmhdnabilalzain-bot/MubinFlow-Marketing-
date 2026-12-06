# Studio catalogue: Transitions and joins

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## dissolve (join)

Use for: An eased cross-fade from one clip to the next: the quiet join for a
change of scene or of thought, with no motion of its own.
Never for: A change that should feel like a cut with energy, or two clips of
text that must not overlap on screen (they would show on top of each other
halfway).

Properties:

- `ease` (one of linear | standard | sineInOut | decelerate | accelerate,
  default "sineInOut"): Curve of the fade.

Worked entry, in the composition's "joins" (clips "clip-a" and "clip-b" are on
the tracks):

```json
{
  "id": "example",
  "kind": "dissolve",
  "out": "clip-a",
  "in": "clip-b",
  "at": 60,
  "frames": 12,
  "props": {
    "ease": "sineInOut"
  }
}
```

## whip-blur-push (join)

Use for: A fast push: the old picture is dragged out of the frame on a
directional blur and the next arrives on the same blur, settles, and comes to
rest slightly larger than it finishes.
Never for: A serious, medical or financial piece (use dissolve); a whip at
every cut (one hero join a piece); text on screen during the window, because
nothing is read through a blur.

Properties:

- `way` (one of forward | back | up | down, default "forward"): Where the new
  picture comes from: forward (the end of the line), back, up or down.
- `reading` (one of ltr | rtl, default "ltr"): Reading direction of the piece:
  an Arabic piece mirrors forward and back.
- `blur` (number, 0 to 120, default 70): Peak blur in pixels along the travel,
  at the fastest frame.
- `settle` (number, 0 to 0.12, default 0.04): How much larger the new picture
  starts, as a share; it lands at its own size.

Worked entry, in the composition's "joins" (clips "clip-a" and "clip-b" are on
the tracks):

```json
{
  "id": "example",
  "kind": "whip-blur-push",
  "out": "clip-a",
  "in": "clip-b",
  "at": 90,
  "frames": 9,
  "props": {
    "way": "forward",
    "reading": "ltr",
    "blur": 70,
    "settle": 0.04
  }
}
```

## shape-wipe (join)

Use for: A geometric edge sweeps the frame and the next picture arrives behind
it: a circle opening from a point, an iris closing on one, a rectangle, a
clock sweep, a diagonal or slices. Set the origin on the product or the mark
so the wipe has a reason.
Never for: A wipe from nowhere (put x and y on something), a wipe over text
(hold text off screen through the window), or more than one hero join a piece.

Properties:

- `shape` (one of circle-open | circle-close | rect | clock | diagonal |
  slices, default "circle-open"): The edge: circle-open or circle-close
  (iris), rect, clock, diagonal, slices.
- `x` (number, 0 to 1, default 0.5): Origin across the frame, 0 left to 1
  right.
- `y` (number, 0 to 1, default 0.5): Origin down the frame, 0 top to 1 bottom.
- `feather` (number, 0 to 0.04, default 0.008): Softness of the edge as a
  share of the frame width; 0 is hard.
- `slices` (whole number, 2 to 8, default 4): Bars for the slices shape.
- `ease` (one of standard | decelerate | sineInOut | expoOut, default
  "standard"): Curve of the sweep.
- `settle` (number, 0 to 0.1, default 0.04): How much larger the new picture
  starts, as a share; it lands at its own size.

Worked entry, in the composition's "joins" (clips "clip-a" and "clip-b" are on
the tracks):

```json
{
  "id": "example",
  "kind": "shape-wipe",
  "out": "clip-a",
  "in": "clip-b",
  "at": 90,
  "frames": 14,
  "props": {
    "shape": "circle-open",
    "x": 0.5,
    "y": 0.45,
    "feather": 0.01,
    "slices": 4,
    "ease": "standard",
    "settle": 0.04
  }
}
```
