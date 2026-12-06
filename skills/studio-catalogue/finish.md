# Studio catalogue: Finish

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## vignette (finish)

Use for: Darkens the corners in linear light, smoothly, to hold the eye on the
middle of the frame.
Never for: Hiding a badly framed picture, or a strong dark ring (keep amount
modest: text near the edges loses contrast).

Properties:

- `amount` (number, 0 to 1, default 0.4): Light removed at the very corner, 0
  to 1.
- `radius` (number, 0 to 1.2, default 0.55): Distance from the centre, as a
  share of the way to a corner, inside which nothing changes.
- `feather` (number, 0.05 to 2, default 0.5): Distance over which the
  darkening builds up.

Worked entry, in the composition's "finish":

```json
{
  "id": "example",
  "kind": "vignette",
  "props": {
    "amount": 0.45,
    "radius": 0.55,
    "feather": 0.5
  }
}
```
