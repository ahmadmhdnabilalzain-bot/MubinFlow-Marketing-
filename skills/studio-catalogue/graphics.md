# Studio catalogue: Graphics and data

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## gfx-stroke

Use for: A line, outline or path drawn from nothing along its length, or a
segment that travels along it, with echoes that follow at an offset. Arabic
lines draw from the right.
Never for: A traced raster logo (the edges wobble); a fill with no stroke; a
mark the brand guards (use the logo reveal).
Languages: en and ar.

Properties:

- `shape` (one of underline | swash | circle | box | path, default
  "underline"): underline, swash (a gentle brush curve), circle (an ellipse in
  the box), box (rounded) or path (your drawing).
- `taper` (number, 0 to 0.5, default 0): Share of the path at each end that
  narrows to a point (0 is an even stroke).
- `path` (text, optional): For shape path: absolute commands M L H V C Q Z,
  any units; fitted into the box.
- `x` (number, 0 to 1, default 0.1): Box left in the safe zone, 0 to 1.
- `y` (number, 0 to 1, default 0.5): Box top in the safe zone, 0 to 1.
- `w` (number, 0.01 to 1, default 0.8): Box width, share of the safe width.
- `h` (number, 0.001 to 1, default 0.02): Box height, share of the safe
  height.
- `width` (number, 2 to 24, default 6): Stroke width in px at 1080 wide.
- `cap` (one of round | butt, default "round"): Stroke ends.
- `color` (colour #rrggbb, default "#e8b04b"): Stroke colour.
- `colorTo` (colour #rrggbb, optional): End colour of a gradient along the
  stroke.
- `mode` (one of draw | travel, default "draw"): draw grows the line; travel
  moves a segment of it.
- `segment` (number, 0.05 to 0.9, default 0.25): Travel: length of the
  segment, share of the path.
- `delay` (whole number, 0 to 300, default 0): Frames before the first copy
  starts.
- `duration` (whole number, 6 to 120, default 24): Frames one copy takes (15
  to 30 reads well).
- `ease` (an easing name, see the list above, default "standard"): Curve of
  the draw; travel is always linear.
- `copies` (whole number, 1 to 12, default 1): Copies, each starting copyDelay
  frames later.
- `copyDelay` (whole number, 0 to 30, default 3): Frames between copies (2 to
  4).
- `copyDx` (number, -80 to 80, default 0): Each copy is moved this many px
  across.
- `copyDy` (number, -80 to 80, default 12): Each copy is moved this many px
  down.
- `copyFade` (number, 0 to 0.9, default 0.5): Opacity lost by the last copy, 0
  to 0.9.
- `direction` (one of ltr | rtl, default "ltr"): rtl draws from the right
  (Arabic).
- `exitFrames` (whole number, 0 to 60, default 0): Frames of fade at the clip
  end.

Worked example (frames 0 to 59):

```json
{
  "id": "example",
  "component": "gfx-stroke",
  "from": 0,
  "to": 59,
  "props": {
    "shape": "swash",
    "x": 0.12,
    "y": 0.5,
    "w": 0.76,
    "h": 0.02,
    "width": 18,
    "taper": 0.3,
    "color": "#f2b84b",
    "colorTo": "#ff7a45",
    "duration": 24
  }
}
```

## gfx-chart

Use for: Bars, a line or a donut that build mark by mark on a solid designed
panel: zero baseline, one scale, no overshoot, the value of each mark in after
it settles. Arabic reads right to left; portrait gets rows, not squeezed
columns.
Never for: A truncated axis; more than 6 bars or 5 donut slices; a comparison
that changes scale part-way; negative values.
Languages: en and ar.

Properties:

- `type` (one of bar | line | donut, default "bar"): bar, line or donut.
- `layout` (one of rows | columns, default "rows"): Bars: rows (portrait) or
  columns.
- `values` (text, required): Numbers separated by commas, one per label.
- `labels` (list of text {text, lang}, 1 or 2, required): One label per value,
  in the order shown.
- `max` (number, 0.0001 to 1000000000, optional): Top of the bar scale; the
  largest value when left out. Never below the data.
- `highlight` (whole number, -1 to 5, default -1): Index of the mark in the
  accent colour, from 0; -1 colours them all.
- `decimals` (whole number, 0 to 2, default 0): Digits after the point.
- `unit` (text, optional): Text after each value, such as % (Latin).
- `y` (number, 0 to 1, default 0.5): Vertical centre of the panel in the safe
  zone, 0 to 1.
- `panel` (colour #rrggbb, default "#14202b"): Panel colour.
- `bar` (colour #rrggbb, default "#8fa6b8"): Colour of marks that are not
  highlighted.
- `accent` (colour #rrggbb, default "#f2b84b"): Colour of the highlighted
  mark.
- `color` (colour #rrggbb, default "#ffffff"): Text colour.
- `digits` (one of western | eastern, default "western"): Western or Eastern
  Arabic-Indic numerals.
- `stagger` (whole number, 0 to 12, default 3): Frames between marks (2 to 4).
- `grow` (whole number, 6 to 60, default 15): Frames one mark takes to grow
  (12 to 18).
- `labelFrames` (whole number, 1 to 30, default 6): Frames a value takes to
  come in after its mark settles.
- `exitFrames` (whole number, 0 to 60, default 0): Frames of fade at the clip
  end.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "gfx-chart",
  "from": 0,
  "to": 89,
  "props": {
    "type": "bar",
    "layout": "rows",
    "values": "42, 58, 75, 91",
    "labels": [
      {
        "text": "Week 1",
        "lang": "en"
      },
      {
        "text": "Week 2",
        "lang": "en"
      },
      {
        "text": "Week 3",
        "lang": "en"
      },
      {
        "text": "Week 4",
        "lang": "en"
      }
    ],
    "highlight": 3,
    "unit": "%"
  }
}
```

## gfx-callout

Use for: A mark drawn round or to the thing it points at (a circle, underline,
box, bracket, highlight or cross), with a leader line to one short label on a
solid pill.
Never for: More than three marks in one beat; a mark that covers the thing it
points at (the highlight is see-through, the rest only outline); long copy.
Languages: en and ar.

Properties:

- `kind` (one of circle | underline | box | bracket | highlight | crossed-off,
  default "circle"): The mark.
- `x` (number, 0 to 1, required): Target left, share of the canvas width.
- `y` (number, 0 to 1, required): Target top, share of the canvas height.
- `w` (number, 0.02 to 1, required): Target width, share of the canvas width.
- `h` (number, 0.01 to 1, required): Target height, share of the canvas
  height.
- `padding` (number, 4 to 40, default 12): Gap between target and mark, px at
  1080 (6 to 16).
- `roughness` (number, 0 to 2, default 0): Hand-drawn bend, 0 (clean) to 2.
- `seed` (whole number, 1 to 9999, default 7): Seed of the bend: the same
  seed, the same hand.
- `width` (number, 2 to 8, default 4): Stroke width in px at 1080 wide (2 to
  5).
- `color` (colour #rrggbb, default "#f2b84b"): Mark colour.
- `label` (text {text, lang}, optional): One short label on a pill.
- `labelSide` (one of above | below, default "above"): The label above or
  below the mark.
- `labelColor` (colour #rrggbb, default "#14202b"): Label text colour.
- `labelPanel` (colour #rrggbb, default "#f2b84b"): Label pill colour.
- `delay` (whole number, 0 to 300, default 0): Frames before the mark starts.
- `draw` (whole number, 4 to 60, default 12): Frames the mark takes to draw (9
  to 15).
- `exitFrames` (whole number, 0 to 60, default 6): Frames of fade at the clip
  end.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "gfx-callout",
  "from": 0,
  "to": 89,
  "props": {
    "kind": "circle",
    "x": 0.3,
    "y": 0.42,
    "w": 0.4,
    "h": 0.12,
    "roughness": 1,
    "label": {
      "text": "Fresh daily",
      "lang": "en"
    }
  }
}
```
