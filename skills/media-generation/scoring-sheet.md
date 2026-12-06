# Scoring sheet for a generated result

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

Input: difference scores; the viewer's report or a person. Stills:
not scored.
- 2: visible jumps or objects appearing; or the viewer reports
  flicker or breaking physics.
- 5: no jumps; the viewer is unsure about smoothness, so the piece
  is held for a person.
- 8: no jumps and the viewer is sure of smooth, natural motion.

## 6. Sound or voice (viewer or person)

Input: measured true peak and clipping, the timed transcript, the
viewer's report or a person. No audio: not scored.
- 2: clipping; or a wrong figure, date or price heard; or the voice
  is the wrong register.
- 5: no clipping; the words match the transcript; delivery is
  acceptable but flat or the pace needs a script change.
- 8: no clipping; every word, figure and name confirmed by the
  viewer or a person; delivery fits the brand and the slot within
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

## Reading the scores

- Any line scored 2 or lower: the result is not accepted unless
  editing fixes exactly that line.
- A mean of 6 or more with every scored line at 5 or more and every
  gate passed: accept.
- Otherwise: retry (attempt 1, one cause) or stop.
- Lines "not scored" are listed; a piece whose motion or sound lines
  are not scored is held until the viewer or a person scores them.
