# Review on-screen titles and graphics

## Trigger

A `video-brief` or `design-deliverable` carries Arabic on screen: name
cards, headlines, prices, calls to action, banners, carousels, or
text inside a still. Input is the title sheet, the still frames or the
graphic's text layer.

## Inputs

- The title sheet: one row per piece of on-screen text, with text,
  language, direction, numerals and timing.
- Still frames or exports; where the design has a text layer, the
  layer's text.
- The Arabic brand sheet (`arabic-brand-sheet`).

## Steps

1. **Read the sheet rows.** Take the `text` exactly as shown for every
   Arabic row. Done when each row has its Arabic text copied out.
2. **Check each row's text** against the brand sheet and the approved
   copy: names, prices, dates, digits. Done when each row is ticked
   or is a finding.
3. **Check the row's data**: language, direction (rtl for Arabic),
   alignment, and the numerals field against the sheet's digit
   family. Done when every Arabic row says rtl and one digit family.
4. **Read the frames.** Read the text you can see in each still and
   compare it with its row. Done when each visible Arabic line is
   matched to a row; a word that differs, or a row not shown, is a
   finding. A read from a picture can be wrong, so say "read from the
   frame" in the finding.
5. **Send what shaping decides to the machine check**: that letters
   connect, that marks sit right, that brackets and punctuation fall
   on the correct side, that nothing is clipped. The agent cannot
   judge shaping; the machine read-back and shaping check do. Write
   each as "machine check pending", with the row id.
5a. **Joining and stretching.** Where the layout asks for stretched
   names or forced joins, apply the "Joining and stretching" method
   (punctuation-and-marks framework) and run `scripts/joining-scan.mjs`
   on the rows. Done when each row has a scan line and no raw name was
   rewritten.
6. **Rank and write**, row by row.

## Decisions

- Text in the frame differs from the row: the frame is the truth, the
  row is a finding for the designer or editor, and the copy is checked
  against the approved line.
- Letters appear separated or reversed: stop; it is a source problem
  (pasted presentation forms or hand reversal), not a copy problem.
  Report it to the designer and do not rule on the copy. [S6]
- A bilingual card with different claims in its two blocks: level 2.

## Quality gate

Every Arabic row has a verdict and every shaping question has a "automated
check" line naming the Gemini read-back or the attested-usage check that
settles it.

## Output

Findings per title-sheet row or graphic, then the list of machine checks
pending.

## Failure modes

- Saying the Arabic "looks right" from a picture.
- Checking the text and not its row data (a row with ltr on Arabic).
- Missing a price shown only in the frame.

## Effort

About five minutes per row; a 12-row sheet in an hour with the frames.
