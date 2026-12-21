# Studio catalogue: Filter-built transitions

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## ripple (join)

Use for: The picture ripples like water seen through a surface: both clips are
bent by the same seeded noise, the bend swells to a peak mid-window and
settles, and the new clip fades in behind it. Good for a pool, a fountain, a
sea view or a reflection leading to the next place.
Never for: Text on screen through the window (the bend breaks letters; hold
text off screen), a calm brand that wants a plain dissolve, or a tall
amplitude over a fine pattern.

Properties:

- `seed` (whole number, 0 to 9999, default 5): Seed of the water: the same
  seed is the same ripples.
- `amplitude` (number, 10 to 160, default 70): Largest bend in pixels, at the
  middle of the window.
- `scale` (number, 0.5 to 2.5, default 1): Size of the ripples against the
  frame; larger is broader waves.
- `ease` (one of standard | decelerate | sineInOut | linear, default
  "sineInOut"): Curve of the fade between the pictures.

Worked entry, in the composition's "joins" (clips "clip-a" and "clip-b" are on
the tracks):

```json
{
  "id": "example",
  "kind": "ripple",
  "out": "clip-a",
  "in": "clip-b",
  "at": 90,
  "frames": 18,
  "props": {
    "seed": 5,
    "amplitude": 70,
    "scale": 1,
    "ease": "sineInOut"
  }
}
```

## liquid (join)

Use for: The next picture spills over the frame through a soft liquid edge,
like paint or water running in, while both pictures bend slightly. A luxury,
hospitality or beauty change of scene that wants softness with motion.
Never for: Text over the edge (hold text off screen through the window), a
brand that wants hard geometry (use shape-wipe), or windows shorter than 14
frames.

Properties:

- `seed` (whole number, 0 to 9999, default 11): Seed of the spill: the same
  seed is the same shape.
- `softness` (number, 0.04 to 0.3, default 0.1): Width of the liquid edge,
  0.04 to 0.3.
- `blobs` (number, 0.5 to 3, default 1): Size of the spill against the frame:
  higher is more, smaller blobs.
- `warp` (number, 0 to 80, default 36): Bend of the pictures in pixels at the
  peak.
- `ease` (one of standard | sineInOut | linear, default "standard"): Curve of
  the spill.

Worked entry, in the composition's "joins" (clips "clip-a" and "clip-b" are on
the tracks):

```json
{
  "id": "example",
  "kind": "liquid",
  "out": "clip-a",
  "in": "clip-b",
  "at": 90,
  "frames": 20,
  "props": {
    "seed": 11,
    "softness": 0.1,
    "blobs": 1,
    "warp": 36,
    "ease": "standard"
  }
}
```

## slices (join)

Use for: The next picture is drawn in through bars that open in turn, one from
each side, like blinds: a quick, graphic change that suits a list, a menu, a
set of units or a run of products. Hard edges, no blur.
Never for: A soft or luxury feel (use dissolve or liquid), or text over the
bars; hold text off screen through the window.

Properties:

- `bars` (whole number, 3 to 24, default 8): Number of bars, 3 to 24.
- `axis` (one of rows | columns, default "rows"): rows (bars run across) or
  columns (bars run down).
- `stagger` (number, 0 to 0.7, default 0.4): How much later each bar starts
  than the one before, as a share of the window; 0 opens all together.
- `reading` (one of ltr | rtl, default "ltr"): Reading direction: an Arabic
  piece starts the bars from the right.
- `ease` (one of standard | decelerate | sineInOut | linear, default
  "standard"): Curve of the opening.

Worked entry, in the composition's "joins" (clips "clip-a" and "clip-b" are on
the tracks):

```json
{
  "id": "example",
  "kind": "slices",
  "out": "clip-a",
  "in": "clip-b",
  "at": 90,
  "frames": 14,
  "props": {
    "bars": 8,
    "axis": "rows",
    "stagger": 0.4,
    "reading": "ltr",
    "ease": "standard"
  }
}
```

## iris (join)

Use for: A camera-lens aperture: the next picture opens through a many-bladed
shape on a point you choose (the product, the door, the logo), or the old
picture closes into it. It may turn as it goes. A classic, clean change of
scene.
Never for: A change with no subject to centre on (the aperture then has no
reason), text over the edge, or more than one hero join in a piece.

Properties:

- `blades` (whole number, 3 to 12, default 6): Sides of the aperture, 3 to 12;
  6 reads as a lens.
- `mode` (one of open | close, default "open"): open: the new picture opens
  from the point; close: the old picture closes into it.
- `x` (number, 0 to 1, default 0.5): Centre across the frame, 0 left to 1
  right.
- `y` (number, 0 to 1, default 0.5): Centre down the frame, 0 top to 1 bottom.
- `turn` (number, -180 to 180, default 60): Degrees the aperture turns across
  the window.
- `rotate` (number, -180 to 180, default 0): Starting angle of the aperture in
  degrees.
- `ease` (one of standard | decelerate | sineInOut | linear, default
  "standard"): Curve of the opening.

Worked entry, in the composition's "joins" (clips "clip-a" and "clip-b" are on
the tracks):

```json
{
  "id": "example",
  "kind": "iris",
  "out": "clip-a",
  "in": "clip-b",
  "at": 90,
  "frames": 16,
  "props": {
    "blades": 6,
    "mode": "open",
    "x": 0.5,
    "y": 0.45,
    "turn": 60,
    "rotate": 0,
    "ease": "standard"
  }
}
```

## checker (join)

Use for: The next picture grows in as a grid of squares, each opening from its
own centre: in a wave across the frame, or as a checkerboard that fills one
colour of squares and then the other. A crisp, playful change for retail, tech
and product moments.
Never for: A calm or luxury brand (use dissolve), a picture with fine grid
lines of its own, or text over the squares.

Properties:

- `columns` (whole number, 3 to 16, default 8): Squares across, 3 to 16; rows
  follow so the cells stay close to square.
- `order` (one of wave | alternate, default "wave"): wave (squares open across
  the frame) or alternate (a checkerboard: one colour, then the other).
- `stagger` (number, 0.1 to 0.8, default 0.5): Share of the window over which
  the squares start, 0.1 to 0.8; the rest of the window is each square
  opening.
- `reading` (one of ltr | rtl, default "ltr"): Reading direction: an Arabic
  piece starts the wave from the right.
- `ease` (one of standard | decelerate | sineInOut | linear, default
  "standard"): Curve of the opening.

Worked entry, in the composition's "joins" (clips "clip-a" and "clip-b" are on
the tracks):

```json
{
  "id": "example",
  "kind": "checker",
  "out": "clip-a",
  "in": "clip-b",
  "at": 90,
  "frames": 16,
  "props": {
    "columns": 8,
    "order": "wave",
    "stagger": 0.5,
    "reading": "ltr",
    "ease": "standard"
  }
}
```
