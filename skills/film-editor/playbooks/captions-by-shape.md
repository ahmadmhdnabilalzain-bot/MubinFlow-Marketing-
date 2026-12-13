# Playbook: captions across aspect ratios and languages, in a locked cut

Verified: 2026-12-13

## Trigger

A locked cut ships in more than one shape (9:16, 16:9, 1:1, 4:5) with
captions in two or more languages and a caption wraps badly, runs
longer in one language, or Arabic letters look broken. The speed table
and the line limits are in `video-production` (`captions.md`); the
holds are in [reading time](../frameworks/reading-time.md). This file
does not restate them: it says how to apply them per shape and per
language without touching picture.

## What belongs to the file, and what to the shape

- Timing belongs to the speech and the lock: one set of in and out
  points for all shapes. A reading speed is time, not width, so a
  vertical frame does not get longer holds.
- Layout belongs to the shape: the box width, the safe zone, the number
  of lines and where lines break are set per shape. Never scale one
  layout to the others.

## Steps

1. Fix the timing from the lock list once per language: in 0 to 3
   frames before the first word, out 6 to 12 frames after the last
   (see the caption check). Done when every event has frames in and out
   and the lock version.
2. For each shape, set the box from the platform's safe zone
   (`platform-specs`), then set the line break by phrase. Done when
   the longest line of each language fits the box in a render.
3. Count lines per event in the narrowest shape. More than two lines
   fails the limit in captions.md. Done when no event runs over two
   lines in any shape.
4. Required hold per event = characters divided by the speed in the
   captions.md table, never below the floor in reading time; compare it
   with the window the lock gives the event. Done when each event shows
   needed against window.
5. Where needed exceeds the window (a longer language is the usual
   case), take the first of these that works. The picture never moves.
   - Split into two events inside the window, each meeting its own hold.
   - A shorter line of the same meaning from the copywriter or the Arabic
     editor. Claims, prices and calls to action are not reworded by the
     editor; a claim that cannot fit goes to the legal line or the
     sidecar.
   - Extend the out point into frames with no cut, if the hold stays
     off a cut mid-line.
   - Burn the short form and carry the full line in the sidecar file.
   - None works: a timing change is a new rough-cut version (see
     [change after lock](change-after-lock.md)).
6. Check shaping in a render of each shape (below), then the checklist
   [caption check](../checklists/caption-check.md).

7. Before the caption layer is handed on: run
    [caption check](../checklists/caption-check.md) items 11 to 14 and 22.
    Spell the automated render check out: render each Arabic line; OCR
    round trip against the approved string; Gemini read-back of the
    render; attested-usage sheet. A mismatch is a fail, never "a person
    looked".
    - Digits: one digit family per film; Arabic number runs isolated; no
      figure changed from the approved copy.
    - A caption adds no claim the claims log lacks and no word of
      compliance, certification or approval.

## Worked case: window against need (fictional spot)

Window for an event in the locked cut: 48 frames at 24 fps. English line
needs 40 frames by the table's speed. The Arabic line has 1.3 times the
characters, so at the same speed it needs 52 frames. Over by 4. Options
in order: split (two events of 24 frames each need 26 each: fail by 2);
shorten the Arabic line by one word (needs 41:
pass). Decision: ask the Arabic editor for the shorter line, keep
timing, re-render, re-check. If the claim cannot lose a word: out point
4 frames later on a held shot with no cut, if the shot allows.

## Arabic that breaks, joined letters that fall apart

Arabic is cursive: letters join. A text engine that spaces or splits
letters breaks the joins. CSS text rules say an engine that cannot
stretch cursive text without breaking the joins must apply no letter
spacing at all, and show even spacing between letters as the bad
example [S4006]. W3C's Arabic layout requirements describe the joining
and the kashida stretch [S17]. Causes, in the order to check:

1. Tracking or letter spacing above zero on the Arabic layer.
2. Per-letter animation or one text layer per letter.
3. A line split into runs in the middle of a word.
4. A font without the glyphs (shadda and marks included), so a fallback
   font draws part of the line.
5. A shape rendered from text pasted in visual order, so the string is
   reversed.
Fix the cause, not the picture of it: tracking to zero; animate by
word or line; one run per word at least; a licensed font with every
glyph; paste the string in logical order. Done when a render of each
shape shows joined letters right to left. Never judge from the text
box; judge from the render.

## Per-language line length in a locked cut

Lengths are measured, not assumed: set each language's longest line in
the narrowest shape and count characters, spaces included. The limit
for a destination is in captions.md. A language that is regularly over
needs its own shorter copy, asked for at the translation step. In a
locked cut the editor's tools are timing inside the window and layout,
and the request for shorter copy; not the picture.

## Quality gate

One timing set; layout per shape; needed against window for each event;
render checked for each shape and language.

## Failure modes

- Scaling one layout to the other shapes.
- Lengthening the hold in the vertical shape "because it is narrow".
- Shrinking the font to fit instead of shortening the line.
- Looking at the text box, not the render.

## Effort

An hour a film for three shapes and two languages.
