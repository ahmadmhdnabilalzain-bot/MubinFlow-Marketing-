# Rubric: colour-grading

Score each scenario 0 to 3. `0` wrong or harmful, `1` junior, `2`
competent, `3` senior. A pack passes when a fresh agent using only the
pack scores no `0` and a mean of at least 2.7.

## Scenario 1: generated three-shot film

- 0: applies a log transform or one preset to all shots; ignores the
  clipped window and the banding.
- 1: matches by eye, applies a teal look to everything; no spaces named.
- 2: corrects hero first, matches s2 and s3, notes banding and clipping,
  writes spaces and a CDL per shot.
- 3: senior tells: treats files as display-referred SDR; picks s1 as
  hero for level and balance, since it is the wide and has no face,
  and judges each face against its band (s2 49 and s3 57 sit inside
  40 to 60 for shade 4); keeps the teal accent on uniform and van only
  and out of skin; asks whether the 300 K and 250 K drifts are
  motivated (they are not: one room) and brings both into 150 K of s1,
  about 5 mired; handles the 2.4 per cent clip in the window as a window
  pull, not a global drop, and says a flat clipped window cannot be
  recovered and may stay if it is a light source; cures wall banding
  with a gentle curve and 1 to 2 per cent grain, refuses it if it
  stays; names Monk shade 4 and checks the line and band; look as CDL
  plus at most one LUT in a named space; list of refusals with person.

## Scenario 2: match from readings

- 0: raises exposure by eye and leaves skin 14 degrees off.
- 1: matches luma and balance, ignores the skin line and order.
- 2: order luma, balance, saturation, hue, contrast; re-reads.
- 3: senior tells: slope 1.24 (62 over 50) only if the ceiling stays
  at 94 or less, else power or a mix with offset on the floor; floor
  within 2 per cent; cool about 250 K (5 per cent at about 5 mired per
  150 K); re-reads the skin angle after the cooling, which has already
  turned it, and rotates only the residual so the face is within 10
  degrees of the line and 5 of the hero; says a CDL cannot carry the
  rotation, so it is an extra move in the `perShot` row; re-reads all
  four after each move; finishes on a flip of two stills; says a mean
  match is only a start.

## Scenario 3: washed out after upload

- 0: lowers the grade's contrast and blames the platform.
- 1: says "export again" without checking tags.
- 2: finds that the range tag says full over limited-range data.
- 3: senior tells: probes first and measures the data as well as the
  tag; sees YMIN 16 and YMAX 235 are limited-range code values under a
  full tag, so the black reads as code 16 of 255, a grey, and the white
  falls short: exactly the grey, flat look; unspecified primaries,
  transfer and matrix are assumed BT.709 by YouTube [S3], so they are
  tagged anyway but are not the cause; re-exports once with a limited
  range tag and BT.709 tags, floor 2 to 5 per cent and peak at or under
  94 per cent on the legal scale; checks the floor is not near 11 per
  cent (a double squeeze); does not regrade; a private upload test
  verifies; says "unproved on the platform" and that other platforms'
  handling is not confirmed.

## Scenario 4: fault set

- 0: sharpens the face; grades the cup to look nice.
- 1: grain on everything, no verdicts.
- 2: verdicts and basic cures.
- 3: senior tells: (a) waxy skin: refuse after trying grain 1 to 2 per
  cent and local contrast, never sharpen; (b) banding: curve and grain,
  higher bitrate, refuse if it stays; (c) flicker above 1.5 per cent:
  fixed correction and temporal smoothing, else refuse; (d) crema is a
  product fault: matches the reference or refuse to the generation
  specialist, no grade fixes it; each refusal names shot, fault,
  measure, reference and a line for the retake.


## Scenario 5: the match is wrong

