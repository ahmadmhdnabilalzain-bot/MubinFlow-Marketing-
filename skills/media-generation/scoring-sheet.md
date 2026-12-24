# Scoring sheet for a generated result

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Score one result, one to ten, per line, with written anchors at 2, 5
and 8. Score only a line whose input exists: a line with no input is
"not scored", never a guess. Scores support the verdict in judging.md;
they do not replace its hard gates, and a gate fail is not accepted
whatever the total. All anchors are judgment [judgment].

For each score write the line, the input used and one sentence of
reason.

## 1. Fidelity to the brief

Input: the brief and the frames or file measures.
- 2: the subject, action or setting is wrong; a required element is
  missing; the length or shape is wrong.
- 5: the main elements are present; one is off (wrong action speed,
  extra object) and editing can fix it.
- 8: every element of the brief is present and correct, nothing
  extra, as expected on the sheet.

## 2. The product's truth

Input: the reference and sampled frames; the viewer's report for
motion.
- 2: the product's shape, colour family or print differs visibly
  from the reference in any sample.
- 5: shape and colour match; print or label is soft or shifts in
  one sample.
- 8: shape, colour and print match in first, middle and last samples
  and the viewer is sure the product stays true while it moves. When
  the plate-and-composite route is used, the product is the client's
  file: score "not scored" and note it.

## 3. Composition and clean space

Input: frames; the brief's clean-space instruction.
- 2: the reserved area is occupied in several samples, or the
  subject is cut off.
- 5: the area is clear in most samples; the subject is placed
  acceptably.
- 8: the area is clear in every sample and the subject sits where the
  renderer's layout expects.

## 4. Light and style

Input: frames; the style sentence and the series' earlier pieces.
- 2: light or style contradicts the brief or the series.
- 5: acceptable and consistent in direction; the grade will need
  matching in the edit.
- 8: light direction and quality match the brief and the earlier
  pieces; shadows fall where the overlay's will.

## 5. Motion (viewer or person)

Input: difference scores; the viewer's report or the reader panel. Stills:
not scored.
- 2: visible jumps or objects appearing; or the viewer reports
  flicker or breaking physics.
- 5: no jumps; the viewer is unsure about smoothness, so the piece
  is held for machine check.
- 8: no jumps and the viewer is sure of smooth, natural motion.

## 6. Sound or voice (viewer or person)

Input: measured true peak and clipping, the timed transcript, the
viewer's report or the reader panel. No audio: not scored.
- 2: clipping; or a wrong figure, date or price heard; or the voice
  is the wrong register.
- 5: no clipping; the words match the transcript; delivery is
  acceptable but flat or the pace needs a script change.
- 8: no clipping; every word, figure and name confirmed by the
  viewer or the reader panel; delivery fits the brand and the slot within
  about 5 per cent.

## 7. Fitness for the renderer's overlay

Input: frames; the overlay's size and place from the template.
- 2: the plate moves or changes under the overlay's area; or a
  camera move would slide a static cut-out.
- 5: the area is static and clear; the plate needs a crop to fit.
- 8: locked camera or a move the renderer can apply to the overlay;
  the area is clear throughout; edges and light accept the overlay.

## 8. Technical quality

Input: technical data, difference scores, measures.
- 2: wrong size, ratio or length; heavy artefacts or compression
  blocks in samples; clipping.
- 5: correct size and ratio; minor artefacts that the edit hides.
- 8: correct size, ratio, length and frame rate for the master
  (model-parameters.md, sizes); clean samples; no clipping.

## 9. Stability across the whole length

Input: difference scores at full frame rate; sampled frames across
the length; the viewer's report. Stills: not scored.
- 2: an object morphs or vanishes, edges warp or ghost, or the
  background changes between samples.
- 5: stable in the samples; the scores show no jump; the viewer is
  unsure about the stretches between samples, so the piece is held.
- 8: stable in every sample, no jump in the scores, and the viewer is
  sure that geometry, perspective and reflections hold for the full
  length.

## 10. Camera, artefacts and watermarks

Input: sampled frames, shot boundaries, technical data.
- 2: camera movement that was not asked for, a visible watermark,
  subtitle or generation artefact.
- 5: framing as asked; a faint artefact in one sample that editing
  can cover.
- 8: framing as asked throughout, no watermark, subtitle or artefact
  in any sample (samples are not proof of the frames between: say so).

## 11. Continuity and fit to the cut

Input: the continuity sheet, first and last samples of this and the
neighbouring shots, technical data.
- 2: clothing, props, environment or positions disagree with the
  neighbouring shots, or the shot's ends cannot cut to them.
- 5: one item differs slightly; a cutaway or crop hides it.
- 8: every item matches the continuity sheet; start and end states fit
  the neighbours; length and ratio suit the edit.

## 12. Craft against the references

Input: the side-by-side of matching frames and sound with the named
reference pieces, made by the viewer or the reader panel.
- 2: it would look out of place beside the references: flat light,
  no depth, weightless movement, hollow sound.
- 5: close in framing and light but behind in depth, movement, grain
  or sound design; the gap is nameable.
- 8: it could go on the top five's own page: the same level of
  light, depth, movement and sound, with the product true.
Not compared: not scored, and the piece is held.

## Reading the scores

- Any line scored 2 or lower: the result is not accepted unless
  editing fixes exactly that line.
- A mean of 6 or more with every scored line at 5 or more and every
  gate passed: accept.
- Otherwise: retry (attempt 1, one cause) or stop.
- Lines "not scored" are listed; a piece whose motion, stability or
  sound lines are not scored is held until the viewer or the reader panel
  scores them.
- A strong frame does not carry a weak clip: a clip is scored on its
  whole length and on how it fits the cut, lines 9 to 11.

## Choosing

- Gate fail (a hard gate in judging.md): not accepted, whatever the total;
  do not score to rescue it.
- High total, one line at 2 (for example the product's truth): the low line
  rules; fix that line or change route.
- A line with no input: "not scored"; a guessed score is worse than a gap
  because it reads as evidence.
- Two candidates within one point: choose by the product's truth, then by
  fidelity to the brief; craft and polish break the last ties.
- Hero piece against a small social still: the panel and the reference
  comparison for the hero; the measures and one read for the still.
