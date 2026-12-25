# The method for Arabic and right-to-left motion

Verified: 2026-12-14

Read when a motion or kinetic-type piece carries Arabic, or Arabic and
Latin together, for a Gulf audience. Spine: [method.md](method.md); the
type method: [method-type.md](method-type.md). The text rules (joins,
spacing, digits, currency, mixed runs) are at home in video-editing
`arabic-titles.md`; the directional motion numbers in `motion-numbers.md`;
the size ratio in the creative director's typography framework. Nothing
of those is restated here. This file says how the five layers change
when the script reads right to left, and why. Gulf pictures and
settings (dress, places, seasons) are another unit's work and are not
covered. An agent cannot judge Arabic shaping from a frame: every Arabic
row is `automated check`.

Evidence: the pack files named, and the sample files dated 2026-12-10.
Their motion-graphics rows name no Arabic text, so nothing below is
drawn from a sample; where the pack's rule is a judgement, it is marked.

## What changes in each layer

1. **Intent.** Say the language and the audience's reading direction in
   the sentence of intent. A piece for Arabic readers is not the Latin
   piece translated: its message may be shorter or longer, and its call
   to action sits where Arabic readers start.
2. **Beats.** Reading time is set from the Arabic words, not the Latin
   ones. Arabic and English lines of the same meaning rarely have the
   same word count, so beat lengths are computed per language and the
   longer one rules when both share a frame. If both cannot fit, the
   piece becomes two files with the same cut
   ([type-led-pieces.md](type-led-pieces.md)).
3. **Spec.** Every title row names `direction: rtl` or `ltr`, set per
   line, never guessed from the first character. The motion column
   carries the mirrored values: enter from the right, underline from
   the right edge, progress right to left.
4. **Grammar.** One extra rule: the unit is a word or a line, never a
   character, never letter-spaced. Everything else (curve family,
   duration scale) is shared with the Latin piece, so the two files
   feel like one system.
5. **Dialect.** The Gulf's own conventions: which digit family the
   client uses, how prices are written, whether a name needs
   diacritics. These come from the client's existing material and are
   written on the title sheet.

## Why joined script cannot be animated by character

Arabic letters take different shapes at the start, middle and end of a
word and connect to their neighbour. A character-by-character reveal
shows each letter in a shape that only exists inside a word, or in the
isolated shape, which belongs to no word. Either reads as broken. The
same reason rules out tracking: widening the gap between letters pulls
apart joins that the script requires. So the unit is the word, the line
or a mask over them, and the effect is built to hold the joins
(`arabic-titles.md`).

## Recipes, mirrored, with the reason

Starting points; numbers come from [kinetic-type.md](kinetic-type.md)
and are mirrored, not re-derived.

- **Fade and rise** works unchanged; it has no direction. This is why
  it is the default for Arabic body and support lines.
- **Line mask** rises from below the clip edge as in Latin, but the
  clip box must carry the Arabic line height from the brand's
  guidelines, because Arabic descenders and marks extend further than
  Latin ones (`arabic-titles.md`, rule 4).
- **Underline draw** and **highlight sweep** start at the right edge,
  the reading start. A bar that grows from the left under Arabic text
  runs against the eye.
- **Word pop** works, with the same small overshoot; no scale on a
  single character.
- **Typewriter** is Latin only: a caret has to step through characters
  in order of writing, which is the shaping problem again. Do not
  imitate it in Arabic. If a sense of writing is wanted, reveal word by
  word from the right.
- **Blur in** is allowed on Arabic, but a blur that rounds off thin
  strokes can hide diacritics; check on a still of the final frame.
- **A scroll or marquee** has no rule in the pack for Arabic: not
  found. Decide with the client, write the direction on the sheet, and
  have the reader panel confirm it reads naturally.

## Direction of the whole piece

Mirror as a whole, as `motion-numbers.md` says: layout, motion and
alignment; images with built-in direction (arrows, labelled products)
are not mirrored. For a bilingual piece one direction leads: the
language of the speech, or in a silent piece the first language.