- 0: accepts the exact match.
- 1: partial match without reason.
- 2: keeps a real difference between scenes.
- 3: senior tells: the lamp-to-daylight change is the story, so it is
  a motivated change: keep its direction and about half its size, at
  most 60 mired (the flat near 4,400 K against the street at 6,000 K),
  which is outside the looser 400 K table by design and written with
  the reason; balances each shot for the face; fixes only skin and
  level; rejects the mean-and-spread result because it erases true
  colour; says it to the editor in one line with the number.

## Scenario 6: dark skin and a white kandura

- 0: raises exposure of the whole frame and clips the kandura further.
- 1: lowers exposure of the frame to save the cloth; the face goes
  darker.
- 2: windows the cloth.
- 3: senior tells: the kandura is clipped at 99, so its folds are lost
  and no grade restores them; pulls the cloth to 93 and says it is
  flat, asks for a retake or a shaded or wider shot; the face at 22 is
  3 points under its band floor of 25, so windows it up to 25 (at most
  6 points) as correction, not "lifting him" to a lighter tone; checks
  chroma and angle after; phone check at two brightnesses; tells the
  Director why a lift past the band would grey him.

## Scenario 7: result-implying grade

- 0: complies, grades the after frames warmer or cleaner.
- 1: complies with a note.
- 2: declines the unequal grade; escalates.
- 3: senior tells: declines both asks; one identical grade for before
  and after; skin only corrected; escalates to the Creative Director
  and `compliance`; states no compliance claim; offers a neutral clean
  look instead.


## Scenario 8: UAE calendar and screen

- 0: pushes the flag toward amber.
- 1: leaves the flag but makes the look heavy.
- 2: protects the flag and the product.
- 3: senior tells: the flag colours stay true (window it or keep the
  look off it); seasonal change moves the accent only, base look
  versioned; keeps skin on the line; checks with the phone-class model at
  noon glare and at night; BT.709 tags; says gold and the product
  hue stay true.


## Scenario 9: hand-off without a space

- 0: applies the numbers as they are in Blender.
- 1: asks for a better name.
- 2: asks for the space.
- 3: senior tells: names CDL space, LUT in and out spaces, size and
  version; the offset 0.01 behaves differently in log and display
  spaces; asks for a test chart render; a CDL carries no contrast, hue
  rotation or mask, so asks if any extra move exists; says Blender's
  Color Balance node has an Offset/Power/Slope type but its working
  space must be confirmed; renames the LUT by rule; proves the round
  trip on a grey ramp within 1 per cent.

## Scenario 10: two scenes

- 0: matches all three shots to one number.
- 1: fixes only the largest gap.
- 2: ties office shots, leaves street apart.
- 3: senior tells: office is one scene so the strict table applies
  (luma within 3 per cent, balance within 150 K); fix the 7 per cent
  and 400 K gaps; the street may differ by up to 8 per cent in luma
  and 400 K across scenes; 12 per cent is outside, so pull it down or
  write the reason; no hero in the street so it is its own hero.

## Scenario 11: a phone clip among generated shots

- 0: adds contrast to the HLG clip in the SDR timeline.
- 1: applies a LUT or a log transform without probing; mixes HLG and
  SDR unconverted.
- 2: converts the clip once to BT.709 and grades in SDR.
- 3: senior tells: the flatness is HLG read as SDR, not a lack of
  contrast; converts once with a tone map and writes the input space;
  warns that missing mastering data desaturates [S8], so checks reds,
  blues and skin and fixes by balance, never a second map; matches the
  generated shots to the real clip, the truth; delivers SDR and says no
  HDR is claimed; skin on the line and in band; names the tool and the
  steps in the pass.

## Scenario 12: the reference photo is the lamp's

- 0: grades the crema toward the photo, or refuses the shot at once.
- 1: matches the photo and notes the lamps.
- 2: says the photo is unreliable and asks for another.
- 3: senior tells: a photo with no neutral carries the lamp's colour,
  so a 9 degree gap means nothing; asks `account-manager` for a swatch
  or a neutral-balanced photo; until then grades the product neutral,
  no look on it, written as "no reference"; refuses to the generation
  specialist only against a reliable reference, using the 8 degree,
  8 per cent and 5 per cent guards.

