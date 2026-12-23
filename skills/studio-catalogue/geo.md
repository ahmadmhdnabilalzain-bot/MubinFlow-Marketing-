# Studio catalogue: Map route and globe arcs

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## geo-route

Use for: A route drawn from one UAE city to another on a flat map, with a dot
at its head and both city names in English or Arabic.
Never for: Places outside the UAE; turn-by-turn directions; a map with roads
or coastline (the cities are the whole map).
Languages: en and ar.

Properties:

- `from` (one of dubai | abu-dhabi | sharjah | ajman | umm-al-quwain |
  ras-al-khaimah | fujairah | al-ain, default "dubai"): City the route starts
  in.
- `to` (one of dubai | abu-dhabi | sharjah | ajman | umm-al-quwain |
  ras-al-khaimah | fujairah | al-ain, default "abu-dhabi"): City the route
  ends in.
- `lang` (one of en | ar, default "en"): Language of the two city names.
- `x` (number, 0 to 1, default 0.05): Map left in the safe zone, 0 to 1.
- `y` (number, 0 to 1, default 0.2): Map top in the safe zone, 0 to 1.
- `w` (number, 0.05 to 1, default 0.9): Map width, share of the safe width.
- `h` (number, 0.05 to 1, default 0.6): Map height, share of the safe height.
- `color` (colour #rrggbb, default "#f2b84b"): Colour of the route.
- `width` (number, 1 to 40, default 10): Route width in px at 1080 wide.
- `bow` (number, -0.6 to 0.6, default 0.18): How far the route bends sideways,
  share of its length (0 is straight).
- `delay` (whole number, 0 to 300, default 6): Frames before the route starts.
- `duration` (whole number, 2 to 300, default 60): Frames the route takes to
  draw.
- `ease` (an easing name, see the list above, default "standard"): Curve of
  the drawing.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "geo-route",
  "from": 0,
  "to": 89,
  "props": {
    "from": "dubai",
    "to": "abu-dhabi",
    "lang": "en",
    "duration": 60
  }
}
```
