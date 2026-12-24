# Scoring sheet for a motion specification or a render

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

**This sheet scores motion work only. It is not a score of the piece.**
A finished piece is judged against reference pieces from the five leading
companies of the client's field by blind model viewers that did not make it
(`docs/standards/quality-bar.md`); until that comparison is made the
piece has no score for craft, however high the lines below are. A
motion line at 8 says the lettering, timing or layout met its measures;
it never says the piece is good, and the maker's scores are not the
recorded score.

Read when scoring motion work one to ten per line, with written anchors
at 2, 5 and 8. The rules are those of video-editing `scoring-sheet.md`;
this file adds the lines for motion and says which area of the quality
bar each feeds. A score supports a verdict on the motion work and does
not replace the hard gates. All anchors are [judgment]. Notes that
follow a score use [feedback-notes.md](feedback-notes.md).

## Rules (as in video-editing scoring-sheet.md)

1. Score a line from 1 to 10 using the anchors; between anchors is
   allowed. A line takes the score of its weakest measured criterion.
   6 is the floor (every measured criterion at or above the 5 anchor).
2. Each line names the inputs it rests on (the fourteen in video-editing
   `inputs.md`) and cites the value. A line whose inputs are not held
   is `not scored`; never guess.
3. A line that needs moving picture is `provisional`: score what the
   measures support, write `viewer-or-check`, and keep it provisional
   until the viewer's report (input 14) is sure about it
   (`viewer confirmed`) or the automated check passes (`held for machine check`
   until then). Arabic lettering is checked by machine
   (`automated check`).
4. A line at 3 or below returns the piece for that line.
5. The motion work meets its floor when no hard gate failed, every line
   is at 6 or more, none that applies is `not scored` or provisional, and the
   total
   is at least 90 per cent of the points scored (the 90 of 100 pass
   mark, LEDGER 4uc). That is a floor under the comparison with reference
   pieces, not a pass of the piece.

## Feeds the quality bar

