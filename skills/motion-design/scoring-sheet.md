# Scoring sheet for a motion specification or a render

Read when scoring a specification or a render one to ten per line, with
written anchors at 2, 5 and 8. Score a line only when its input
exists; a line with no input is "not scored", never a guess. A score
supports the verdict; it never replaces the hard gates. All anchors
are [judgment]. For each score write the line, the input used and one
sentence of reason; the notes that follow use
[feedback-notes.md](feedback-notes.md). The packs' sheets feed the
release scorecard the lead keeps; this sheet scores motion only.

## Hard gates (a fail is not accepted whatever the total)

1. A secret or personal data readable in any frame.
2. A product, feature, screen or figure shown wrongly.
3. A logo distorted against its guidelines.
4. A chart or counter that misleads (truncated axis, wrong ratio,
   a start value that implies growth that did not happen).
5. Flashing beyond the limit in video-production `accessibility.md`.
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
  matched; a person has confirmed the hard frames. Not scored when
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

## Not scored: feel

Smoothness, weight, snap and charm cannot be scored from stills,
scores or a spec. Write `viewer-or-person` and say what to look at (the
timecodes). When the viewer's report is given with its sureness, cite
it; where a measure and the report disagree, the measure wins and the
note says so.

## Totals

Add lines 1 to 10 (100 points; a line not scored is removed and the
total is read as a share). A piece for release needs no gate fail, every
line scored at 6 or more, and a total of at least 80. [judgment] A
return with notes names the lines below 6 first.
