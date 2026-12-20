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

## geo-globe

Use for: A globe over the UAE with arcs drawn between its cities, each arc
ending on its city, the globe turning slowly.
Never for: Arcs to places outside the UAE; flight tracking; a political map
with borders (only city points are drawn).
Languages: en and ar.

Properties:

- `arcs` (text, default "dubai>abu-dhabi, dubai>ras-al-khaimah,
  dubai>fujairah"): City pairs, "from>to" separated by commas, from: dubai,
  abu-dhabi, sharjah, ajman, umm-al-quwain, ras-al-khaimah, fujairah, al-ain.
- `lang` (one of en | ar, default "en"): Language of the city names.
- `labels` (true or false, default true): Write the city names.
- `x` (number, 0 to 1, default 0.05): Box left in the safe zone, 0 to 1.
- `y` (number, 0 to 1, default 0.15): Box top in the safe zone, 0 to 1.
- `w` (number, 0.05 to 1, default 0.9): Box width, share of the safe width.
- `h` (number, 0.05 to 1, default 0.7): Box height, share of the safe height.
- `color` (colour #rrggbb, default "#f2b84b"): Colour of the arcs.
- `width` (number, 1 to 30, default 7): Arc width in px at 1080 wide.
- `lift` (number, 0 to 3, default 0.8): How high an arc rises, as a share of
  its length.
- `zoom` (number, 0.02 to 3, default 1): Size against the fit of the arcs (1
  fills the box; under 0.1 shows the globe's edge).
- `tilt` (number, 0 to 60, default 14): Degrees the camera looks from the
  south of the cities, so a lifted arc rises on screen.
- `spin` (number, 0 to 40, default 4): Degrees the globe turns across the
  clip.
- `graticule` (number, 0.5 to 5, default 1): Grid spacing in degrees.
- `delay` (whole number, 0 to 300, default 6): Frames before the first arc
  starts.
- `duration` (whole number, 2 to 300, default 45): Frames each arc takes to
  draw.
- `stagger` (whole number, 0 to 100, default 12): Frames between one arc
  starting and the next.
- `ease` (an easing name, see the list above, default "standard"): Curve of
  the drawing.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "geo-globe",
  "from": 0,
  "to": 89,
  "props": {
    "arcs": "dubai>abu-dhabi, dubai>ras-al-khaimah, dubai>fujairah",
    "lang": "en"
  }
}
```