Cite these lines as `md` (this pack's scoring sheet) in the bar's
feeder lists: area 1 Objective and audience fit: line 12; area 3 Story
and script: lines 4 and 12; area 4 Visual quality: lines 2, 6 and 11;
area 5 Editing and pacing: lines 3 and 9; area 7 Brand consistency:
line 5; area 8 Factual and product accuracy: line 7; area 9 Technical
delivery: lines 8 and 10. The hard gates below are the bar's critical
failures 2 (product wrong), 4 (private information), 5 (restriction
broken) and 8 (text changes the meaning), plus the motion-specific ones.

## Hard gates (a fail returns the work whatever the total)

1. A secret or personal data readable in any frame.
2. A product, feature, screen or figure shown wrongly.
3. A logo distorted against its guidelines.
4. A chart or counter that misleads (truncated axis, wrong ratio,
   a start value that implies growth that did not happen).
5. Flashing beyond the limit (video-production `accessibility.md`).
6. Text the viewer cannot read in the time given.
7. A broken file: wrong size, rate, frame count or alpha.
8. A claim in motion text that differs from the approved copy.

## 1. Specification completeness

Input: the specification.
- 2: feel words; rows without frames or curves; no reasons.
- 5: most rows have numbers; some reasons missing; tokens absent; one
  guardrail unaddressed.
- 8: every row has in, out, property, from, to and curve; tokens
  defined; reasons keyed by id; the lint in motion-specification.md
  passes; open items listed with an owner.

## 2. Hierarchy and choreography

Input: the beat sheet and the spec; for a render, bursts.
- 2: several things lead at once; no ranks; stagger wrong way round.
- 5: one lead per beat in most beats; a support competes in one.
- 8: every beat has a lead, supports and ground; groups defined;
  entrance and exit directions agree; overlap within 8 frames.

## 3. Timing and curves

Input: the spec; for a render, the burst progress curve.
- 2: one curve for everything or random curves; durations unrelated
  to distance; start frames off by more than 3.
- 5: curve family consistent; one or two lengths off; frames within 2.
- 8: tokens used throughout; measured curve within 0.05 of spec; start
  and end frames within 1; exits 70 to 80 per cent of entrances.

## 4. Legibility and reading time

Input: stills, the transcript, the spec.
- 2: text moves while read; holds under reading time; contrast under
  3 to 1.
- 5: holds meet reading time on most text; one contrast under 4.5.
- 8: every hold at least the reading time after the rest frame; contrast
  4.5 to 1 or more in start, middle and end frames; sizes meet minimums.

## 5. Brand and guardrails

Input: the brand sheet, frames, the final logo frame.
- 2: palette off; logo recoloured or distorted; wrong font.
- 5: palette and type right; one guardrail unchecked.
- 8: hex values sampled and equal; logo end frame within 1 per cent
  of the artwork; clear space and minimum size met.

## 6. Composite and edge craft

Input: edge strips, matte measures, track error.
- 2: visible halos or slipping tracks in the samples.
- 5: edges clean in the samples; one measure just outside its limit.
- 8: all measures inside limits at every sampled frame; light and grain
  matched; a blind model viewer has passed the hard frames. Not scored when
  there is no composite.

## 7. Truth: data, screens, product

Input: the spec, final frames, the parity list.
- 2: baseline not zero, labels differ, demo data missing.
- 5: honest charts; one label unchecked; parity list partial.
- 8: bar ratios within 2 per cent; counters end on the supplied
  string; parity list complete; no secret in any sampled frame.

## 8. Technical delivery

Input: file data, difference series, determinism check.
- 2: wrong size or rate; repeated frames; alpha missing.
- 5: file data right; one repeated frame; alpha present but mode not
  stated.
- 8: file data equals spec; no repeats outside holds; two renders
  identical; alpha tested over two backgrounds.

## 9. Restraint and level

Input: the spec, the motion budget from the series.
- 2: vocabulary above the level; motion on legal text.
- 5: level respected; budget 10 points over.
- 8: vocabulary within level; budget inside the band; stillness used on
  purpose; the movement test passed for every event.

## 10. Platform and accessibility

Input: stills against safe zones, luminance series, the spec.
- 2: elements in the interface zone; flashes unmeasured.
- 5: safe zones met; luminance not run.
- 8: safe zones met with overshoot added; flashes counted; reduced
  variant specified where the piece will live on a web page.

## 11. Composition and richness

Input: sampled frames, the luminance histogram (input 7), the
empty-band shares ([vertical-composition.md](vertical-composition.md),
[depth-and-richness.md](depth-and-richness.md)).
- 2: the lower half of the frames is empty; the hero is under 5 per cent
  of the area; 4 to 6 tone bins (on the lit area for a dark scene);
  flat edges.
- 5: no two adjacent empty bands; hero 8 to 14 per cent of the area;
  7 or 8 bins; one light direction; no texture.
- 8: no empty band; hero 15 per cent or more; 9 or more bins; shadows,
  grain and parallax inside the effect budget; every hold alive
  ([holds-and-ambient-motion.md](holds-and-ambient-motion.md)).

## 12. First frame, product and end card

Input: frame 0, the first 60 frames, the last card, the spec's
arithmetic ([product-and-hook-frame.md](product-and-hook-frame.md),
[end-cards.md](end-cards.md)).
- 2: frame 0 abstract or blank; the product never shown; the end card
  holds fewer frames than its reading arithmetic and shrinks type to fit.
- 5: frame 0 has a subject and words; the product appears after 2
  seconds; the card meets its arithmetic but has two actions or a small
  lockup.
- 8: frame 0 passes the cover test, the grid crop and quarter size; the
  product or real mark is large by frame 60; one action; lockup 55 to
  70 per cent of the width; the card meets its arithmetic with the
  options applied in order.

## Reading the contact sheet

`contactSheet` in `packages/video-tools` (`contact-sheet.ts`) writes
one PNG of 36 frames, 6 by 6, evenly spaced from the first frame to the
last, with the time under each, and for every cut a strip of four
frames: the two before it and the two after it. A clip under 36 frames
is refused.

- Read the sheet left to right, top to bottom: the story order, the
  first frame (cover test), the last (end card) and any cell that is
  empty, cut off or off-brand. Cells are 6 to 20 frames apart, so a
  sheet shows layout and pacing and never smoothness.
- Read a join strip as two pairs. Frames 1 and 2 should differ only by
  motion; frames 2 and 3 are the cut; frames 3 and 4 should differ only
  by motion. A hard change inside a pair is a pop or a second cut.
- The three measures of `measuring-a-render.md` feed lines 3 and 8:
  a pop or a dead stop caps line 3 at 5, stepping caps line 8 at 5,
  and a measure `held for machine check` keeps its line provisional.
  [judgment]

## Not scored: feel

Smoothness, weight, snap and charm cannot be scored from stills,
scores or a spec. Write `viewer-or-check` and say what to look at (the
timecodes). When the viewer's report is given with its sureness, cite
it; where a measure and the report disagree, the measure wins and the
note says so.

## Totals

Add the scored lines. A line not scored is removed and the total is read
as a share of the points of the lines scored. The total is a measure of
the motion work. The piece's score is the quality bar's, made by a
reviewer agent who did not make it, with the reference comparison.

## Choosing

- The full twelve-area sheet: fits a final delivery and any hero piece
  that goes to a client. Does not fit a mid-build check, where the
  hard gates plus the area the work is in are enough.
- Hard gates first, always: a fail returns the work whatever the
  total. Near alternative to a total score: none; do not average a
  gate away.
- Compare with reference pieces: fits judging a new style. Does not
  fit a template batch, where one approved reference is the standard.
- Score feel separately: it is not scored here; write it as a note so
  a high total cannot hide a flat piece.

Traps: scoring your own piece alone (use two blind model viewers,
  or the two-candidate method); rounding half points up; reading the total
before the gates.
