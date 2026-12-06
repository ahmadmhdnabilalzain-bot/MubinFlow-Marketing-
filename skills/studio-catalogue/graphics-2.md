# Studio catalogue: Graphics and data (part 2)

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## gfx-badge

Use for: A circle, burst, ribbon or tag with a price or percentage that pops
into place beside the product and then holds still.
Never for: A figure that is not true or not allowed in the market (prices and
discounts need sign-off); a price that changes while it is read; an idle
wobble.
Languages: en and ar.

Properties:

- `shape` (one of circle | burst | ribbon | tag, default "circle"): circle,
  burst, ribbon or tag.
- `figure` (text {text, lang}, required): The price or percentage; static once
  in.
- `caption` (text {text, lang}, optional): A small word under it: off, new.
- `x` (number, 0 to 1, default 0.5): Centre across the safe zone, 0 to 1.
- `y` (number, 0 to 1, default 0.5): Centre down the safe zone, 0 to 1.
- `size` (number, 160 to 560, default 340): Width of a circle or burst, px at
  1080 wide.
- `points` (whole number, 12 to 24, default 16): Points of a burst, 12 to 24.
- `rotation` (number, -12 to 12, default 0): Degrees, -12 to 12.
- `fill` (colour #rrggbb, default "#d92b3a"): Badge colour.
- `color` (colour #rrggbb, default "#ffffff"): Text colour.
- `shadow` (number, 0 to 0.4, default 0.25): Shadow strength, 0.2 to 0.3.
- `entryScale` (number, 0.5 to 1, default 0.8): Scale it pops in from, 0.8 to
  1.
- `overshoot` (number, 0 to 0.05, default 0.03): Overshoot of the pop, 0 to
  0.05.
- `popFrames` (whole number, 3 to 30, default 9): Frames of the pop (9).
- `delay` (whole number, 0 to 300, default 0): Frames before the pop.
- `exitFrames` (whole number, 0 to 60, default 6): Frames of fade at the clip
  end.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "gfx-badge",
  "from": 0,
  "to": 89,
  "props": {
    "shape": "burst",
    "figure": {
      "text": "30%",
      "lang": "en"
    },
    "caption": {
      "text": "OFF",
      "lang": "en"
    },
    "x": 0.75,
    "y": 0.3,
    "size": 360,
    "rotation": -8
  }
}
```

## gfx-counter

Use for: A figure that rolls to its value, odometer style, on a solid panel
with a label, then holds exactly on the final figure. Digits keep one width,
so nothing shifts.
Never for: A claim, a legal figure or a price a viewer must read (those stay
still); a count longer than the line it sits in.
Languages: en and ar.

Properties:

- `from` (number, 0 to 1000000000, default 0): Start value.
- `to` (number, 0 to 1000000000, required): End value; the roll lands exactly
  on it.
- `decimals` (whole number, 0 to 3, default 0): Digits after the point.
- `size` (number, 60 to 400, default 220): Figure size in px at the Latin
  scale.
- `y` (number, 0 to 1, default 0.5): Vertical centre of the panel in the safe
  zone, 0 to 1.
- `label` (text {text, lang}, optional): What the figure counts.
- `digits` (one of western | eastern, default "western"): Western or Eastern
  Arabic-Indic numerals.
- `delay` (whole number, 0 to 300, default 6): Frames before the roll starts.
- `duration` (whole number, 12 to 120, default 36): Frames the roll takes (30
  to 60).
- `ease` (an easing name, see the list above, default "expoOut"): Curve of the
  roll.
- `panel` (colour #rrggbb, default "#14202b"): Panel colour.
- `color` (colour #rrggbb, default "#ffffff"): Text colour.
- `accent` (colour #rrggbb, default "#f2b84b"): Accent rule colour.
- `exitFrames` (whole number, 0 to 60, default 0): Frames of fade at the clip
  end.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "gfx-counter",
  "from": 0,
  "to": 89,
  "props": {
    "from": 0,
    "to": 12480,
    "delay": 6,
    "duration": 36,
    "label": {
      "text": "guests hosted this year",
      "lang": "en"
    }
  }
}
```
