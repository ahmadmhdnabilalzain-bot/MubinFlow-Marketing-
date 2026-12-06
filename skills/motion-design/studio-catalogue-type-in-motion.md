# Studio catalogue: Type in motion

Generated from the components of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the
catalogue](studio-catalogue.md).

## headline

Use for: The hook or hero line of a beat, built by line, by word or (Latin
only) by letter, at rest before it is read.
Never for: Arabic built by letter (refused: joins would break); body copy;
more than three lines; a line that must stay while others change (use
kinetic-line).
Languages: en and ar.

Properties:

- `text` (text {text, lang}, required): The words and their language; \n
  breaks a line.
- `size` (number, 40 to 400, default 150): Pixels at the Latin scale; shrunk
  to fit the safe width. Hook band is 7 to 10 per cent of the height.
- `build` (one of line | word | letter, default "word"): How it arrives.
  Arabic: line or word only.
- `stagger` (whole number, 0 to 30, default 4): Frames between units.
- `duration` (whole number, 1 to 60, default 14): Frames each unit takes to
  arrive.
- `travel` (number, 0 to 400, default 40): Distance in pixels a unit travels
  while arriving.
- `ease` (an easing name, see the list above, default "expoOut"): Curve of the
  arrival.
- `y` (number, 0 to 1, default 0.5): Vertical centre inside the safe zone, 0
  top to 1 bottom.
- `align` (one of start | centre, default "centre"): Alignment inside the safe
  width.
- `color` (colour #rrggbb, default "#ffffff"): Text colour.
- `exitFrames` (whole number, 0 to 60, default 0): Frames of fade at the clip
  end; 0 for a cut.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "headline",
  "from": 0,
  "to": 89,
  "props": {
    "text": {
      "text": "Made slowly.\nWorth the wait.",
      "lang": "en"
    },
    "size": 150,
    "build": "word",
    "y": 0.4
  }
}
```

## kinetic-line

Use for: One line that tracks open and scales into place with a small eased
overshoot; the line that carries a beat.
Never for: Several lines; Arabic tracking (Arabic scales only, its letters are
never spaced); a settle longer than the reading time; a line that must also
build by word (use headline).
Languages: en and ar.

Properties:

- `text` (text {text, lang}, required): One line of words and its language.
- `size` (number, 40 to 400, default 130): Pixels at the Latin scale.
- `y` (number, 0 to 1, default 0.5): Vertical centre in the safe zone, 0 to 1.
- `startScale` (number, 0.2 to 1, default 0.8): Scale at the first frame.
- `trackFrom` (number, -0.1 to 0.5, default 0.12): Latin letter-spacing in em
  at the first frame.
- `trackTo` (number, -0.1 to 0.5, default 0): Latin letter-spacing in em at
  rest.
- `settle` (whole number, 6 to 45, default 14): Frames to settle (spring pace
  and tracking).
- `spring` (one of house | card, default "house"): Spring family: house has a
  4 per cent overshoot, card has none.
- `fade` (an easing name, see the list above, default "standard"): Curve of
  the fade in.
- `color` (colour #rrggbb, default "#ffffff"): Text colour.
- `exitFrames` (whole number, 0 to 60, default 0): Frames of fade at the clip
  end.

Worked example (frames 0 to 59):

```json
{
  "id": "example",
  "component": "kinetic-line",
  "from": 0,
  "to": 59,
  "props": {
    "text": {
      "text": "Open every day",
      "lang": "en"
    },
    "size": 130,
    "y": 0.5,
    "spring": "house"
  }
}
```

## highlight

Use for: A line with one word marked by a growing bar, an underline or a
colour wipe, from the reading start.
Never for: Marking several words at once (use two clips); marking a word with
a bar of low contrast; Arabic letter highlights.
Languages: en and ar.

Properties:

- `text` (text {text, lang}, required): One line of words and its language.
- `word` (whole number, 0 to 40, required): Which word to mark, counting from
  0 in reading order.
- `style` (one of bar | underline | wipe, default "bar"): bar behind,
  underline under, or a colour wipe.
- `size` (number, 40 to 400, default 120): Pixels at the Latin scale.
- `y` (number, 0 to 1, default 0.5): Vertical centre in the safe zone, 0 to 1.
- `delay` (whole number, 0 to 300, default 8): Frames before the mark starts.
- `duration` (whole number, 1 to 60, default 14): Frames the mark takes.
- `color` (colour #rrggbb, default "#ffffff"): Text colour.
- `markColor` (colour #rrggbb, default "#e0a526"): Colour of the bar or
  underline.
- `markText` (colour #rrggbb, default "#101418"): Colour of the marked word
  once a bar sits behind it (must contrast with markColor).
- `wipeColor` (colour #rrggbb, default "#e0a526"): Colour the word turns in a
  wipe.
- `exitFrames` (whole number, 0 to 60, default 0): Frames of fade at the clip
  end.

Worked example (frames 0 to 59):

```json
{
  "id": "example",
  "component": "highlight",
  "from": 0,
  "to": 59,
  "props": {
    "text": {
      "text": "Ready in 24 hours",
      "lang": "en"
    },
    "word": 2,
    "style": "bar",
    "size": 120,
    "y": 0.5,
    "delay": 10
  }
}
```

## counter

Use for: A figure that counts from one value to another in digits of fixed
width, so nothing shifts while it runs.
Never for: A claim that is not true at the end value; a chart (a counter shows
one number); a count longer than the reading time of the line it sits in.
Languages: en and ar.

Properties:

- `from` (number, -1000000000 to 1000000000, default 0): Start value.
- `to` (number, -1000000000 to 1000000000, required): End value; it is at rest
  from the end of the count.
- `decimals` (whole number, 0 to 4, default 0): Digits after the point.
- `size` (number, 40 to 500, default 200): Pixels at the Latin scale.
- `y` (number, 0 to 1, default 0.5): Vertical centre in the safe zone, 0 to 1.
- `delay` (whole number, 0 to 300, default 0): Frames before the count starts.
- `duration` (whole number, 1 to 300, default 36): Frames the count takes.
- `ease` (an easing name, see the list above, default "expoOut"): Curve of the
  count.
- `digits` (one of western | eastern, default "western"): Western 0 to 9 (the
  default for prices and phone numbers) or Eastern Arabic-Indic.
- `prefix` (text {text, lang}, optional): Small text before the number (a
  currency).
- `suffix` (text {text, lang}, optional): Small text after the number (a
  unit).
- `color` (colour #rrggbb, default "#ffffff"): Text colour.
- `exitFrames` (whole number, 0 to 60, default 0): Frames of fade at the clip
  end.

Worked example (frames 0 to 74):

```json
{
  "id": "example",
  "component": "counter",
  "from": 0,
  "to": 74,
  "props": {
    "from": 0,
    "to": 2400,
    "size": 200,
    "y": 0.5,
    "delay": 6,
    "duration": 36,
    "suffix": {
      "text": "orders",
      "lang": "en"
    }
  }
}
```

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
