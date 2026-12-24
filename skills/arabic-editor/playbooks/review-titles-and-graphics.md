# Review on-screen titles and graphics

## Trigger

A `video-brief` or `design-deliverable` carries Arabic on screen: name
cards, headlines, prices, calls to action, banners, carousels, or
text inside a still. Input is the title sheet, the still frames or the
graphic's text layer.

## Inputs

- The title sheet: one row per piece of on-screen text, with text,
  language, direction, numerals and timing.
- Still exports (film: cropped caption stills, 4ox); with a text layer, the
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
4. **Read the stills.** Read the text you can see in each still and
   compare it with its row. Done when each visible Arabic line is
   matched to a row; a word that differs, or a row not shown, is a
   finding. A read from a picture can be wrong, so say "read from the
   still" in the finding.
5. **Send what shaping decides to the machine check**: that letters
   connect, that marks sit right, that brackets and punctuation fall
   on the correct side, that nothing is clipped. The agent cannot
   judge shaping; the machine read-back and shaping check do. Write
   each as "machine check pending", with the row id.
5a. **Joining and stretching.** Where the layout asks for stretched
   names or forced joins, apply the "Joining and stretching" method
   (punctuation-and-marks framework); the joining check runs on your
   text (`scripts/joining-scan.mjs`). Done when each row has a scan
   line or "scan not seen", and no raw name was rewritten.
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
check" line naming the Claude Opus read-back or the Arabic gate (4me) that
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

## Method of a senior, in order

Verified: 2026-12-14.
1. **Text before shape**: copy each row's text out and check it
   before looking at the picture.
2. **Row data before frame**: language, direction and digits are set
   on the row; a wrong row causes a wrong frame.
3. **Frame against row**: the frame is the truth; a difference is a
   finding for the designer.
4. **Bilingual cards by block**: each block is checked alone, then
   against the other.
5. **List the machine checks** for shaping, clipping and mirroring.

## More traps

- Arabic text typed into a design tool that reverses it: the row
  reads right and the frame reads backwards. [S6]
- A price whose currency sits on the wrong side after a mirror.
- Brackets and arrows that did not mirror.
- A fixed-width box that clips a longer Arabic word.
- A text layer rasterised before review: only the frame can be read.
- A line spaced with tatweel or spaces to look justified.

## Choosing: fix in text, fix in layout or send back

- Wrong word or digit: fix the copy, then the row. Why not the frame
  only: the next export repeats it.
- Right text, wrong shape (reversed, split letters): send to the
  designer with the row id. Why not rewrite the copy: it is not a
  copy fault.
- Text too long for the box: a shorter Arabic line from the author.
  Why not shrink the type: legibility is the designer's limit.
- Unsure of the shaping: "machine check pending". Why not pass: the
  agent cannot see joining.
