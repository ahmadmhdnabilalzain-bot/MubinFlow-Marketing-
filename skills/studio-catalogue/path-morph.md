# Studio catalogue: Path and shape morph

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## path-morph

Use for: One closed outline turns into another, such as a logo mark into a
circle and back. Both are resampled to the same number of points and matched
at the start, so the in-between shapes stay clean.
Never for: Shapes with holes or several parts (one outline each); a traced
raster logo; a mark the brand guards.
Languages: en and ar.

Properties:

- `fromShape` (one of path | circle | box, default "path"): First outline:
  path (yours), circle or box.
- `fromPath` (text, optional): For fromShape path: absolute commands M L H V C
  Q Z, any units; fitted into the box.
- `toShape` (one of path | circle | box, default "circle"): Second outline:
  path (yours), circle or box.
- `toPath` (text, optional): For toShape path: absolute commands M L H V C Q
  Z.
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
    "fromShape": "path",
    "fromPath": "M0 40 L40 0 L80 40 L40 80 Z",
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
