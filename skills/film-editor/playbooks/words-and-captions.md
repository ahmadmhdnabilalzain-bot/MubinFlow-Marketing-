# Playbook: words and captions

Verified: 2026-12-06

## Trigger

Text appears on screen in the film (a hook line, a price, a caption, a
name) in Arabic, English or both. The timing rules are in
[reading time](../frameworks/reading-time.md); the typography and the
caption file formats belong to the `graphic-designer`'s title sheet and
the captions file of the
[video-production](../../video-production/SKILL.md) pack.

## Inputs

The `copy-deliverable` (approved lines with the claims log); the
`arabic-brand-sheet`; the voice's phrase table; the title sheet if one
exists; the platform's safe zone from
[platform-specs](../../platform-specs/SKILL.md).

## Steps

1. List every word that will be on screen from the approved copy, as
   strings, in each language. Done when the list equals the
   `copy-deliverable`'s on-screen lines and nothing else.
2. Mark each line: hook, claim, price or number, offer, call to
   action, caption of speech. Claims, prices and calls to action are
   fixed text; you do not reword them.
3. Compute each line's hold ([reading time](../frameworks/reading-time.md))
   and its frames. Done when each line has a start and end frame.
4. Place by the voice: in 0 to 3 frames before the phrase, out 6 to 12
   after, holding at least its reading time. Done when no line leaves
   before it can be read.
5. Place by the picture: the line appears on a cut or a move, not in a
   still stretch, and does not cover the subject, a face or the product.
   Done when each line has a free area.
6. Caption of speech: for a spoken film burn the captions, one or two
   lines, phrases not words; for a YouTube version also produce a sidecar
   file ([video-production](../../video-production/SKILL.md), captions file).
   Done when each caption is timed from the locked cut.
7. Arabic: caption the speech as spoken, code-switching included.
   Line breaks at phrases; right to left [S17]; a Latin word or a number
   inside an Arabic line keeps its direction [S18]. Done when every line
   is drawn and looked at in the render, not only checked as text. Where
   a number, a percent sign or a Latin name sits in an Arabic line and
   flips, set that run as one isolate (left-to-right isolate and its
   terminator, or a left-to-right mark) [S18], and look again.
8. The Arabic is confirmed by the machine Arabic check and the reader panel
  before release: write `automated check` and list each Arabic line in the
   `video-deliverable`'s "Still to confirm".
9. Send the timing to the `graphic-designer` (title sheet) or build
   it as a studio layer yourself; record which in the `rough-cut`.

10. Before the caption layer is handed on: run
    [caption check](../checklists/caption-check.md) items 11 to 14 and 22.
    Spell the automated render check out: render each Arabic line; OCR
    round trip against the approved string; Gemini read-back of the
    render; attested-usage sheet. A mismatch is a fail, never "a person
    looked".
    - Digits: one digit family per film; Arabic number runs isolated; no
      figure changed from the approved copy.
    - A caption adds no claim the claims log lacks and no word of
      compliance, certification or approval.

## Decision points

- A line cannot fit its shot: lengthen the shot by 6 to 12 frames from a
  neighbour (a roll) before shrinking the font or cutting words.
- A legal or price line with no room: it goes in the caption and on the
  end card, not on the picture.
- A client edits a word: it is a copy change; ask the `copywriter`,
  re-time, new version.
- Two languages on screen at once: two rows of the title sheet; hold the
  longer reading time plus 0.5 s; avoid on a 6 to 15 second film.

## Quality gate

Strings equal the approved copy; every line has its hold and its place;
every Arabic line has been drawn in a render and read.

## Output

The titles block of the `rough-cut` and its timings; the caption files.

## Failure modes

- Text from the model in a frame: it is garbled; cover it or return the
  shot.
- Timing from a previous version: rebuild after every cut change.
- A price or claim on screen for under its hold.
- Arabic letters animated one by one, which breaks joining.
- Words under the platform's controls.

## Effort

40 minutes for a film with six lines in two languages.