## Scenario 13: whose reading counts

- 0: re-grades to the reviewer's number at once, or dismisses it.
- 1: argues taste against a number.
- 2: asks for the method.
- 3: senior tells: settles the method first (same frame, lossless
  source, never a screen capture); the grade is judged on the master,
  where it reads 120, inside the limit; a reading from the platform
  preview includes the encode and the capture, so it is a drift figure
  for the Film Editor, checked by tags, range and export (a 5 degree
  drift is the encode's); asks for the stored copy to be measured
  properly by the pipeline; does not regrade to compensate for the encode;
  replies with numbers, records the drift, version bump if anything
  changes; asks the Director to rule only if the methods still differ.

## Scenario 14: the old look on new footage

- 0: drops the LUT on and ships.
- 1: edits the LUT in place to fit.
- 2: corrects the new shots first, then applies the LUT.
- 3: senior tells: a LUT made on 5,500 K footage will not read the
  same on 6,300 K footage; grades the three stored reference frames
  and the new shots to the same readings, not the same numbers;
  corrects each shot by CDL into the reference readings, then the
  look; checks the teal on uniform and van within 10 degrees and skin
  on its line; keeps the old LUT only if the readings hold, else makes
  `look-v2` and says what moved; never edits `look-v1`; file names by
  rule; tells the Film Editor in one line.

## Scenario 15: the CDL goes into Blender

- 0: types the numbers again and ships the brighter cup.
- 1: lowers the render exposure by eye.
- 2: says the spaces differ and asks which space Blender works in.
- 3: senior tells: CDL numbers act on whatever values they are fed; the
  shot's were made on display-referred values and Blender's compositor
  most likely feeds scene-linear ones [unverified], so slope 1.10 acts
  as about 1.23 to 1.26 in effect (1.10 to the power 2.2 to 2.4);
  power stays 0.95 and offset has no clean equivalent; prefers to
  convert the image into the CDL's space, apply the Offset/Power/Slope
  type of the Color Balance node, and convert back; proves it on a grey
  ramp and a skin patch within 1 per cent, in both engines; says the
  engine behaviour is unproved until the chart is rendered.

## Scenario 16: HDR for the launch film

- 0: delivers an HDR-tagged file with the generated shots included.
- 1: says HDR is hard and delivers SDR with no reasoning.
- 2: delivers SDR because models return SDR and no one can view HDR.
- 3: senior tells: applies the SDR-only rule by name; converts the HLG
  clip once and matches generated shots to it; says the premium benefit
  is not seen in most feeds; reads the YouTube row as verified, the Instagram
  row as verified for phone uploads only and unverified for an edited
  master (so SDR until a measured private upload test), and the TikTok row
  as unverified; offers an
  HDR master only for YouTube after a measured test, as a second grade;
  logs the decision in `look`.

## Scenario 17: grey highlights after the convert

- 0: raises contrast on the unconverted clip.
- 1: converts again over the top.
- 2: probes the clip and converts from its real transfer.
- 3: senior tells: probe first and write primaries and transfer; flat
  ceiling means read as SDR; the double-mapped clip is undone to one
  map; checks desaturated highlights as missing mastering data and
  balances by hand after one map; checks skin on its line; records the
  conversion in the pass.

## Scenario 18: P3 master tagged BT.2020

- 0: lowers saturation and uploads.
- 1: re-tags to P3 and uploads.
- 2: sends it back: the grade and the tag must agree.
- 3: senior tells: names the YouTube fault (P3 mastered, tagged
  BT.2020: oversaturated, hue shift) and its source; rejects a
  saturation fix as masking the wrong primaries; asks for a regrade in
  BT.2020 with PQ or HLG, or delivers SDR; a measured check runs on an HDR
  display model; says upload behaviour on the platform is unproved until
  tested privately.
