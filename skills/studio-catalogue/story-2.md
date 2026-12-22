# Studio catalogue: Story films (part 2)

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## story-clock

Use for: A time of day set very large with its day: the moment a story happens
in.
Never for: A figure that is not a time of day.
Languages: en and ar.

Properties:

- `time` (text, required): The time, as 17:40.
- `day` (text {text, lang}, optional): The day or place under it.
- `start` (whole number, 0 to 600, default 4): Frame the first digit starts.
- `exitFrames` (whole number, 0 to 30, default 6): Frames in which the beat
  lifts and fades away; 0 to hold.
- `ground` (colour #rrggbb, default "#10151c"): The brand ground colour.
- `ink` (colour #rrggbb, default "#f4f6f8"): The brand text colour.
- `accent` (colour #rrggbb, default "#f7c948"): The one accent colour.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "story-clock",
  "from": 0,
  "to": 89,
  "props": {
    "time": "17:40",
    "day": {
      "text": "Thursday",
      "lang": "en"
    }
  }
}
```

## story-end

Use for: The last card of a story film: the client's wordmark, one accent rule
and the product's name.
Never for: A price, an offer or terms (use the end card).
Languages: en and ar.

Properties:

- `wordmark` (text, optional): The wordmark as SVG text.
- `name` (text {text, lang}, required): The brand name, drawn when there is no
  wordmark.
- `product` (text {text, lang}, optional): One line under the rule.
- `ground` (colour #rrggbb, default "#10151c"): The brand ground colour.
- `ink` (colour #rrggbb, default "#f4f6f8"): The brand text colour.
- `accent` (colour #rrggbb, default "#f7c948"): The one accent colour.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "story-end",
  "from": 0,
  "to": 89,
  "props": {
    "name": {
      "text": "MubinFlow",
      "lang": "en"
    }
  }
}
```
