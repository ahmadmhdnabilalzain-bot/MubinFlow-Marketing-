# Studio catalogue: Brand

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## lower-third

Use for: A name and role card that wipes in from the reading start and out
again, mirrored for Arabic.
Never for: A caption (use caption); more than two lines; sitting below the
safe zone of the destination.
Languages: en and ar.

Properties:

- `name` (text {text, lang}, required): The name line.
- `role` (text {text, lang}, required): The role line, in either language.
- `size` (number, 44 to 160, default 72): Name size in pixels at the Latin
  scale.
- `y` (number, 0.3 to 1, default 0.85): Where the card bottom sits in the safe
  zone, 0 to 1.
- `accent` (colour #rrggbb, default "#e0a526"): Accent bar colour.
- `panel` (colour #rrggbb, default "#111418"): Card colour: a designed card,
  not a plate.
- `color` (colour #rrggbb, default "#ffffff"): Text colour.
- `inFrames` (whole number, 1 to 60, default 14): Frames to wipe in.
- `outFrames` (whole number, 0 to 60, default 10): Frames to wipe out at the
  clip end; 0 to stay.

Worked example (frames 0 to 74):

```json
{
  "id": "example",
  "component": "lower-third",
  "from": 0,
  "to": 74,
  "props": {
    "name": {
      "text": "Sara Haddad",
      "lang": "en"
    },
    "role": {
      "text": "Head of Studio",
      "lang": "en"
    },
    "y": 0.82
  }
}
```

## end-card

Use for: The last card: brand mark, one action line, an address in a pill,
then terms; laid out by rule and at rest in 24 frames, with the ground there
at frame 0.
Never for: Two actions on one card (make two files); terms below 44 px; a clip
shorter than its reading time (refused with the arithmetic).
Languages: en and ar.

Properties:

- `mark` (list of text {text, lang}, 1 to 2, required): The wordmark as text;
  one entry, or two for English and Arabic.
- `action` (list of text {text, lang}, 1 to 2, required): The action: a verb
  and its object; one entry, or two for English and Arabic.
- `address` (text {text, lang}, required): The address or number to act on
  (one word long for reading time).
- `terms` (list of text {text, lang}, 1 to 2, required): Terms and conditions
  line; one entry, or two for English and Arabic.
- `ground` (colour #rrggbb, default "#101418"): Background colour.
- `groundOpacity` (number, 0.5 to 1, default 1): Opacity of the ground; under
  1 lets the picture show through.
- `color` (colour #rrggbb, default "#ffffff"): Text colour.
- `accent` (colour #rrggbb, default "#e0a526"): Pill colour.
- `accentText` (colour #rrggbb, default "#101418"): Text colour on the pill.

Worked example (frames 0 to 149):

```json
{
  "id": "example",
  "component": "end-card",
  "from": 0,
  "to": 149,
  "props": {
    "mark": [
      {
        "text": "Northlight",
        "lang": "en"
      }
    ],
    "action": [
      {
        "text": "Book your visit",
        "lang": "en"
      }
    ],
    "address": {
      "text": "northlight.example",
      "lang": "en"
    },
    "terms": [
      {
        "text": "Terms apply.",
        "lang": "en"
      }
    ]
  }
}
```
