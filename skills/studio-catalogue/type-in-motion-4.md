# Studio catalogue: Type in motion (part 4)

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## text-range

Use for: One animator behind many looks: a window travels over the lines,
words or letters and pushes each unit it covers away from rest by an offset,
scale, turn, opacity or blur. The default shape sweeps the window off the end
so units settle in order, softly.
Never for: Arabic by letter (refused: joins would break); random order on body
copy (reading order is lost); long text.
Languages: en and ar.

Properties:

- `text` (text {text, lang}, required): The words and their language; \n
  breaks a line.
- `size` (number, 50 to 300, default 120): Pixels at the Latin scale; shrunk
  to fit.
- `y` (number, 0 to 1, default 0.5): Vertical centre in the safe zone, 0 to 1.
- `align` (one of start | centre, default "centre"): Alignment inside the safe
  width.
- `color` (colour #rrggbb, default "#ffffff"): Text colour.
- `unit` (one of line | word | letter, default "word"): What the window
  selects. Arabic: line or word.
- `shape` (one of square | ramp-up | ramp-down | triangle | round | smooth,
  default "smooth"): Profile of the window across its width.
- `start` (number, 0 to 100, default 0): Window start, percent of the text.
- `end` (number, 0 to 100, default 100): Window end, percent of the text.
- `offsetFrom` (number, -200 to 200, default -20): Window shift at frame 0,
  percent.
- `offsetTo` (number, -200 to 200, default 100): Window shift when the sweep
  is done, percent.
- `smoothness` (number, 0 to 100, default 50): Soft edge of the window,
  percent of its width.
- `frames` (whole number, 6 to 90, default 36): Frames the window takes to
  travel.
- `fromY` (number, -200 to 200, default 40): Pixels a covered unit is moved
  (down for Latin, to the right for Arabic).
- `fromScale` (number, 0.5 to 2, default 1): Scale of a fully covered unit.
- `fromTurn` (number, -30 to 30, default 0): Degrees a fully covered unit is
  turned.
- `fromOpacity` (number, 0 to 1, default 0): Opacity of a fully covered unit.
- `fromBlur` (number, 0 to 20, default 0): Blur in pixels of a fully covered
  unit; 0 for none. Reading text is never blurred at rest.
- `random` (true or false, default false): Shuffle which unit sits where in
  the window.
- `seed` (whole number, 1 to 9999, default 1): Shuffle seed.
- `panel` (one of none | solid, default "none"): solid sets the words on a
  flat designed panel with a radius and a soft shadow; none leaves the picture
  alone (the default: place the text where the picture is calm).
- `panelColor` (colour #rrggbb, default "#101114"): Colour of the solid panel;
  text must contrast with it.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "text-range",
  "from": 0,
  "to": 89,
  "props": {
    "text": {
      "text": "Cut to order.\nPacked with care.",
      "lang": "en"
    },
    "unit": "word",
    "shape": "smooth",
    "smoothness": 60,
    "fromY": 40,
    "fromOpacity": 0,
    "frames": 36,
    "offsetFrom": -20,
    "offsetTo": 100,
    "size": 120,
    "y": 0.4
  }
}
```
