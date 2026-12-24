# Studio catalogue: Recipes

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## recipe-hook-rise

Use for: Recipe H1: the hook in two short lines that rise in turn, 12 frames
each, 3 apart, on the expo-out curve; at rest by frame 18.
Never for: A hook that needs a product on screen first; body copy; three or
more lines.
Languages: en and ar.

Properties:

- `text` (text {text, lang}, required): Two short lines; \n breaks a line.
- `y` (number, 0 to 1, default 0.45): Vertical centre in the safe zone, 0 to
  1.

Worked example (frames 0 to 74):

```json
{
  "id": "example",
  "component": "recipe-hook-rise",
  "from": 0,
  "to": 74,
  "props": {
    "text": {
      "text": "Roasted slowly.\nServed fresh.",
      "lang": "en"
    }
  }
}
```

## recipe-hook-cascade

Use for: Recipe H2: one question or promise whose words land from the reading
start, 3 frames apart, 10 frames each; at rest by frame 40.
Never for: A line longer than eight words; two lines of equal weight.
Languages: en and ar.

Properties:

- `text` (text {text, lang}, required): The line; it wraps inside the safe
  width.
- `y` (number, 0 to 1, default 0.45): Vertical centre in the safe zone, 0 to
  1.

Worked example (frames 0 to 74):

```json
{
  "id": "example",
  "component": "recipe-hook-cascade",
  "from": 0,
  "to": 74,
  "props": {
    "text": {
      "text": "Fresh bread, every single morning",
      "lang": "en"
    }
  }
}
```

## recipe-price-count

Use for: Recipe P3: a price that counts up to its true figure in 30 frames
with the currency before it; static for the rest.
Never for: A price that is not true at the end value; a discount (use
recipe-offer-badge); a figure with decimals.
Languages: en and ar.

Properties:

- `to` (number, 1 to 10000000, required): The price, whole dirhams.
- `currency` (text {text, lang}, required): The currency mark, in the line
  language.
- `digits` (one of western | eastern, default "western"): Western for prices
  unless the brief says otherwise.
- `y` (number, 0 to 1, default 0.45): Vertical centre in the safe zone, 0 to
  1.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "recipe-price-count",
  "from": 0,
  "to": 89,
  "props": {
    "to": 450,
    "currency": {
      "text": "AED",
      "lang": "en"
    }
  }
}
```

## recipe-offer-badge

Use for: Recipe O1: an offer in a circle that pops in 9 frames and then stays
still, three per cent overshoot.
Never for: A badge without a real, dated offer behind it; two badges in one
frame.
Languages: en and ar.

Properties:

- `figure` (text {text, lang}, required): The figure: a percentage or a price.
- `caption` (text {text, lang}, optional): One small word under it.
- `y` (number, 0 to 1, default 0.4): Centre down the safe zone, 0 to 1.

Worked example (frames 0 to 74):

```json
{
  "id": "example",
  "component": "recipe-offer-badge",
  "from": 0,
  "to": 74,
  "props": {
    "figure": {
      "text": "30%",
      "lang": "en"
    },
    "caption": {
      "text": "OFF",
      "lang": "en"
    }
  }
}
```

## recipe-list-reveal

Use for: Recipe L1: up to four facts, each 14 frames, 8 apart, from the
reading start with a short rule as the marker.
Never for: More than four facts; sentences; figures that need a chart.
Languages: en and ar.

Properties:

- `items` (list of text {text, lang}, 1 to 4, required): The facts, one
  language each (1 to 4).
- `y` (number, 0 to 1, default 0.45): Vertical centre in the safe zone, 0 to
  1.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "recipe-list-reveal",
  "from": 0,
  "to": 89,
  "props": {
    "items": [
      {
        "text": "5 bedrooms",
        "lang": "en"
      },
      {
        "text": "Private pool",
        "lang": "en"
      },
      {
        "text": "Ready to move in",
        "lang": "en"
      }
    ]
  }
}
```

## recipe-proof-figure

Use for: Recipe R1: one true figure rolled in 36 frames on a panel with its
label; the label is what is counted.
Never for: A figure without a source held by the client; two figures at once.
Languages: en and ar.

Properties:

- `to` (number, 1 to 1000000000, required): The figure, whole number.
- `label` (text {text, lang}, required): What the figure counts.
- `digits` (one of western | eastern, default "western"): Western or Eastern
  Arabic-Indic.
- `y` (number, 0 to 1, default 0.45): Vertical centre in the safe zone, 0 to
  1.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "recipe-proof-figure",
  "from": 0,
  "to": 89,
  "props": {
    "to": 12480,
    "label": {
      "text": "guests hosted this year",
      "lang": "en"
    }
  }
}
```

## recipe-key-word

Use for: Recipe H4: one word in a line is underlined 14 frames after the line
is at rest, from the reading start.
Never for: More than one marked word; a line that has not been read yet; a
colour that fails contrast.
Languages: en and ar.

Properties:

- `text` (text {text, lang}, required): One line.
- `word` (whole number, 0 to 40, required): Which word, from 0 in reading
  order.
- `y` (number, 0 to 1, default 0.45): Vertical centre in the safe zone, 0 to
  1.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "recipe-key-word",
  "from": 0,
  "to": 89,
  "props": {
    "text": {
      "text": "Ready in 24 hours",
      "lang": "en"
    },
    "word": 2
  }
}
```
