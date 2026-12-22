# Studio catalogue: Story films

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## story-backdrop

Use for: The moving ground a story film's beats stand on: a drifting grid and
two soft lights that travel at each beat.
Never for: A plate behind a photograph.
Languages: en and ar.

Properties:

- `beats` (text, required): The first frame of each beat, by commas.
- `turn` (whole number, 0 to 3000, default 0): The frame the story turns.
- `ground` (colour #rrggbb, default "#10151c"): The brand ground colour.
- `ink` (colour #rrggbb, default "#f4f6f8"): The brand text colour.
- `accent` (colour #rrggbb, default "#f7c948"): The one accent colour.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "story-backdrop",
  "from": 0,
  "to": 89,
  "props": {
    "beats": "0,45",
    "turn": 45
  }
}
```

## story-words

Use for: The words of one beat of a story film, set large and tight, rising
line by line with one word lit in the accent.
Never for: A film on its own: the order builds it from a storyboard.
Languages: en and ar.

Properties:

- `text` (text {text, lang}, required): The words and their language.
- `light` (text, optional): Words lit in the accent, separated by spaces.
- `size` (number, 40 to 170, default 114): Pixels; shrunk until three lines
  hold it.
- `top` (number, 269 to 900, default 292): Top of the first line, px.
- `centre` (whole number, 0 to 1, default 0): 1 centres the lines.
- `start` (whole number, -60 to 600, default 3): Frame the first word starts.
- `exitFrames` (whole number, 0 to 30, default 6): Frames in which the beat
  lifts and fades away; 0 to hold.
- `ground` (colour #rrggbb, default "#10151c"): The brand ground colour.
- `ink` (colour #rrggbb, default "#f4f6f8"): The brand text colour.
- `accent` (colour #rrggbb, default "#f7c948"): The one accent colour.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "story-words",
  "from": 0,
  "to": 89,
  "props": {
    "text": {
      "text": "Is my car still covered?",
      "lang": "en"
    },
    "light": "covered"
  }
}
```

## story-chat

Use for: A message thread arriving bubble by bubble, the moment a story film
opens or turns on.
Never for: A real person's words or name: senders are roles.
Languages: en and ar.

Properties:

- `who` (text {text, lang}, required): Who writes: a role, never a name.
- `note` (text {text, lang}, optional): A small line under the sender.
- `messages` (list of text {text, lang}, 1 or 2, required): The short
  messages, oldest first.
- `sides` (text, required): them or us for each message, by commas.
- `at` (text, required): The frame each message lands, by commas.
- `exitFrames` (whole number, 0 to 30, default 6): Frames in which the beat
  lifts and fades away; 0 to hold.
- `ground` (colour #rrggbb, default "#10151c"): The brand ground colour.
- `ink` (colour #rrggbb, default "#f4f6f8"): The brand text colour.
- `accent` (colour #rrggbb, default "#f7c948"): The one accent colour.

Worked example (frames 0 to 119):

```json
{
  "id": "example",
  "component": "story-chat",
  "from": 0,
  "to": 119,
  "props": {
    "who": {
      "text": "Client",
      "lang": "en"
    },
    "messages": [
      {
        "text": "Is my car still covered?",
        "lang": "en"
      },
      {
        "text": "Checking now.",
        "lang": "en"
      }
    ],
    "sides": "them,us",
    "at": "10,50"
  }
}
```

## story-alerts

Use for: Phone notifications landing on one another, for a day that piles up
or a system that answers.
Never for: Another company's app name or look.
Languages: en and ar.

Properties:

- `from` (list of text {text, lang}, 1 or 2, required): The source of each
  card: an app or a role.
- `body` (list of text {text, lang}, 1 or 2, required): The line of each card;
  up to three cards.
- `times` (text, optional): A clock time for each, by commas.
- `urgent` (whole number, -1 to 2, default -1): The card lit in the accent; -1
  for none.
- `at` (text, required): The frame each card lands, by commas.
- `exitFrames` (whole number, 0 to 30, default 6): Frames in which the beat
  lifts and fades away; 0 to hold.
- `ground` (colour #rrggbb, default "#10151c"): The brand ground colour.
- `ink` (colour #rrggbb, default "#f4f6f8"): The brand text colour.
- `accent` (colour #rrggbb, default "#f7c948"): The one accent colour.

Worked example (frames 0 to 119):

```json
{
  "id": "example",
  "component": "story-alerts",
  "from": 0,
  "to": 119,
  "props": {
    "from": [
      {
        "text": "Email",
        "lang": "en"
      }
    ],
    "body": [
      {
        "text": "Renewal due today",
        "lang": "en"
      }
    ],
    "at": "8"
  }
}
```

## story-record

Use for: One record on a card, its rows arriving and the decisive one lit: the
answer a story film turns to.
Never for: A copy of a real screen, or anyone's real data.
Languages: en and ar.

Properties:

- `title` (text {text, lang}, required): The name of the record.
- `labels` (list of text {text, lang}, 1 or 2, required): The label of each
  row; up to four.
- `values` (list of text {text, lang}, 1 or 2, required): The value of each
  row.
- `flag` (whole number, -1 to 3, default -1): The row the story turns on; -1
  for none.
- `tag` (text {text, lang}, optional): A small mark, such as Example.
- `at` (text, required): The frame each row arrives, by commas.
- `flagAt` (whole number, 0 to 600, default 40): The frame the row is lit.
- `exitFrames` (whole number, 0 to 30, default 6): Frames in which the beat
  lifts and fades away; 0 to hold.
- `ground` (colour #rrggbb, default "#10151c"): The brand ground colour.
- `ink` (colour #rrggbb, default "#f4f6f8"): The brand text colour.
- `accent` (colour #rrggbb, default "#f7c948"): The one accent colour.

Worked example (frames 0 to 119):

```json
{
  "id": "example",
  "component": "story-record",
  "from": 0,
  "to": 119,
  "props": {
    "title": {
      "text": "Motor policy",
      "lang": "en"
    },
    "labels": [
      {
        "text": "Cover",
        "lang": "en"
      }
    ],
    "values": [
      {
        "text": "Active until March",
        "lang": "en"
      }
    ],
    "at": "12"
  }
}
```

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
- `exitFrames` (whole number, 0 to 30, default 6): Frames in which the beat
  lifts and fades away; 0 to hold.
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
