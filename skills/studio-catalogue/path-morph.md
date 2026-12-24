# Studio catalogue: Path and shape morph

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## path-morph

Use for: One of our fixed outlines, a box or a circle, turns into the other
and back. Both are resampled to the same number of points and matched at the
start, so the in-between shapes stay clean.
Never for: A picture of a thing, or a logo (use the logo reveal).
Languages: en and ar.

Properties:

- `fromShape` (one of circle | box, default "box"): First outline: circle or
  box.
- `toShape` (one of circle | box, default "circle"): Second outline: circle or
  box.
- `points` (whole number, 8 to 512, default 128): Points each outline is
  resampled to (64 to 256 is smooth).
- `x` (number, 0 to 1, default 0.25): Box left in the safe zone, 0 to 1.
- `y` (number, 0 to 1, default 0.3): Box top in the safe zone, 0 to 1.
- `w` (number, 0.01 to 1, default 0.5): Box width, share of the safe width.
- `h` (number, 0.01 to 1, default 0.4): Box height, share of the safe height.
- `fill` (colour #rrggbb, default "#e8b04b"): Fill colour of the shape.
- `stroke` (colour #rrggbb, optional): Outline colour (none when left out).
- `strokeWidth` (number, 1 to 24, default 4): Outline width in px at 1080
  wide.
- `delay` (whole number, 0 to 300, default 0): Frames before the morph starts.
- `duration` (whole number, 2 to 240, default 24): Frames of one way (24 reads
  well).
- `ease` (an easing name, see the list above, default "standard"): Curve of
  the morph.
- `back` (true or false, default false): Return to the first outline after the
  second.

Worked example (frames 0 to 59):

```json
{
  "id": "example",
  "component": "path-morph",
  "from": 0,
  "to": 59,
  "props": {
    "fromShape": "box",
    "toShape": "circle",
    "x": 0.3,
    "y": 0.35,
    "w": 0.4,
    "h": 0.3,
    "fill": "#f2b84b",
    "duration": 24,
    "back": true
  }
}
```
