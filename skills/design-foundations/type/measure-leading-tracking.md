# Measure, leading and tracking

Use when text blocks look hard to read, when a line is too long or
tight, or when Arabic and Latin share a block.

Map: line length from "Measure"; line spacing from "Leading"; letter
spacing from "Tracking"; Arabic rules from "Arabic".

Verified: 2026-12-13

## Measure

- Screen body line length: Latin 60 to 75 characters including spaces,
  Arabic 40 to 70 (narrow phone 40 to 60), never above 75; print 45 to
  75 [judgment]; the wider 45 to 90 of the source [S34] is not our
  range. Default `max-inline-size: 65ch`. For websites the web
  developer's master guide (G15) says the same: never above 75ch.
- `ch` is the width of "0" in the current face, so it differs by face.
  At 16 px, 1ch measured: Inter 10.09 px, Manrope 9.25, Noto Sans
  Arabic 9.15, Cairo 8.96, Amiri 8.51, Tajawal 8.37, Almarai 8.16 (read
  from each font's `hmtx` table [S3]). Set `max-inline-size` on the
  element that owns the font, so `ch` uses the right face.
- Phones: the column is the viewport minus 32 px of margins (360 gives
  328). That is about 40 characters at 16 px; accept it, never shrink
  text to reach 45.
- Captions and cards: 30 to 45 characters. Headlines: 12 to 20 characters
  per line with `text-wrap: balance`, which suits short blocks only [S20].
- Long paragraphs: add `text-wrap: pretty` to avoid a one-word last
  line [S20].

Built and run: a 65ch paragraph measured 733 px at 18 px Inter on a 1440
px viewport, and filled the viewport on a 360 px one (no page margin in
the test).

## Leading

- Body: 120 to 145 per cent of the size [S35]. Default 1.5 on the web
  for 16 px, 1.6 for 18 px and above reads easiest. [judgment]
- Headings: 1.1 to 1.25 for 30 px and up; 1.3 for 20 to 24 px.
- Small text (12 to 14 px): 1.4 to 1.5.
- Use unitless values so children inherit the ratio. Never use
  `line-height: normal` for layout: the line box of the font decides,
  and it ranges from 1.12 em (Almarai) to 2.11 em (Noto Sans Arabic).
- Content must stay readable when a user sets line height to 1.5, letter
  spacing 0.12 em, word spacing 0.16 em and paragraph gap 2 em [S6].
  Test with fixed-height boxes: they are the usual failure.

## Tracking

- Lowercase body: 0.
- Large Latin display (36 px and up): -0.01 to -0.03 em, tested on
  capitals and "rn" pairs. Built and run at -0.02 em on 48 px.
- Capitals, labels and eyebrows: +0.05 to +0.12 em [S36].
- Never track lowercase body text up to "open it out"; use leading.
- Negative tracking on small text fails. Below 20 px keep 0.

## Arabic

- Letter spacing is 0 for Arabic, always. Joined letters carry the word
  shape; in Chromium a 0.1 em test kept the joins but widened the gaps
  at letter and word breaks (built and run), and other engines differ.
  Reset it on `[lang=ar]` so a Latin tracking rule never leaks in.
- Leading: 1.6 to 1.8 for screen body text (print 1.5 to 1.8), 1.3 to
  1.5 for headings, about 1.1 to 1.3 for display lines. Marks above and
  below the line, and tall letters, collide at 1.4 [judgment]. Line box
  of the face: see the catalogue (Cairo 1.87 em, Noto Sans Arabic 2.11
  em).
- Justified Arabic stretches joins (kashida) as well as spaces [S57];
  browsers do not do this well, so align to the start edge by default.
  [judgment]
- Measure: aim for 40 to 70 characters, never above 75. Arabic words are
  longer so a line of the same width holds fewer, and the ch of Arabic
  faces is narrower (see above). [judgment]
- Headings: no `text-transform`; Arabic has no case.

```css
[lang="ar"] { letter-spacing: 0; line-height: 1.8; text-transform: none; }
```

## Read again (2026-12-14)

- WCAG 2.2 criterion 1.4.12 (AA): content must survive line height 1.5
  times the font size, paragraph spacing 2 times, letter spacing 0.12
  times and word spacing 0.16 times, with no loss or overlap [S16005].
- `text-wrap-style: balance` is for blocks of a limited number of lines
  because counting characters is costly; `pretty` avoids a short last
  line; `stable` keeps earlier lines from reflowing while editing
  [S16004].

## Choosing

- Measure by container: 60 to 66 characters for an article column;
  40 to 50 for a phone (accept the viewport); 30 to 45 for cards and
  captions. [judgment]
- `balance` or `pretty`: `balance` for headings and short quotes;
  `pretty` for body paragraphs; neither for a long block where balance
  would be ignored anyway.
- Leading by script: 1.5 Latin body; 1.6 to 1.8 Arabic body; headings
  tighter, but never below the face's line box for Arabic.
- Tracking by case: 0 for lowercase and Arabic; negative only for
  large Latin display; positive for capitals and eyebrow labels.
- Justified or start-aligned: start-aligned by default; justified only
  for Latin with hyphenation on, never for Arabic on the web.
  [judgment]

Traps: `ch` measured on the wrong font; fixed-height boxes breaking
under the 1.4.12 overrides; Latin tracking leaking into Arabic.
