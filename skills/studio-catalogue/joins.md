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
