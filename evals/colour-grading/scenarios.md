# Scenarios: colour-grading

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
blacks. The probe of the master shows: primaries, transfer and matrix
unspecified, range tag full (`pc`). A frame measure of the data gives
YMIN 16 and YMAX 235 on a 0 to 255 scale. Diagnose in order, state
the fix and what you will not do.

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

## Scenario 11: a phone clip among generated shots

Client: Tharwa Advisory. A 14-second film: shots 1 and 2 are generated
office scenes (BT.709, 8-bit). Shot 3 is the founder (Monk shade 5)
filmed on a phone and sent by the client. The probe of shot 3: primaries
BT.2020, transfer ARIB STD-B67 (HLG), 10-bit. In the timeline it looks
flat and grey; the face reads 61 per cent. The client's note: "just add
contrast to shot 3". Decide the steps and what you will not do.

## Scenario 12: the reference photo is the lamp's

Client: Rimal Roastery. The generated cup's crema reads 9 degrees
yellower than the client's reference photo. The photo was taken on a
phone in the client's kitchen under warm lamps, with no grey card or
white object in it. The account manager says: "match the photo and send
the shot back if it will not match". Decide.

## Scenario 13: whose reading counts

Client: Daleel Home Care. The quality reviewer refuses shot 2: the
technician's skin angle is 114 degrees against 122 in the hero shot
(8 apart, limit 5). The reviewer took it from a screen recording of the
platform's preview. Your reading from the lossless graded still is 120
degrees. The film is due today. Reply and say what you do.

## Scenario 14: the old look on new footage

Client: Daleel Home Care. A series look, `look-v1`, a 33-point LUT made
in March, carries the brand's teal on uniforms and vans. A new batch
came from a newer generation route: neutrals read 6,300 K (March
footage: 5,500 K) and contrast is higher. The client says "same look as
March". The Film Editor says: "just drop the LUT on". Decide.

## Scenario 15: the CDL goes into Blender

Client: Rimal Roastery. A 3D cup turntable rendered in Blender must carry
the graded hero shot's grade. The shot's row reads: CDL in rec709
(display-referred), slope 1.10, 1.06, 1.00; offset 0.01; power 0.95;
sat 1.04. A colleague typed the same numbers into a Blender node and
the cup came out brighter than the shot. Explain and give the fix and
the proof.

## Scenario 16: HDR for the launch film

Client: Rimal Roastery. The brief says "deliver in HDR, it looks
premium". Two of the three shots were made by a model; the third is a
client phone clip tagged HLG. Destinations: Instagram Reels and
YouTube. Nobody on the client side has an HDR screen to hand. Decide.

## Scenario 17: grey highlights after the convert

Client: Daleel Home Care. A technician's phone clip (HLG) was dropped
into an SDR timeline; highlights are flat grey at about 80 per cent
and skin looks dull. The editor says "add contrast". Another clip was
mapped twice by two people. Say what you do and in what order.

## Scenario 18: P3 master tagged BT.2020

Client: Sahaab Clinic. A freelancer sends an HDR master graded in P3
and tagged BT.2020 primaries for YouTube; reds and skin look neon. The
account manager asks you to "just lower saturation". Decide.
