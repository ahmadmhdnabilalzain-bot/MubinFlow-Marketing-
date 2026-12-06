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
- `softness` (number, 0.02 to 0.2, default 0.1): Width of the edge in matte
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
    "softness": 0.1,
    "scale": 1,
    "mirror": false
  }
}
```
