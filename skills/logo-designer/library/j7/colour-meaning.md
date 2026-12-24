# Framework: colour meaning and colour that works

Verified: 2026-12-14

## When to use

Use it when a palette is chosen or defended: the colour of a mark,
a sign, an app. The base is the pack's [colour and print][cp]
(references, CMYK, vinyl). This file adds what colour is taken to mean,
and the tests a colour can pass or fail.

## What can and cannot be claimed

Colour meanings differ by culture and by context; no table holds across
markets [S8321][judgment]. We state no "colour X means Y for the UAE". A reading
of a colour is a hypothesis about the sector and the audience, labelled
[judgment], and shown with what the sector's marks already do. What can
be measured is below.

## The tests

Rule: a colour is accepted for a mark only when it passes all four.
1. Contrast, by luminance. The ratio is (L1+0.05)/(L2+0.05); 4.5:1 for
   text, 3:1 for large text and for graphics needed to understand
   something [S8300][S8301]. Logotypes are exempt from the text rule
   [S8300]: so use it as a screen for text beside a mark and for
   mark parts. Run here: navy on gold 5.85, gold on white 1.96,
   mid-grey on white 3.45.
2. Colour-vision risk. About 1 in 12 men and 1 in 200 women are colour
   blind [S8309]. A pair separated only by hue can merge: run here, a
   red `#c0392b` against a green `#1e8449` measured 1.15:1 in luminance,
   so a person who cannot tell hue sees one grey. Never let two parts
   carry meaning by hue alone; add a luminance step or a shape.
3. One-colour and grey: the mark must hold in one colour and in
   greyscale ([marks that scale](../../frameworks/marks-that-scale.md)).
4. Neighbours: place the mark beside the five nearest sector marks. If
   the palette is the sector's own, the mark disappears into it: gold and
   navy are common in advisory, banking and property
   ([UAE angle](../../uae.md)).
Add a fifth when a flag could be read: a mark in red, green, white and
black laid in bands or a block can be read as the national flag; avoid
that arrangement and take the lens of
[cultural review](cultural-review.md). A palette of those colours used
loosely is a design matter, not a ban [judgment]; flags are not mark
material.

## Starting point and when to depart

Starting point: a palette of a brand colour, a deep neutral, a light
neutral, one accent, each tested above; one mark or card face uses
two. Depart to a two-colour palette for a small
sign or a stamp; to a single colour for engraving or foil. Depart from
the sector's colours only when the brand wants to be seen apart and
the contrast tests still pass.
Trap: a screen hex taken as the colour. State the reference and
the material ([colour and print][cp]).
Trap: a pale tint that passes at 3:1 on a monitor and vanishes in
sun or on tinted glass.

## Choosing

- Sector-conventional palette: fits a trade that trusts convention
  (medical, legal); fails a challenger brand.
- Sector-opposed palette: fits a challenger with a clear gap; fails if
  the colour fails the contrast and one-colour tests.
- Neutral mark, colour from the page: fits a brand with many sub-brands;
  fails a sign, where a coloured mark reads faster.
- Two-colour mark with a luminance step: fits sign and colour-blind
  safety; fails when the brand colour pair is similar in luminance.
Why not the nearest alternative (4gx): picking by a meanings chart gives
a confident story that no test supports.
Run here: `mark-checks.mjs contrast` on the pairs above, 14 Dec 2026.
Not run: a reader panel; a CVD simulator.
Guidance for marketers, not legal advice.

[cp]: ../../frameworks/colour-and-print.md
