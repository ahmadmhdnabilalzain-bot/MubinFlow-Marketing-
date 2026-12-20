# Studio catalogue: Flow diagram

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## flow-diagram

Use for: The steps of a process as boxes shown one after another, each joined
to the next by a line that draws and then carries moving dots. Boxes sit on a
snake grid so a line is always one short run through a gap and never crosses a
label. Arabic mirrors the grid and reads right to left.
Never for: Branches, loops or merging paths (one chain of 2 to 8 steps); long
sentences in a box; a map or a chart of data.
Languages: en and ar.

Properties:

- `steps` (list of text {text, lang}, 1 or 2, required): One label for each
  step, 2 to 8, same language; \n for a second line.
- `cols` (whole number, 1 to 4, default 2): Boxes in a row (1 for a column, 2
  for a snake).
- `y` (number, 0 to 1, default 0.5): Vertical centre of the diagram in the
  safe zone, 0 to 1.
- `fill` (colour #rrggbb, default "#14202b"): Box colour.
- `line` (colour #rrggbb, default "#8fa6b8"): Line and arrow colour.
- `accent` (colour #rrggbb, default "#f2b84b"): Number badge and dot colour.
- `color` (colour #rrggbb, default "#ffffff"): Label colour.
- `digits` (one of western | eastern, default "western"): Western or Eastern
  Arabic-Indic numerals.
- `delay` (whole number, 0 to 120, default 6): Frames before the first box
  shows.
- `stepFrames` (whole number, 12 to 90, default 16): Frames from one box to
  the next (at least 12).
- `dotFrames` (whole number, 8 to 120, default 30): Frames a dot takes to
  cross one line.
- `dots` (whole number, 1 to 4, default 2): Dots on each line.
- `exitFrames` (whole number, 0 to 60, default 0): Frames of fade at the clip
  end.

Worked example (frames 0 to 119):

```json
{
  "id": "example",
  "component": "flow-diagram",
  "from": 0,
  "to": 119,
  "props": {
    "cols": 2,
    "stepFrames": 16,
    "delay": 6,
    "steps": [
      {
        "text": "Customer enquires",
        "lang": "en"
      },
      {
        "text": "Slot offered",
        "lang": "en"
      },
      {
        "text": "Deposit paid",
        "lang": "en"
      },
      {
        "text": "Booking confirmed",
        "lang": "en"
      },
      {
        "text": "Reminder sent",
        "lang": "en"
      }
    ]
  }
}
```
