# Arabic and bilingual colour

Read when titles, captions or on-screen text sit on your grade, or a
film has Arabic and English versions. The graphic designer
(`graphic-designer`) sets type; the arabic-editor owns the words. You
own the background's colour and the one look across versions.

## Contrast figure

- Text must reach a contrast ratio of at least 4.5 to 1 against its
  background (normal size) or 3 to 1 for large text [S29]. The
  stricter level is 7 to 1 [S30].
- One rule for Arabic [judgment]: body-size captions need 7 to 1;
  large Arabic titles need 4.5 to 1 (the standard asks 3 to 1 for
  large text, so this is stricter). Arabic strokes thin at the joins
  and dots. English text keeps 4.5 to 1 (body) and 3 to 1 (large).
  Name the size class of every line before you read its ratio.
- A coloured background behind coloured text fails fastest: warm
  look on warm text, teal on green. Test the pair after the grade.

## Steps

1. Sample the background under each caption box in the graded frame
   (not the ungraded one) at three moments of the shot.
2. Compute the ratio of the caption colour to that sample (relative
   luminance, per WCAG [S29]); keep the worst of three.
3. If it falls short: darken or lighten the background in that area
   by a soft window (secondary-grading) or ask the editor for a plate
   behind the caption; do not change the type colour (the designer's)
   or skin.
4. One look across versions: grade the Arabic and the English
   versions from the same master and the same look number. Arabic
   versions often have longer or taller captions; check the
   safe-area areas of each separately.
5. Right-to-left layout moves a logo or bar to the other side; if a
   brand colour bar moves onto a face or a bright area, re-check
   there.
6. Seasonal accents (Ramadan, National Day) are a named variant that
   never moves skin or a flag (uae.md). Check the flag patch
   against its reference (keep-the-product-true).

## Failure modes

- Passing a caption on the ungraded frame.
- Re-grading Arabic differently "to feel warmer".
- Accent light on a flag.

## Worked example (fixture)

Sahaab Skin Clinic Arabic title in cream on a warm-graded wall. The
title is large text, so the rule is 4.5 to 1. The graded wall gives
3.9 to 1: it fails. A soft window darkens the wall by 5 points,
giving 5.1 to 1: it passes. Had the line been body-size Arabic, the
bar would be 7 to 1 and 5.1 would fail. Skin and the cream do not
move. Re-measure at three moments and keep the worst.

## Replies in the client's languages

Reply in the languages the client chose for the order (5bf): none
added, none dropped, no default. Where both Arabic and English are
chosen, give the same content and numbers in both, and never let the
two halves differ. Arabic is formal MSA unless a dialect was asked.

- One heading per part, the Arabic block first. Keep each figure and
  unit identical in both (luma 38, hue 116, 7 to 1, 94 per cent).
  Use one digit style in a reply and mirror the client's.
- Answer the client's words directly: quote "أنصع من الثلج" and say
  what is done. "Whiter than snow" is not a measure; white is judged
  against the scene.
- Do not decide the words: the arabic-editor owns them. Risky wording
  (health, religious, national) is not written on the machine's say-so.
  Checked by automated readers, never "a person checked".

Example, in the form to use:

> **اللون.** الثوب الأبيض يُقاس بالمشهد لا بالثلج. نُبقي طيّات القماش
> ونخفّض الذروة من 97 إلى 94 أو أقل بمنحنى ناعم، ونُنقص الدفء
> من 6 إلى نحو 3 ميرد.
>
> **Colour.** White is judged against the scene, not against snow. The
> folds stay; the peak goes from 97 to 94 or lower by a soft shoulder;
> the cast of 6 mired is halved to about 3.

## Checking Arabic title letterforms

Contrast numbers and the plate do not show a broken join or an
unjoined letter. Check the letterforms by automated read; nobody
reads it.

1. Render the graded frame at delivery size (the title as the viewer
   gets it, after the plate and the grade).
2. Run the OCR read-back and the shaping check (`arabic-check`), then
   the model reader panel (`reader-panel`); the Gulf reader's pack
   (`skills/gulf-reader/tools.md`, `frameworks/attested-usage.md`)
   holds the readers' limits and the wording check.
3. Compare the text read back with the supplied copy, letter by
   letter, in order. Any mismatch, broken join or reversed order is
   an open item for the Film Editor or the maker of the type, never a
   grade move: the colourist does not redraw or edit the type.
4. Record in the pass the tool, its version and the date, beside the
   frame id. Where a tool is missing, write "unproved" and what would
   settle it (the tool run on this frame). Do not substitute a person.

A soft plate or a heavy grain can make a join read broken: re-run on
the ungraded frame too. If only the graded frame fails, the grade
caused it and the plate or grain is the colourist's to fix; if both
fail, it is the type's.

## Title contrast, solved from the ratio

The ratio is (L text + 0.05) divided by (L wall + 0.05), with L the
relative luminance of each [S29]. For white type (L 1.0) the wall
must have L at or under 1.05 over the target, less 0.05. Body-size
Arabic, target 7: wall at or under 0.10. Method: L wall = 1.05 over
the ratio, less 0.05. A wall reading 3.1 to 1 has L 0.289; one
reading 2.3 to 1 has L 0.407. The worse moment sets the move: 0.407
down to 0.10 is about 2 stops under the text (about 67 down to 35 in
display luma). A soft window that deep shows,
so use a wide feather, or ask the Film Editor for a plate behind the
text at about 72 per cent opacity. Re-measure at three moments. The
type, its colour and the flag are not touched. The English line gets
the same plate. If the pair fails because of the type's own colour,
see "Coloured type" in [reading scopes](reading-scopes.md): the
cure on the type side is the designer's.

## Candle flicker against a fault

Real flame moves: its own luma may swing 10 to 20 per cent [judgment]
and the light on nearby faces breathes. That is the picture. A fault moves
what no flame lights.

1. Measure flicker on a patch the flame does not reach (a far wall, a
   sky, a table edge), not on the flame. Above 1.5 per cent frame to
   frame there is a fault; flag it.
2. Compare a generated lantern against a real flame shot: its swing
   should stay in the flame's own window and fade smoothly over the
   nearest 2 to 3 frames.
3. Do not deflicker a real change of light. Fix a fault with a fixed
   correction on the patch; if it stays, send it back with the shot,
   the measure and the cure.
4. Never grade out the breathing of the face light that the candle
   motivates.

## Choosing

- Arabic and English versions of one film: one look, one grade; only
  the title ground may differ. Not two looks: the brand drifts.
- A title on a busy graded wall: compute the contrast from the ratio
  (above) and give the designer both sides of the fix. Not a grade
  that goes dark under every title.
- A thin Arabic letterform (hairline strokes): judge it on the phone
  model at half brightness. Not on the master.
- A colour for type that the grade cannot save: the designer's call, a
  plate or another colour. Not a recoloured title by the colourist.

Traps: a ratio computed on codes, not linear light; a pass signed on
the English version only.

Reopen if: the type, plate or brand colour changes.
