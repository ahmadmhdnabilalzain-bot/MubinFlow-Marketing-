# Studio catalogue: Type in motion (part 3)

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## line-rise

Use for: Lines of a hero claim or price slide up out of a clipped slot, one
after another, with no fade: the line looks cut from the page by its edge.
Never for: More than three lines (the last waits too long); body copy; words
that must arrive one by one (use word-cascade).
Languages: en and ar.

Properties:

- `text` (text {text, lang}, required): The lines; \n breaks a line. One line
  is one slot.
- `size` (number, 60 to 360, default 140): Pixels at the Latin scale; shrunk
  to fit the width.
- `y` (number, 0 to 1, default 0.5): Vertical centre in the safe zone, 0 top
  to 1 bottom.
- `align` (one of start | centre, default "centre"): Alignment inside the safe
  width.
- `color` (colour #rrggbb, default "#ffffff"): Text colour.
- `travel` (number, 0.8 to 1.1, default 1): Share of the hiding distance each
  line travels; 1 starts fully hidden, under 1 shows a sliver on frame 0.
- `stagger` (whole number, 1 to 8, default 3): Frames between one line and the
  next.
- `duration` (whole number, 6 to 30, default 12): Frames each line takes to
  rise.
- `curve` (one of expo | decelerate | standard, default "expo"): Curve of the
  rise: expo is the default; decelerate is calmer.
- `direction` (one of up | down, default "up"): up rises from below; down
  drops from above.
- `exitFrames` (whole number, 0 to 20, default 0): Frames the lines take to
  leave through the top of their slots at the clip end (6 reads as quick); 0
  to cut.
- `panel` (one of none | solid, default "none"): solid sets the words on a
  flat designed panel with a radius and a soft shadow; none leaves the picture
  alone (the default: place the text where the picture is calm).
- `panelColor` (colour #rrggbb, default "#101114"): Colour of the solid panel;
  text must contrast with it.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "line-rise",
  "from": 0,
  "to": 89,
  "props": {
    "text": {
      "text": "Roasted slowly.\nServed fresh.",
      "lang": "en"
    },
    "size": 140,
    "y": 0.4
  }
}
```

## word-cascade

Use for: A speech-led line or value proposition whose words arrive one after
another, each starting before the last has settled, so the line reads as one
gesture.
Never for: More than eight words (group into phrases of two to four and use
one clip each); a claim that must be read from frame 0.
Languages: en and ar.

Properties:

- `text` (text {text, lang}, required): The words and their language; line
  breaks are ignored, the block wraps itself inside the safe width.
- `size` (number, 50 to 300, default 120): Pixels at the Latin scale; shrunk
  to fit.
- `y` (number, 0 to 1, default 0.5): Vertical centre in the safe zone, 0 to 1.
- `align` (one of start | centre, default "centre"): Alignment of each row
  inside the safe width.
- `color` (colour #rrggbb, default "#ffffff"): Text colour.
- `each` (number, 1 to 8, default 3): Frames between neighbouring words; at
  most 0.6 of the duration so the words overlap.
- `duration` (whole number, 6 to 30, default 10): Frames each word takes to
  arrive.
- `rise` (number, 0 to 120, default 28): Pixels a word travels (up for Latin,
  in from the right for Arabic).
- `from` (one of first | last | centre | edges | random, default "first"):
  Which word goes first.
- `seed` (whole number, 1 to 9999, default 1): Order seed when from is random.
- `curve` (one of expo | decelerate | standard, default "decelerate"): Curve
  of each word.
- `exitFrames` (whole number, 0 to 30, default 0): Frames of fade at the clip
  end; 0 to cut.
- `panel` (one of none | solid, default "none"): solid sets the words on a
  flat designed panel with a radius and a soft shadow; none leaves the picture
  alone (the default: place the text where the picture is calm).
- `panelColor` (colour #rrggbb, default "#101114"): Colour of the solid panel;
  text must contrast with it.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "word-cascade",
  "from": 0,
  "to": 89,
  "props": {
    "text": {
      "text": "Fresh bread, every morning",
      "lang": "en"
    },
    "size": 120,
    "y": 0.45
  }
}
```

## phrase-stack

Use for: Two to five short lines set as one justified poster block: every line
is sized to the same width and arrives from its own slot in rhythm. Hooks and
one-line offers.
Never for: Long lines (the type would be small); Arabic stretched with kashida
(it is fitted by size only); body copy.
Languages: en and ar.

Properties:

- `text` (text {text, lang}, required): The lines, \n between; 2 to 5 lines,
  each a short phrase.
- `fit` (number, 0.6 to 0.95, default 0.88): Block width as a share of the
  frame width, capped by the safe width.
- `maxSize` (number, 80 to 600, default 330): Largest pixel size a line may
  take, so a short word does not grow without limit.
- `leading` (number, 0.85 to 1.1, default 1): Line height as a share of the
  size.
- `emphasis` (whole number, 0 to 5, default 0): Which line (1 first) is bold
  and the rest regular; 0 sets every line bold.
- `y` (number, 0 to 1, default 0.5): Vertical centre in the safe zone, 0 to 1.
- `color` (colour #rrggbb, default "#ffffff"): Text colour.
- `each` (whole number, 1 to 10, default 4): Frames between one line and the
  next.
- `duration` (whole number, 6 to 24, default 10): Frames each line takes.
- `settle` (number, 0 to 0.05, default 0): Scale a line settles from (0.03 is
  three per cent); 0 for none. Use only on high-energy pieces.
- `curve` (one of expo | decelerate | standard, default "expo"): Curve of the
  arrival.
- `panel` (one of none | solid, default "none"): solid sets the words on a
  flat designed panel with a radius and a soft shadow; none leaves the picture
  alone (the default: place the text where the picture is calm).
- `panelColor` (colour #rrggbb, default "#101114"): Colour of the solid panel;
  text must contrast with it.

Worked example (frames 0 to 89):

```json
{
  "id": "example",
  "component": "phrase-stack",
  "from": 0,
  "to": 89,
  "props": {
    "text": {
      "text": "Made\nslowly.\nWorth it.",
      "lang": "en"
    },
    "y": 0.45
  }
}
```

## active-caption

Use for: Speech-led captions for 9:16 viewed on mute: two to four words stand
on screen, the spoken word takes the accent and a pill slides from word to
word.
Never for: Words without timings (use word-cascade); a highlight that would
jump faster than every 0.3 s; captions inside the platform button zone (keep y
inside the safe zone).
Languages: en and ar.

Properties:

- `words` (list of {text, lang, from, to}, required): Words in reading order
  with first and last frame of each, spoken; one language per clip.
- `group` (whole number, 2 to 4, default 3): Words on screen at once.
- `size` (number, 56 to 200, default 84): Pixels at the Latin scale; floor 56.
- `y` (number, 0 to 1, default 0.75): Vertical centre in the safe zone, 0 to
  1.
- `color` (colour #rrggbb, default "#ffffff"): Colour of every word at rest.
- `accent` (colour #rrggbb, default "#f2c14e"): Colour of the pill, underline
  or active word.
- `activeText` (colour #rrggbb, default "#101114"): Colour of the word on the
  pill; must contrast 4.5 with the accent.
- `style` (one of pill | colour | underline | scale, default "pill"): How the
  spoken word shows.
- `radius` (number, 0.2 to 0.5, default 0.35): Pill corner as a share of its
  height, up to 0.5.
- `lead` (whole number, 2 to 6, default 2): Frames the accent starts before
  the word; 2 lights it on the word, never after.
- `keep` (whole number, 0 to 10, default 3): Frames the accent stays after the
  word.

Worked example (frames 0 to 59):

```json
{
  "id": "example",
  "component": "active-caption",
  "from": 0,
  "to": 59,
  "props": {
    "words": [
      {
        "text": "Fresh",
        "lang": "en",
        "from": 6,
        "to": 15
      },
      {
        "text": "every",
        "lang": "en",
        "from": 16,
        "to": 26
      },
      {
        "text": "single",
        "lang": "en",
        "from": 27,
        "to": 40
      },
      {
        "text": "morning",
        "lang": "en",
        "from": 41,
        "to": 56
      }
    ],
    "group": 4,
    "size": 84,
    "y": 0.7
  }
}
```
