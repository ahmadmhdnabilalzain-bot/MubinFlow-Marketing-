# Studio catalogue: Data race

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## data-bar-race

Use for: A ranking that changes over steps: rows grow and overtake one another
on a single fixed scale, each row in its own slot (no two bars overlap), the
step title above. Arabic reads right to left, bars growing from the right.
Never for: A scale that changes part-way; so many rows that names turn small;
negative values; real figures presented as measured without a source.
Languages: en and ar.

Properties:

- `values` (text, required): One line of numbers for each step, in the order
  of labels; numbers split by commas, steps by semicolons.
- `labels` (list of text {text, lang}, 2 or more, required): One name for each
  row (2 or more), same language.
- `stepLabels` (list of text {text, lang}, 2 or more, required): One title for
  each step, such as a week.
- `max` (number, 0.0001 to 1000000000, optional): Top of the one scale; the
  largest value in the data when left out. Never below the data.
- `highlight` (whole number, -1 to 999, default -1): Index of the row in the
  accent colour, from 0; -1 colours them all.
- `decimals` (whole number, 0 to 2, default 0): Digits after the point.
- `unit` (text, optional): Text after each value, such as k or % (Latin).
- `y` (number, 0 to 1, default 0.5): Vertical centre of the panel in the safe
  zone, 0 to 1.
- `panel` (colour #rrggbb, default "#14202b"): Panel colour.
- `bar` (colour #rrggbb, default "#8fa6b8"): Colour of rows that are not
  highlighted.
- `accent` (colour #rrggbb, default "#f2b84b"): Colour of the highlighted row.
- `color` (colour #rrggbb, default "#ffffff"): Text colour.
- `digits` (one of western | eastern, default "western"): Western or Eastern
  Arabic-Indic numerals.
- `stepFrames` (whole number, 4 to 90, default 12): Frames from one step to
  the next.
- `delay` (whole number, 0 to 90, default 8): Frames before the first step
  moves.
- `exitFrames` (whole number, 0 to 60, default 0): Frames of fade at the clip
  end.

Worked example (frames 0 to 119):

```json
{
  "id": "example",
  "component": "data-bar-race",
  "from": 0,
  "to": 119,
  "props": {
    "values": "10, 20, 30; 25, 22, 35; 40, 30, 38",
    "labels": [
      {
        "text": "Dubai Cafe",
        "lang": "en"
      },
      {
        "text": "Souk Foods",
        "lang": "en"
      },
      {
        "text": "Gulf Fit",
        "lang": "en"
      }
    ],
    "stepLabels": [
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
      }
    ],
    "highlight": 0,
    "unit": "k"
  }
}
```
