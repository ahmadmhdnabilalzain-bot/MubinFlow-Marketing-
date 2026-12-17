# Playbook: words and captions

Verified: 2026-12-14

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
   terminator, or a left-to-right mark) [S18], and look again. In an
   SRT or ASS file for a render, wrap every mixed Arabic and Latin
   line in U+202B at the start and U+202C at the end; see the ffmpeg
   pack's `arabic-captions-libass.md` [S8808].
8. The Arabic is confirmed by the machine Arabic check and the reader panel
  before release: write `automated check` and list each Arabic line in the
   `video-deliverable`'s "Still to confirm".
9. Send the timing to the `graphic-designer` (title sheet) or build
   it as a studio layer yourself; record which in the `rough-cut`.

10. The digit pass, on every caption file before step 11:
    1. Read the brand sheet's digit family for each language.
    2. Run `scripts/caption-digits.mjs <file>`. It lists every digit,
       every separator (comma, semicolon, question sign, decimal,
       thousands, percent) and every cue, per file, and exits non-zero
       when one file mixes Arabic-Indic and Western digits or Latin and
       Arabic signs.
    3. Convert the file, not the note: change the digits and signs to
       the one family. A digit-form change is not a wording change; log
       it as "form only", string unchanged otherwise.
    4. Look for a cue that states something the approved copy and the
       claims log do not support. Take it out of the file, list it in
       the note and send the claim to `compliance`; never leave it in
       "for review".
    5. Re-run the script until it exits zero; keep its output with the
       file. Done when the output is clean and the removed cues are
       listed.
11. Before the caption layer is handed on: run
    [caption check](../checklists/caption-check.md) items 11 to 14 and 22.
    Spell the automated render check out: render each Arabic line; OCR
    round trip against the approved string; Claude Opus read-back of the
    render; attested-usage sheet. A mismatch is a fail, never "a person
    looked".
    - Digits: one digit family per film; Arabic number runs isolated; no
      figure changed from the approved copy.
    - A caption adds no claim the claims log lacks and no word of
      compliance, certification or approval.

## Worked example: digit pass

Invented: Fanar Cafe, Sharjah, a 15-second film with an Arabic and an
English file. The brand sheet says Arabic-Indic digits and Arabic signs
in Arabic, Western digits in English. First run:

```
fnr_c0031_cap_ar_v1.srt: 3 cues
  digits: arabic-indic 3, western 2
  comma: latin 1, arabic 1
  semicolon: latin 0, arabic 0
  question: latin 0, arabic 0
  percent: latin 0, arabic 1
  decimal: latin 0, arabic 1
  thousands: latin 0, arabic 0
  cue 1: قهوة الصباح
  cue 2: قهوة بـ ١٢٫٥ درهم، حلويات, وخصم 20٪
  cue 3: الأفضل في الشارقة
  FAIL mixes Arabic-Indic and Western digits
  FAIL mixes Latin and Arabic comma signs
```

The price is in one family and the percent in the other, and one comma
is Latin. Convert the file: `20` becomes `٢٠`, the comma becomes `،`. Log:
"cue 2, digits and comma, form only, string unchanged otherwise". Cue 3
says "الأفضل في الشارقة", which the claims log does not support: remove it,
list it in the note, send the claim to `compliance`. Second run:

```
fnr_c0031_cap_ar_v1.srt: 2 cues
  digits: arabic-indic 5, western 0
  (the six sign lines now show one family each)
  PASS one digit family, one set of signs
```

Keep that output with the file. Done: clean output, one removed cue
listed.

## Mixed-direction test that was run (2026-12-14)

Line: "خصم 20% على قهوة Fanar اليوم" (a number, a percent sign and a Latin
name inside Arabic), burned by FFmpeg 6.1.1 `subtitles` with DejaVu Sans
from an SRT file [S12700].

- Plain line: the rendered order was wrong. The last word, "اليوم",
  stood at the right edge where the first word, "خصم", belongs, and the
  Latin name sat out of place.
- Same line wrapped in U+202B at the start and U+202C at the end: read
  right to left from "خصم" to "اليوم", with the number and the Latin name
  in place.

So the wrapping rule in step 7 is not a courtesy: without it the
burned sentence reads in the wrong order. Test every mixed line in the
render of the build you will deliver with; a different libass version or
a different player may behave differently, which is why the render is
the check and the text box is not.

## Choosing

- **Burned captions of speech** fit a vertical social film and any
  platform that drops sidecars. They do not fit a film that needs a
  viewer's language choice: add a sidecar per language.
- **Fixed on-screen text from the copy** (hook, price, call to action)
  fits every brief; it is never reworded by the editor. A line that
  cannot fit goes to a roll, not a smaller font.
- **U+202B and U+202C wrapping** fits an SRT or ASS file for a render
  you control. A player that applies its own bidirectional rules may
  not need it; the near alternative, isolates (U+2067 and U+2069), is
  rejected here only because the render tests above used the wrap pair.
  [judgment]
- **The digit script** fits every caption file before hand-off; it does
  not replace the render check or the Arabic reader panel.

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
