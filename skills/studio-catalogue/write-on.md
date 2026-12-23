# Studio catalogue: Write-on

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## write-on

Use for: One word or short line is written on: its edge is drawn shape after
shape from the side it is read from (left for English, right for Arabic), then
filled; the last frame is the plain word.
Never for: More than one line; body copy; text that must stay selectable or
change at run time (the outline is made before the render, from the font, for
one fixed word).
Languages: en and ar.

Properties:

- `text` (text {text, lang}, required): The word, one line; it says which way
  it is read.
- `outline` (text, required): Path data of the whole word, shaped as one run
  by our shaper (vector-kit, Noto Sans Bold, 200 units); any other path is
  refused.
- `outlineWidth` (number, 1 to 100000, required): Advance of the outline, in
  its own units.
- `outlineAscent` (number, 0 to 100000, required): Room above the baseline, in
  its units.
- `outlineDescent` (number, 0 to 100000, required): Room below the baseline,
  in its units.
- `span` (number, 0.2 to 1, default 0.8): Share of the safe width the word
  spans.
- `y` (number, 0 to 1, default 0.5): Vertical centre in the safe zone, 0 top
  to 1 bottom.
- `align` (one of start | centre, default "centre"): Placement inside the safe
  width.
- `color` (colour #rrggbb, default "#ffffff"): Colour of the edge and the
  fill.
- `edge` (number, 0 to 24, default 5): Width in pixels of the drawn edge; 0
  writes the fill only.
- `delay` (whole number, 0 to 90, default 6): Frames before the writing
  starts.
- `duration` (whole number, 12 to 180, default 48): Frames the writing takes.
- `ease` (an easing name, see the list above, default "standard"): Curve of
  the writing.

Worked example (frames 0 to 71):

```json
{
  "id": "example",
  "component": "write-on",
  "from": 0,
  "to": 71,
  "props": {
    "text": {
      "text": "Dubai",
      "lang": "en"
    },
    "outline": "<2655 characters of path data>",
    "outlineWidth": 582.4,
    "outlineAscent": 159,
    "outlineDescent": 8,
    "y": 0.4
  }
}
```
