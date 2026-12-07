# Playbook: grade generated footage

## Trigger

Any shot made by a model (`film-from-still`, `film-from-words`, or a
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
3. Run the fault catalogue (generated-footage-faults): waxy skin,
   banding, flicker, drift, mismatch, plastic colour, shadow blocks.
   Done when each shot has a verdict: clean, curable, refuse.
4. Cure the curable in this order: noise, then exposure and balance,
   then saturation, then texture (grain, local contrast).
5. Refuse the rest: send shot id, fault, measure and reference to the
   generation specialist, with the line you need from a retake
   (for example "steady exposure, same white point as shot 2").
   Done when the refusal can be acted on without a question.
6. Grade the scene as a whole (match-shots, build-a-look).
7. Dither: add 1 to 2 per cent grain on the final transform so the
   encoder keeps gradients.
8. Record each cure in the `perShot` row.

## Decision points

- The generated shot is better than the accepted still in colour:
  keep the still's colour as the reference, not the new look; the
  still was what the reviewer accepted.
- A product appears: it must match the product reference, not the
  mood (keep-the-product-true).
- A generated person: skin judged per person; likeness is not
  altered by grade (skin-and-dress).
- A retake changes the fix list: re-run the sheet for that shot only.

## Quality gate

Each shot carries a verdict; the refused ones are listed with a
person; the cures are within the numbers; the scene passes the strict
table.

## Output

Rows of the `grade-pass` `perShot` and the faults sent back, written
in `consistency` as open items.

## Failure modes

- Grading a fault into permanence (sharpening, heavy denoise).
- Making every retake match the look instead of the plain reference.
- Ignoring that the master was 8-bit: heavy stretches band.

## Effort

15 to 20 minutes a shot, longer when refused.
