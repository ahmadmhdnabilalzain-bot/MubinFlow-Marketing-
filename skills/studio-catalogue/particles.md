# Studio catalogue: Particles

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## particles

Use for: Confetti that bursts and falls, dust that drifts and glints, or
sparks that fly and die, drawn on one canvas over the picture. Seeded: the
same seed is the same frames. The count never passes the cap; clamp keeps
every particle inside the safe zone.
Never for: Covering type (keep particles clear of text with clamp or the layer
order); real smoke, water or fire; hiding a weak picture.
Languages: en and ar.

Properties:

- `kind` (one of confetti | dust | sparks, default "confetti"): What flies:
  confetti, dust or sparks.
- `seed` (whole number, 0 to 999999, default 1): Seed: the same number gives
  the same frames.
- `count` (whole number, 1 to 400, default 120): Particles wanted (never more
  than cap).
- `cap` (whole number, 1 to 400, default 240): Most particles ever alive at
  once.
- `x` (number, -0.5 to 1.5, default 0.5): Burst point across the frame, 0 left
  to 1 right; the centre of the area for dust.
- `y` (number, -0.5 to 1.5, default 0.55): Burst point down the frame, 0 top
  to 1 bottom.
- `area` (number, 0.05 to 2, default 1): Dust: share of the frame it is spread
  over.
- `angle` (number, -360 to 360, default 0): Direction in degrees: 0 up, 90
  right, 180 down.
- `spread` (number, 0 to 360, default 70): Width of the fan in degrees
  (confetti, sparks).
- `speed` (number, 0 to 4, default 1.1): Launch speed in frame widths a
  second.
- `gravity` (number, -2 to 6, default 1.6): Pull down in frame widths a second
  squared; below 0 rises.
- `drag` (number, 0.01 to 12, default 0.9): Air drag: higher slows a particle
  sooner.
- `size` (number, 1 to 120, default 18): Particle size in pixels on a 1080
  wide frame.
- `spin` (number, 0 to 1440, default 360): Confetti turning, degrees a second.
- `sway` (number, 0 to 200, default 12): Side to side flutter, pixels on a
  1080 wide frame.
- `delay` (whole number, 0 to 600, default 0): Frames before the first
  particle is born.
- `burst` (whole number, 0 to 120, default 4): Frames over which confetti and
  sparks are born.
- `life` (whole number, 4 to 600, default 80): Frames a particle lives.
- `loop` (true or false, default false): Reborn when they die, for steady
  dust.
- `clamp` (true or false, default false): Keep every particle inside the safe
  zone.
- `opacity` (number, 0 to 1, default 1): Peak strength, 0 to 1.
- `color` (colour #rrggbb, default "#f2c14e"): First colour.
- `accent` (colour #rrggbb, default "#e4572e"): Second colour.
- `tint` (colour #rrggbb, default "#ffffff"): Third colour.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "particles",
  "from": 0,
  "to": 89,
  "props": {
    "kind": "confetti",
    "seed": 7,
    "count": 120,
    "x": 0.5,
    "y": 0.45
  }
}
```
