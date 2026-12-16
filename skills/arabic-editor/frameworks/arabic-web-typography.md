# Arabic web typography: what the editor asks of the designer

Verified: 2026-12-16

Read when Arabic is set on a web page and a string looks wrong in the layout:
joined letters broken, lines too long on a phone, text cut off, cramped lines.
The editor does not design; it reports what the writing needs and lists what to
check on the built page. The designer and web developer own the fix. For marks
inside a string see [punctuation and marks](punctuation-and-marks.md); for
direction see [mixed-direction lines](mixed-direction-lines.md).

## Map

- What the editor can and cannot judge, line 18; the rules, 27.
- Line length on a phone, 60; headings, 74; strings that grow, 84.
- Checks on the built page, 93; labels, fonts and attributes, 109.
- Choosing, 130; traps, 139.

## What the editor can and cannot judge

From text and a screenshot the editor can say that letters have lost their
joins, a line is too long to follow, an English word has split an Arabic line
badly, or a string has been cut. It cannot say a font "looks right", how a
platform's font engine will shape a letter, or whether a brand typeface is
suitable. Those are "automated check" or the designer's decision, never a
verdict [judgment].

## The rules

1. **No letter spacing on Arabic body text.** Arabic letters join, so added
   spacing breaks the joins; stretching in Arabic is done on the baseline, not
   by equal gaps [S13706]. The UAE design guidance says the same: add no letter
   spacing to Arabic body text [S40202]. A "tracking" setting copied from the
   English style is a finding.
2. **No italics, no slant, no all-caps style.** Arabic has no italic or capital
   letters; a synthesised slant distorts joins [judgment]. For emphasis use
   weight or a different colour sparingly, and keep to one emphasis style
   across the site.
3. **Size and line height.** Body text at 16 pixels or larger, and a line
   height of at least 1.5 for body paragraphs, because Arabic ascenders and
   descenders reach further than Latin ones [S40202] [S40208]. Headings may
   tighten the line height as the size grows, not below 1 [S40202].
4. **Do not fix box heights.** A text box with a set height clips Arabic when
   the user enlarges text or when a string is longer than the English; let
   boxes grow [S40202].
5. **Justification.** Avoid fully justified Arabic on the web: uneven gaps make
   "rivers" that hurt readers with some reading difficulties [S40203].
   Print-style justification stretches words with kashida, and too much kashida
   spoils the colour of the text [S13706]; leave it to the designer to decide
   and say so in the notes.
6. **Kashida and tatweel** are never typed into web text to stretch a word:
   they break search, copy and screen readers (see
   [punctuation and marks](punctuation-and-marks.md)).
7. **One font stack per script**, with a fallback that also has Arabic, so a
   failed font load does not show boxes [S40202]. The editor checks that the
   fallback shows the sheet's special letters.
8. **Mixed scripts on a line.** Latin and Arabic differ in height and weight;
   ask for a pair that sits well together and a size that matches visually, not
   numerically [S40208].

## Line length on a phone

The UAE guidance gives 60 to 100 characters with spaces per line as a
comfortable reading width [S40202]. The accessibility standard, at its highest
level, asks for 80 characters at most and no justification [S40203]. On a phone
in portrait, a body column at 16 pixels holds far fewer characters than either
figure, so the practical rule is: do not force a longer line (no desktop width
squeezed down, no horizontal scroll), and keep paragraphs of two to four short
lines on a phone [judgment]. On desktop, cap the column near 80 characters.

A line of Arabic that wraps to a single leftover word (a widow) is cheaper to
fix by rewording than by changing the layout; the editor offers a reworded line
with a gloss, the author applies it.

## Headings

- Write headings that can stand alone, front-loading the key word, as in
  English.
- Keep to one line on a phone where the meaning allows; if a heading wraps, the
  break should fall between phrases, not inside a name. The editor reports the
  screenshot line, the designer sets the width.
- Numbers in a heading follow the page's digit family
  ([numerals](numerals-dates-currency.md)).

## Strings that grow

Arabic strings often run longer or shorter than the English by a margin that no
formula gives [judgment]. A button, tab or card title needs room for the longer
string. Ask for the character counts from the copy deck, check the real strings
on a phone width, and write the shortest accurate Arabic, not a clipped one. A
clipped label that changes meaning (`إلغاء`/cancel cut to a stub) is level 2 or
worse ([severity](severity-ranking.md)).

## Checks on the built page

Run on a phone width and a desktop width, in the Arabic page and the English
page, with the user's text enlarged once.

- Joins intact on every Arabic string; no letter spacing in the CSS of the
  Arabic block.
- No clipped or overlapping text with enlarged text.
- Line length, widows and heading wraps noted with the screenshot.
- Digits in one family; Latin runs isolated; punctuation on the correct side of
  a mixed line.
- The page direction and language set for the Arabic page, and the fallback
  font showing Arabic
  ([UI strings](../library/m1/ui-strings-and-print-proof.md)).
- Alt text and link text visible to a screen reader as Arabic.

## Labels, fonts and attributes

- **Small labels.** The 16-pixel floor is for body text [S40202]. Ask for
  Arabic labels, tags and footer headings at 1rem too, and report any below
  about 14 pixels as a note [judgment].
- **Latin runs in an Arabic page** (brand, acronyms, a name): ask for the Latin
  face first in the Arabic font stack, Arabic glyphs falling through, sizes
  matched by eye; and `<bdi>` around the run
  ([mixed-direction lines](mixed-direction-lines.md)).
- **Font features copied from the English page** (width axes, tracking) may do
  nothing or harm in Arabic; ask the designer to scope them to the English
  page.
- **Separators and arrows made by CSS** (a slash between chips, an arrow glyph)
  can be read out and can start a wrapped row; ask for them to be hidden from
  screen readers.
- **Language tag.** `ar` is enough; if the page moves to `ar-AE`, every CSS
  selector that matches `lang="ar"` exactly must be changed to match `ar-` too,
  or the Arabic typography silently stops applying.
- **Re-capture first.** A comparison screenshot with older copy is not evidence
  for the current text; ask for a fresh one.

## Choosing

- The brand typeface lacks Arabic: ask the designer to pair an Arabic face with
  the same weight and tone; the editor reviews a sample line of the sheet's own
  text, not filler text.
- A designer's mock-up uses invented Arabic: re-run the checks on the real deck
  strings before sign-off.
- A long Arabic string will not fit: reword first, then ask for room.

## Traps

- Copying the English style sheet (tracking, italics, caps) to Arabic.
- Judging a layout from the Latin screenshot.
- Passing text in the design file, then finding clipped text live.
- Asking for kashida to make a title wider.

Guidance for marketers, not legal advice; confirm with the regulator or counsel
before acting.
