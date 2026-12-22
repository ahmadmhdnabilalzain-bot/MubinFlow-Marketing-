# Studio catalogue: Story films (part 2)

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## story-pile

Use for: Files, sheets and notes landing askew under a search, for the moment
an answer cannot be found.
Never for: Real file names, or a person's name.
Languages: en and ar.

Properties:

- `items` (list of text {text, lang}, 1 or 2, required): Up to six short file
  or note names.
- `query` (text {text, lang}, optional): What is being searched for.
- `at` (text, required): The frame each lands, by commas.
- `enterX` (whole number, -1200 to 1200, default 0): Where the moment comes
  from, px; 0 rises in place.
- `exitX` (whole number, -1200 to 1200, default 0): Where it leaves to, px; 0
  fades in place.
- `travel` (whole number, 0 to 40, default 18): Frames of arriving and
  leaving; 0 to hold.
- `ground` (colour #rrggbb, default "#10151c"): The brand ground colour.
- `ink` (colour #rrggbb, default "#f4f6f8"): The brand text colour.
- `accent` (colour #rrggbb, default "#f7c948"): The one accent colour.

Worked example (frames 0 to 119):

```json
{
  "id": "example",
  "component": "story-pile",
  "from": 0,
  "to": 119,
  "props": {
    "items": [
      {
        "text": "quotes_final.xlsx",
        "lang": "en"
      }
    ],
    "at": "10"
  }
}
```

## story-clock

Use for: A time of day set very large with its day: the moment a story happens
in.
Never for: A figure that is not a time of day.
Languages: en and ar.

Properties:

- `time` (text, required): The time, as 17:40.
- `day` (text {text, lang}, optional): The day or place under it.
- `start` (whole number, 0 to 600, default 4): Frame the first digit starts.
- `enterX` (whole number, -1200 to 1200, default 0): Where the moment comes
  from, px; 0 rises in place.
- `exitX` (whole number, -1200 to 1200, default 0): Where it leaves to, px; 0
  fades in place.
- `travel` (whole number, 0 to 40, default 18): Frames of arriving and
  leaving; 0 to hold.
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
- `action` (text {text, lang}, optional): What to do next, in the brand's own
  filed words.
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

## story-systems

Use for: Separate systems hanging apart with broken links, or flying together
into one system with a row for each part.
Never for: A copy of anyone's real screen, or naming a rival.
Languages: en and ar.

Properties:

- `names` (list of text {text, lang}, 1 or 2, required): The separate systems,
  two to nine.
- `notes` (list of text {text, lang}, 1 or 2, optional): One short line of
  what each holds.
- `one` (text {text, lang}, optional): The one system they become.
- `labels` (list of text {text, lang}, 1 or 2, optional): Each row of the one
  system.
- `values` (list of text {text, lang}, 1 or 2, optional): Who works in that
  row, on what.
- `joinAt` (whole number, -60 to 600, default 8): The frame they start to
  join.
- `enterX` (whole number, -1200 to 1200, default 0): Where the moment comes
  from, px; 0 rises in place.
- `exitX` (whole number, -1200 to 1200, default 0): Where it leaves to, px; 0
  fades in place.
- `travel` (whole number, 0 to 40, default 18): Frames of arriving and
  leaving; 0 to hold.
- `ground` (colour #rrggbb, default "#10151c"): The brand ground colour.
- `ink` (colour #rrggbb, default "#f4f6f8"): The brand text colour.
- `accent` (colour #rrggbb, default "#f7c948"): The one accent colour.

Worked example (frames 0 to 119):

```json
{
  "id": "example",
  "component": "story-systems",
  "from": 0,
  "to": 119,
  "props": {
    "names": [
      {
        "text": "Quotes",
        "lang": "en"
      },
      {
        "text": "Clients",
        "lang": "en"
      }
    ],
    "notes": [
      {
        "text": "On its own",
        "lang": "en"
      },
      {
        "text": "On its own",
        "lang": "en"
      }
    ]
  }
}
```

## story-app

Use for: A customer's own app on a phone in the scene: its name and what it
does, tile by tile.
Never for: A copy of a real screen, or anyone's real data.
Languages: en and ar.

Properties:

- `title` (text {text, lang}, required): The name of the app.
- `items` (list of text {text, lang}, 1 or 2, required): What it does; two to
  four short lines.
- `at` (text, required): The frame each tile arrives, by commas.
- `enterX` (whole number, -1200 to 1200, default 0): Where the moment comes
  from, px; 0 rises in place.
- `exitX` (whole number, -1200 to 1200, default 0): Where it leaves to, px; 0
  fades in place.
- `travel` (whole number, 0 to 40, default 18): Frames of arriving and
  leaving; 0 to hold.
- `ground` (colour #rrggbb, default "#10151c"): The brand ground colour.
- `ink` (colour #rrggbb, default "#f4f6f8"): The brand text colour.
- `accent` (colour #rrggbb, default "#f7c948"): The one accent colour.

Worked example (frames 0 to 119):

```json
{
  "id": "example",
  "component": "story-app",
  "from": 0,
  "to": 119,
  "props": {
    "title": {
      "text": "Your app",
      "lang": "en"
    },
    "items": [
      {
        "text": "Start a claim",
        "lang": "en"
      },
      {
        "text": "See your cover",
        "lang": "en"
      }
    ],
    "at": "8,24"
  }
}
```
