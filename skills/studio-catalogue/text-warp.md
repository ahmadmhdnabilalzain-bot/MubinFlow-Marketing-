# Studio catalogue: Warped type

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## text-warp

Use for: A hero line bent along an arc, a travelling wave, a flag pinned where
reading starts, or a bulge. The line is drawn whole and then moved, so Arabic
stays joined; it eases in from flat.
Never for: Body copy or small print (bending lowers legibility); more than two
lines; text that must stay selectable or exact at the edge pixel; words that
arrive one by one.
Languages: en and ar.

Properties:

- `text` (text {text, lang}, required): One or two lines; \n breaks a line.
  Each line is drawn whole.
- `size` (number, 60 to 360, default 130): Pixels at the Latin scale; shrunk
  to fit the width.
- `y` (number, 0 to 1, default 0.5): Vertical centre in the safe zone, 0 top
  to 1 bottom.
- `kind` (one of arc | wave | flag | bulge, default "arc"): arc bends the line
  over a curve; wave sends a sine along it; flag is a wave pinned where
  reading starts; bulge swells the middle.
- `amount` (number, -1 to 1.5, default 0.6): Strength, 0 flat; negative
  reverses an arc or wave and pinches a bulge.
- `cycles` (number, 0.5 to 4, default 1.5): Waves across the line (wave and
  flag).
- `period` (whole number, 0 to 240, default 60): Frames a wave takes to travel
  one cycle; 0 holds it.
- `buildIn` (whole number, 0 to 90, default 24): Frames to ease from flat to
  the amount; 0 starts bent.
- `color` (colour #rrggbb, default "#ffffff"): Text colour.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "text-warp",
  "from": 0,
  "to": 89,
  "props": {
    "text": {
      "text": "Dubai after dark",
      "lang": "en"
    },
    "size": 130,
    "y": 0.45,
    "kind": "arc",
    "amount": 0.6
  }
}
```
