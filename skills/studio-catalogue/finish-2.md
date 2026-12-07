# Studio catalogue: Finish (part 2)

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## glitch (finish)

Use for: A short digital break of 3 to 6 frames: bands of the picture slip
sideways, red and blue part, then it is clean.
Never for: Calm brands, text that must be read during the burst, or anything
that flashes: bands only move and part, they do not brighten. Cannot exclude
one layer: spare rows instead.

Properties:

- `at` (whole number, 0 to 100000, required): First frame of the first burst.
- `frames` (whole number, 3 to 6, default 4): Length of a burst, 3 to 6
  frames.
- `bands` (whole number, 3 to 12, default 6): Bands that slip.
- `shift` (number, 0.02 to 0.08, default 0.05): Largest slip as a share of the
  width.
- `split` (number, 4 to 16, default 8): Red and blue part by this many pixels
  in a band.
- `repeat` (whole number, 1 to 2, default 1): Bursts: 1 or 2.
- `gap` (whole number, 3 to 30, default 8): Clean frames between two bursts.
- `spareTop` (number, 0 to 0.5, default 0): Share of the height kept clean at
  the top.
- `spareBottom` (number, 0 to 0.5, default 0): Share of the height kept clean
  at the bottom (a logo, a price).

Worked entry, in the composition's "finish":

```json
{
  "id": "example",
  "kind": "glitch",
  "from": 90,
  "to": 110,
  "props": {
    "at": 92,
    "frames": 4,
    "bands": 6,
    "shift": 0.05,
    "split": 8,
    "repeat": 1,
    "spareTop": 0.2,
    "spareBottom": 0.3
  }
}
```
