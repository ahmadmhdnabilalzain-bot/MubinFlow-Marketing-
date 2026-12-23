# Studio catalogue: Baked 2D physics

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## physics2d

Use for: Icons drop from above the frame, land, bounce and stack on the floor
of the canvas. The fall is worked out once, frame by frame, and played back,
so every render matches.
Never for: Text that must be read (it moves); a scene that needs a rigid
layout; shapes from a brand mark.
Languages: en and ar.

Properties:

- `count` (whole number, 1 to 40, default 10): How many icons drop.
- `seed` (whole number, 0 to 99999, default 1): Same seed, same drop.
- `gravity` (number, 1 to 60, default 18): Pull in metres a second squared
  (100 px a metre).
- `bounce` (number, 0 to 0.9, default 0.15): How lively a landing is, 0 to 1.
- `bin` (number, 0.2 to 1, default 0.5): Width of the floor the icons pile on,
  share of the canvas width (narrow piles higher).
- `colors` (text, default "#e8b04b,#2f8f83,#d9534f,#3b6ea5,#8a5fb0"): Icon
  colours, hex codes separated by commas.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "physics2d",
  "from": 0,
  "to": 89,
  "props": {
    "count": 10,
    "seed": 7
  }
}
```