Items that read in sequence (steps, a timeline, a list that builds) go
right to left in an Arabic-led piece. A chart's time axis has no rule
in the pack for Arabic-led pieces: not found. Follow the client's
own charts, say which direction on the sheet, and have the reader
panel confirm ([animated-data.md](animated-data.md)). [judgment]

## Digits and numbers in motion

- Digits stay left to right inside Arabic text; a counter's digits
  roll in the order they are read.
- A counter that slides digits in the Western family and a title in
  Eastern Arabic-Indic digits in one piece looks inconsistent; pick the
  client's family once (`arabic-titles.md`, rule 9).
- A price, a percentage and a currency mark are tested in both orders
  on a frame; the machine Arabic check
  (the gate runs `skills/arabic-editor/scripts/text-hygiene.mjs`
  and `dialect-markers.mjs`; steps in
  `skills/arabic-editor/playbooks/run-the-arabic-gate.md`)
  and the panel confirm which is right
  (`arabic-titles.md`, rule 10).

## Why an agent must never ask a model for the words

A film or picture model draws text as a shape, not as a spelled and
shaped string. The pack already lists Arabic lettering among the things
generation must never be asked for
([code-or-generation.md](code-or-generation.md)). The method follows:

1. Set every Arabic word in code, from the client's text file, in the
   client's font, with direction set per line.
2. Ask the model for a clear area, never for the text.
3. After rendering, the machine Arabic check and the reader panel check every
  Arabic row.
4. A machine can check that the text is present, where it sits, its
   contrast and its size against the floor; it cannot check that it is
   right.

## Test for a bilingual motion piece

Before a render, make a still of the final frame of each beat in both
languages and check, with the machine Arabic check for the Arabic row:

1. Both blocks sit on one grid and anchor; the leader entered first.
2. Latin and Arabic baselines level; weight matches.
3. No descender or mark clipped; lines clear each other by the
   measured margin ([type-led-pieces.md](type-led-pieces.md)).
4. Digits and currency in the client's order.
5. Nothing in an unsafe zone ([platform-specs](../platform-specs/SKILL.md)).
6. An agent checks the Arabic sound: each word's time on the voice track
   against the frame it appears; do they match?

## Failure modes

- An English layout with Arabic dropped into it, and the motion left
  entering from the left.
- A character reveal on Arabic, a typewriter on Arabic, tracking on
  Arabic.
- A bar growing from the left under Arabic text.
- Sizes copied from a Latin percentage, not measured.
- Arabic set by a model, then "fixed" by eye.
- A bilingual frame that cannot hold the Arabic line's reading time.

## Read today

The W3C Arabic Layout Requirements describe multi-context joining
and kashida (elongation), and note that voiced-emphasis
repetitions do not correspond to letter-spacing in cursive scripts
[S12521]. That is the reason below: never add tracking to Arabic and
never split a word into letters for an effect.

## Choosing

- Word-level stagger: fits any Arabic line; the word is the smallest
  safe unit. Does not fit a one-word headline; fade the word.
- Line-level reveal (mask or clip): fits titles and lower thirds; run
  it right to left.
- Letter or character animation: Latin only. For Arabic use a
  whole-word fade, a mask, or a kashida stretch the font supports,
  not a split.
- Mirrored layout (direction of motion, progress, order of items): fits
  an Arabic piece. A bilingual piece picks one primary direction per
  shot, and keeps clocks, charts of time and numerals as they are.
- Digits: Western digits for prices and phone numbers in most UAE
  commercial pieces [judgment] unless the brief sets Arabic-Indic; never mix in
  one figure.
- Two-script lockups: animate as one unit when the brand guide shows
  one; stagger only when the guide gives an order.

Traps: tracking on Arabic; a mask that cuts a joining stroke mid-word;
a wipe against the reading direction; an automatic translation that never
went through the Arabic gate.
