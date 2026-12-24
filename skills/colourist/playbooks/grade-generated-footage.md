# Playbook: grade generated footage

## Trigger

Any shot made by a model (`film-from-still`, or a
generated picture used in a film).

## Inputs

`generation-plan` (the asset, its `accept` rows, settings and seed),
`rough-cut`, the still for a `film-from-still`, the reference the
accepted asset was judged against.

## Steps

1. Treat the file as display-referred SDR (colour-pipeline). Done when
   no log transform is applied.
2. Compare the shot with its accepted still or reference frame at the
   same crop. Done when the differences are measured: level, balance,
   saturation, product hue.
3. Test any card, chart or white object inside a shot (see "A card in
   the shot" below). Done when each is measured, never graded to.
4. Run the fault catalogue (generated-footage-faults): waxy skin,
   banding, flicker, drift, mismatch, plastic colour, shadow blocks.
   Done when each shot has a verdict: clean, curable, refuse.
5. Cure the curable in this order: noise, then exposure and balance,
   then saturation, then texture (grain, local contrast).
6. Refuse the rest: send shot id, fault, measure and reference to the
   generation specialist, with the line you need from a retake
   (for example "steady exposure, same white point as shot 2").
   Done when the refusal can be acted on without a question.
7. Grade the scene as a whole (match-shots, build-a-look).
8. Dither: add 1 to 2 per cent grain on the final transform so the
   encoder keeps gradients.
9. Record each cure in the `perShot` row.

## Decision points

- The generated shot is better than the accepted still in colour:
  keep the still's colour as the reference, not the new look; the
  still was what the reviewer accepted.
- A product appears: it must match the product reference, not the
  mood (keep-the-product-true).
- A generated person: skin judged per person; likeness is not
  altered by grade (skin-and-dress).
- A card, chart or white object inside a generated shot is generated
  content, not a reference: see "A card in the shot".
- A retake changes the fix list: re-run the sheet for that shot only.

## A card in the shot

A model draws a plausible card, not a calibrated one. Its pixels are
the model's, so they are not a measurement. Measure it, never grade
to it. Test: do its three channels agree within 3 per cent, and does
it read the same in every shot of the scene? If either fails it is a
fault: list it as an open item for the generation specialist. The
reference stays the accepted still, the product reference or a
supplied swatch. A card photographed on set is another case
(match-shots, log footage).

Worked case, invented: a generated bakery counter holds a "white
plate". Shot 1 reads R 91, G 90, B 89 (spread 2 per cent: passes);
shot 3 reads R 94, G 90, B 82 (spread 13 per cent, a yellow drift).
The plate is not neutral in shot 3, so balancing on it would push
the whole scene blue. Balance on the accepted still's flour sack
instead, and list the plate as an open item with both readings.

## Quality gate

Each shot carries a verdict; the refused ones are listed with the
reason and go back to generation (within its two attempts); the cures are
within the numbers; the scene passes the strict table.

## Output

Rows of the `grade-pass` `perShot` and the faults sent back, written
in `consistency` as open items.

## Failure modes

- Grading a fault into permanence (sharpening, heavy denoise).
- Making every retake match the look instead of the plain reference.
- Ignoring that the master was 8-bit: heavy stretches band.

## Effort

15 to 20 minutes a shot, longer when refused.

## Choosing

- A shot with a curable fault (banding, flicker, a white-point drift):
  grade it by the faults table. Not a return to the maker: it costs a
  generation.
- A fault a grade cannot cure (waxy skin, a wrong product, a card in
  the shot): refuse to the generation specialist with the measure.
  Not a heavy grade that breaks skin.
- A filmed product beside a generated scene: match the generated to
  the filmed. Not the reverse.
- A generated shot that is better than its accepted still: keep the
  still's colour as the reference. Not the new look.
- A batch of generated clips: one row per clip with readings and a
  sample list. Not one grade for all.

Traps: reading a card inside a generated shot as a reference; a retake
that changes the fix list and is not re-sheeted.

Reopen if: the model or its settings change.
