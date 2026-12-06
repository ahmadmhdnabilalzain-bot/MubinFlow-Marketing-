# Studio catalogue: Transitions and joins (part 2)

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## luma-matte-wipe (join)

Use for: A texture decides where the next picture arrives: it shows first
where the matte is dark and last where it is light, through a threshold that
rises across the window. The mattes are made here from a seed (cloud, grain,
streaks), so no stock matte and no licence is involved.
Never for: Text over the matte edge (hold text off screen through the window);
a brand that wants calm (use dissolve); a matte that fights the picture (grain
over a fine pattern).

Properties:

- `matte` (one of cloud | grain | streaks, default "cloud"): cloud (soft,
  organic), grain (fine) or streaks (long, directional).
- `seed` (whole number, 0 to 9999, default 7): Seed of the matte: the same
  seed is the same matte.
- `softness` (number, 0.02 to 0.2, default 0.14): Width of the edge in matte
  brightness, 0.02 to 0.2.
- `scale` (number, 0.5 to 2, default 1): Size of the matte against the frame,
  0.5 to 2.
- `mirror` (true or false, default false): Mirror the matte across the frame,
  for an Arabic piece.

Worked entry, in the composition's "joins" (clips "clip-a" and "clip-b" are on
the tracks):

```json
{
  "id": "example",
  "kind": "luma-matte-wipe",
  "out": "clip-a",
  "in": "clip-b",
  "at": 90,
  "frames": 16,
  "props": {
    "matte": "cloud",
    "seed": 7,
    "softness": 0.14,
    "scale": 1,
    "mirror": false
  }
}
```

## shape-match (join)

Use for: A match cut with an assist: a shape in the old picture (a lid, a
ring, a door, a screen) and a similar one in the new are lined up on the cut,
so the cut is invisible, and the new picture then settles to its own place
over the window, which hides the small mismatch. The cut falls on the second
frame of the window.
Never for: Shapes that are not alike (a forced match is seen as one); a new
picture that would not fill the frame once placed (the join refuses that);
text on screen at the cut.

Properties:

- `ax` (number, 0 to 1, required): Left of the shape in the old picture, as a
  share of the frame width.
- `ay` (number, 0 to 1, required): Top of the shape in the old picture, as a
  share of the frame height.
- `aw` (number, 0.02 to 1, required): Width of that shape, as a share of the
  frame width.
- `ah` (number, 0.02 to 1, required): Height of that shape, as a share of the
  frame height.
- `bx` (number, 0 to 1, required): Left of the shape in the new picture.
- `by` (number, 0 to 1, required): Top of the shape in the new picture.
- `bw` (number, 0.02 to 1, required): Width of the shape in the new picture.
- `bh` (number, 0.02 to 1, required): Height of the shape in the new picture.

Worked entry, in the composition's "joins" (clips "clip-a" and "clip-b" are on
the tracks):

```json
{
  "id": "example",
  "kind": "shape-match",
  "out": "clip-a",
  "in": "clip-b",
  "at": 90,
  "frames": 9,
  "props": {
    "ax": 0.3,
    "ay": 0.3,
    "aw": 0.3,
    "ah": 0.2,
    "bx": 0.35,
    "by": 0.35,
    "bw": 0.2,
    "bh": 0.15
  }
}
```
