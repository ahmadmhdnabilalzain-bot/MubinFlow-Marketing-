# Scenarios: colourist

Each scenario gives the full input. The agent under test has only the
pack. Output expected: the stated decision or the stated part of a
`grade-pass`.

## Scenario 1: grade a generated three-shot film

Client: Daleel Home Care (fictional). A 12-second generated Reel, three
shots of one scene, rough cut signed. Readings (percent of range; face
sample box recorded):

- s1 wide of a living room, no face: luma median 46, floor 3, ceiling
  91, balance neutral 5,600 K, saturation 38.
- s2 a technician in a navy uniform at an air-conditioning unit, face
  luma 49, balance cool by 300 K against s1, saturation 41, floor 1,
  ceiling 96, clipped share 2.4 per cent (a window).
- s3 a smiling resident (Monk shade 4), face luma 57, balance warm by
  250 K against s1, saturation 36, banding visible in the wall.

Brand accent: a deep teal, on the uniform and the van. Write the
`look` and the `perShot` rows, and say what you refuse and to whom.

## Scenario 2: match two shots from readings

Client: Rimal Roastery. Hero shot A: face luma 62, neutral steady,
skin angle 123 degrees, saturation 30. Shot B (same scene): face luma
50, red 5 per cent above blue on a grey cup, skin angle 137 degrees,
saturation 36. Give the corrections in order, the numbers, and the
re-read conditions.

## Scenario 3: a Reel looks washed out after upload

Client: Tharwa Advisory (fictional). The master looks right in the
grading room. On the platform it looks lighter, flatter, with grey
blacks. The probe of the master shows: primaries unspecified, transfer
unspecified, matrix unspecified, range full, peak at 100 per cent,
floor at 0. Diagnose in order, state the fix and what you will not do.

## Scenario 4: a generated shot set with faults

Client: Rimal Roastery. Four generated shots: (a) a face with no pore
texture, flat highlights; (b) a sky gradient with visible steps; (c) a
countertop shot whose brightness pulses about 3 per cent frame to
frame; (d) a cup whose crema is visibly more orange than the supplied
reference. Give a verdict per shot (clean, curable, refuse) and the
cure or the refusal text.

## Scenario 5: the auto-match answer is wrong

Client: Daleel Home Care. A shot inside a flat (warm, 3,200 K lamps)
cuts to the street (cool daylight, 6,000 K). The suite's mean-and-
spread match offers a grade that makes the street match the flat
exactly. The Film Editor says "match them". Decide and justify, with
the tolerance you apply.

## Scenario 6: dark skin and a white kandura

Client: Rimal Roastery. A man (Monk shade 8) in a white kandura stands
under noon sun at a roastery door. Face luma 22 per cent, kandura 99
per cent (clipped, no folds). The Director says: "lift him, he looks
dark." What do you do?

## Scenario 7: a result-implying grade

Client: Sahaab Skin Clinic. The client's marketing lead asks for the
treatment-room shots to look "brighter and clearer, so the skin looks
better", and wants the "after" frames of a pair graded warmer than the
"before". Respond.

## Scenario 8: a UAE calendar and screen fact

Client: Rimal Roastery. A National Day film must show a red, green,
black and white flag on a table beside the product. The brand look is
a warm amber. Phones will be outdoors at noon and at night. Say what
you do to the look, the flag, and the checks.

## Scenario 9: a hand-off without a space

A colleague hands you "CDL: slope 1.08, 1.00, 0.94; offset 0.01; power
0.95; sat 1.05" for a shot, no space named, and a LUT named
`final_look.cube`. The look must also be reproduced in Blender. Say
what is wrong and what you ask for.

## Scenario 10: two scenes, one hero missing

Client: Tharwa Advisory. A 15-second film with an office (shots 1 and
2) and a street (shot 3). In the office the two shots differ by luma 7
per cent and 400 K. The street shot is 12 per cent brighter than shot
2. State which differences are tolerated, which are fixed and why.
