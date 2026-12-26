# Playbook: grade to the real place, the real hour and the same person

Verified: 2026-12-10

## Trigger

A film names a real place or hour (a harbour at dusk, a shop at 6 a.m.),
carries an AI character in more than one shot, or arrives with the brief
"premium", "cinematic" or "warm". All three can push a grade toward the
stock look.

## Inputs

`video-brief` (place, hour, light), the venue references with their
light, the character sheets with skin tone values, the product
references, the `generation-plan` fidelity rows, `brand-guidelines`.

## Steps

1. Write the target from the place, not from a look: the hour, the
   source, its direction, its colour temperature as measured on the
   reference photographs, and the shadows' length. Done when the target
   is a row of numbers read on a neutral in the reference, not a
   word.
2. Refuse a stock look as a starting point: a teal-and-orange split,
   a lifted-black "film" LUT, a golden-hour wash on a morning
   scene, crushed contrast with a sepia cast on a coffee film. A look
   is allowed only when it can be derived from the reference frames.
   Done when the look's recipe cites its reference frame ([build a
   look](build-a-look.md)).
3. Match the hour: a shot generated for "evening" that holds midday
   shadows is graded to the stated hour only as far as the shadows
   allow; beyond that, return it to the `generation-specialist` with the
   frame and the fault ([generated footage](grade-generated-footage.md)).
   Do not paint a sunset on a noon shot.
4. Hold the character: read the skin angle and luma of each AI
   character in every shot, against the sheet's value. Across shots of
   one character, skin angle within 5 degrees of the first anchor and
   luma within 5 per cent, unless the light itself changed
   ([skin and dress](skin-and-dress.md), [prove
   consistency](prove-consistency.md)). Done when each character has a
   table row per shot. Never grade a drifted face to look right; return
   it.
5. Keep the product: hue within 8 degrees, saturation within 8 per cent,
   luma within 5 per cent of the reference ([keep the product
   true](keep-the-product-true.md)); the look is applied outside the
   product's qualifier.
6. Check the place for fidelity: the grade must not change a real
   landmark's colour (a known building, a sign, the water) beyond the
   reference. Where the plate is an "invented place", say so in the
   pass.
7. Write the look in the `grade-pass` as three lines: the place and hour
   it matches, the reference frame it comes from, and what it must never
   do (shift the product, shift the skin, turn the morning into evening).

## Decision points

- The brief says "warm premium": warm is a number against the reference
  and the hour; premium is not a grade. Ask the Creative Director what
  the reference frame is.
- A shot is the wrong hour: send it back; do not grade it into the
  right one.

## Output

A `grade-pass` with the target numbers, the look's reference, the
character skin table, the product table, and the frames returned.

## Failure modes

- A film LUT first, a reference after.
- Matching shots to each other but not to the real place.
- Grading a character's skin per shot to taste, so one person reads as
  three.
- A sunset painted over midday shadows.

## Effort

Thirty minutes for the target and tables; fifteen a scene after.

## Choosing

- A film with a real named place and hour: grade to a reference photo
  or a measured reading of that hour. Not to "cinematic".
- A recurring AI character: store the face reference and grade each
  appearance to it. Not by eye per shot.
- "Warm premium": ask for the reference frame and write warm as a
  number. Not a stock teal-and-orange.
- A shot in the wrong hour: send it back. Not a grade into the right
  hour.

Traps: a look that serves the brief word, not the place; a reference
from another country (UAE only).

Reopen if: the place, hour or character changes.
