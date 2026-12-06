# Studio catalogue: Type in motion (part 2)

Generated from the components of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the
catalogue](studio-catalogue.md).

## bilingual-pair

Use for: The same line in English and Arabic stacked in one frame, one box and
one size, the leader first and the second 6 frames later.
Never for: More than 7 words a language or 4 lines in the frame (make two
files); Arabic sized by a copied percentage (the size comes from the font
entry measured scale).
Languages: en and ar.

Properties:

- `en` (text, required): The English line.
- `ar` (text, required): The Arabic line.
- `leader` (one of en | ar, default "ar"): Which language arrives first (the
  voice or the first audience).
- `size` (number, 40 to 300, default 120): Pixels at the Latin scale; Arabic
  follows the font entry scale.
- `y` (number, 0 to 1, default 0.5): Vertical centre in the safe zone, 0 to 1.
- `gap` (number, 0 to 2, default 0.25): Space between the lines, in em.
- `lag` (whole number, 0 to 30, default 6): Frames between the leader and the
  second.
- `align` (one of start | centre, default "centre"): start puts each at its
  own reading start.
- `color` (colour #rrggbb, default "#ffffff"): Text colour.
- `exitFrames` (whole number, 0 to 60, default 0): Frames of fade at the clip
  end.
- `scrim` (one of auto | none, default "auto"): auto puts a soft plate behind
  the text, darkened by what the picture under it measured; none leaves the
  picture alone (for type on a plain ground).
- `contrast` (number, 3 to 12, default 7): Contrast ratio the plate must reach
  behind the text. 7 holds on textured pictures; 4.5 is the floor.

Worked example (frames 0 to 74):

```json
{
  "id": "example",
  "component": "bilingual-pair",
  "from": 0,
  "to": 74,
  "props": {
    "en": "Open every day",
    "ar": "مفتوح كل يوم",
    "leader": "ar",
    "size": 120,
    "y": 0.5
  }
}
```

## caption

Use for: A caption line timed to word timings: a page of words, the spoken
word lit and nudged, the rest dimmed until said.
Never for: Words without timings (use headline); more than 7 words a page; a
language mixed inside one page.
Languages: en and ar.

Properties:

- `words` (list of {text, lang, from, to}, required): Words in reading order
  with first and last local frame of each; one language per clip.
- `perPage` (whole number, 1 to 7, default 5): Words on screen at once.
- `size` (number, 44 to 200, default 64): Pixels at the Latin scale; floor 44.
- `y` (number, 0 to 1, default 0.85): Vertical centre in the safe zone, 0 to
  1.
- `color` (colour #rrggbb, default "#ffffff"): Colour of a said word.
- `activeColor` (colour #rrggbb, default "#f2c14e"): Colour of the word being
  said.
- `dim` (number, 0.2 to 1, default 0.45): Opacity of a word not yet said.
- `exitFrames` (whole number, 0 to 60, default 0): Frames of fade at the clip
  end.
- `scrim` (one of auto | none, default "auto"): auto puts a soft plate behind
  the text, darkened by what the picture under it measured; none leaves the
  picture alone (for type on a plain ground).
- `contrast` (number, 3 to 12, default 7): Contrast ratio the plate must reach
  behind the text. 7 holds on textured pictures; 4.5 is the floor.

Worked example (frames 0 to 59):

```json
{
  "id": "example",
  "component": "caption",
  "from": 0,
  "to": 59,
  "props": {
    "words": [
      {
        "text": "Fresh",
        "lang": "en",
        "from": 4,
        "to": 14
      },
      {
        "text": "every",
        "lang": "en",
        "from": 15,
        "to": 24
      },
      {
        "text": "single",
        "lang": "en",
        "from": 25,
        "to": 38
      },
      {
        "text": "morning",
        "lang": "en",
        "from": 39,
        "to": 56
      }
    ],
    "size": 64,
    "y": 0.85
  }
}
```

## fact-list

Use for: A short stack of facts, one per line, each arriving after the one
before with a dot or a rule at its reading start: the three facts of a
listing, the three benefits of an offer.
Never for: More than five items or long sentences (a fact is two to four
words); a paragraph; a price (use counter).
Languages: en and ar.

Properties:

- `items` (list of text {text, lang}, 1 or 2, required): The facts, top to
  bottom, one language each (1 to 5).
- `size` (number, 44 to 200, default 84): Pixels at the Latin scale; shrunk to
  fit the safe width.
- `y` (number, 0 to 1, default 0.55): Vertical centre of the stack in the safe
  zone, 0 to 1.
- `gap` (number, 0.1 to 2, default 0.55): Space between facts, in em.
- `stagger` (whole number, 1 to 30, default 8): Frames between one fact and
  the next.
- `duration` (whole number, 1 to 60, default 14): Frames each fact takes to
  arrive.
- `travel` (number, 0 to 200, default 32): Distance in pixels a fact travels
  while arriving.
- `ease` (an easing name, see the list above, default "expoOut"): Curve of the
  arrival.
- `marker` (one of dot | rule | none, default "rule"): Mark at each fact: a
  dot, a short rule, or none.
- `markerColor` (colour #rrggbb, default "#e0a526"): Colour of the marks.
- `align` (one of start | centre, default "start"): start puts the stack at
  its reading start.
- `color` (colour #rrggbb, default "#ffffff"): Text colour.
- `exitFrames` (whole number, 0 to 60, default 0): Frames of fade at the clip
  end.
- `scrim` (one of auto | none, default "auto"): auto puts a soft plate behind
  the text, darkened by what the picture under it measured; none leaves the
  picture alone (for type on a plain ground).
- `contrast` (number, 3 to 12, default 7): Contrast ratio the plate must reach
  behind the text. 7 holds on textured pictures; 4.5 is the floor.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "fact-list",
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
    ],
    "size": 84,
    "y": 0.55
  }
}
```

## text-mask

Use for: Giant letters filled with the picture: footage or a photograph shows
through the words, over a dimming plate.
Never for: Small or thin type (the picture breaks the letter edge: use 200 px
or more and a bold weight); Arabic split into letters; body copy.
Languages: en and ar.

Properties:

- `text` (text {text, lang}, required): The words; \n breaks a line.
- `source` (source id, required): Id of a photograph, image or footage source.
- `size` (number, 200 to 700, default 360): Pixels at the Latin scale, fitted
  to the safe width.
- `y` (number, 0 to 1, default 0.5): Vertical centre in the safe zone, 0 to 1.
- `plate` (colour #rrggbb, default "#000000"): Colour of the plate that dims
  what is behind.
- `plateOpacity` (number, 0 to 1, default 0.55): Opacity of the plate.
- `reveal` (whole number, 1 to 90, default 20): Frames the letters take to
  open from the bottom.
- `exitFrames` (whole number, 0 to 60, default 0): Frames of fade at the clip
  end.

Worked example (frames 0 to 59):

```json
{
  "id": "example",
  "component": "text-mask",
  "from": 0,
  "to": 59,
  "props": {
    "text": {
      "text": "DAWN",
      "lang": "en"
    },
    "source": "scene",
    "size": 360,
    "y": 0.5
  }
}
```
