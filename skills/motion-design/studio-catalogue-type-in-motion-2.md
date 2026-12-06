# Studio catalogue: Type in motion (part 2)

Generated from the components of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the
catalogue](studio-catalogue.md).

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
