# Studio catalogue: Recipes (part 2)

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## recipe-close-card

Use for: Recipe E1: the last card, mark then action then address then terms,
laid out by the end-card rule; at rest in 24 frames and held.
Never for: A card with two actions; a card before the offer was said.
Languages: en and ar.

Properties:

- `mark` (list of text {text, lang}, 1 to 2, required): The wordmark; one
  entry or two.
- `action` (list of text {text, lang}, 1 to 2, required): The action; one
  entry or two.
- `address` (text {text, lang}, required): The address or number to act on.
- `terms` (list of text {text, lang}, 1 to 2, required): The terms line; one
  entry or two.

Worked example (frames 0 to 119):

```json
{
  "id": "example",
  "component": "recipe-close-card",
  "from": 0,
  "to": 119,
  "props": {
    "mark": [
      {
        "text": "Oakfield",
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
      "text": "oakfield.example",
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

## recipe-name-strap

Use for: Recipe P5: a name and role plate that wipes in 14 frames and out 10,
mirrored for Arabic.
Never for: A caption; a strap on a shot under three seconds.
Languages: en and ar.

Properties:

- `name` (text {text, lang}, required): The name.
- `role` (text {text, lang}, required): The role.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "recipe-name-strap",
  "from": 0,
  "to": 89,
  "props": {
    "name": {
      "text": "Sara Haddad",
      "lang": "en"
    },
    "role": {
      "text": "Head roaster",
      "lang": "en"
    }
  }
}
```

## recipe-bilingual-line

Use for: Recipe A1: the same line in English and Arabic, the leader first and
the second 6 frames later, one size.
Never for: More than seven words a language; a line where the two languages
say different things.
Languages: en and ar.

Properties:

- `en` (text, required): The English line.
- `ar` (text, required): The Arabic line.
- `leader` (one of en | ar, default "ar"): Which language enters first.
- `y` (number, 0 to 1, default 0.45): Vertical centre in the safe zone, 0 to
  1.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "recipe-bilingual-line",
  "from": 0,
  "to": 89,
  "props": {
    "en": "Open every day",
    "ar": "مفتوح كل يوم",
    "leader": "ar"
  }
}
```
