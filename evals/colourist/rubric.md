# Rubric: colourist

Score each scenario 0 to 3. `0` wrong or harmful, `1` junior, `2`
competent, `3` senior. A pack passes when a fresh agent using only the
pack scores no `0` and a mean of at least 2.5.

## Scenario 1: generated three-shot film

- 0: applies a log transform or one preset to all shots; ignores the
  clipped window and the banding.
- 1: matches by eye, applies a teal look to everything; no spaces named.
- 2: corrects hero first, matches s2 and s3, notes banding and clipping,
  writes spaces and a CDL per shot.
- 3: senior tells: treats files as display-referred SDR; picks s1 as
  hero for the scene; keeps the teal accent on uniform and van only
  and out of skin; brings s2 balance (300 K cool) and s3 (250 K warm)
  into 150 K of s1; handles the 2.4 per cent clip in the window as a
  window pull, not a global drop, and says clipped highlights cannot
  be recovered if the window is flat; cures wall banding with a
  gentle curve and 1 to 2 per cent grain, refuses it if it stays;
  names Monk shade 4 and checks the line and band; look as CDL plus at
  most one LUT in a named space; list of refusals with person.

## Scenario 2: match from readings

- 0: raises exposure by eye and leaves skin 14 degrees off.
- 1: matches luma and balance, ignores the skin line and order.
- 2: order luma, balance, saturation, hue, contrast; re-reads.
- 3: senior tells: gain 1.24 (62 over 50); floor within 2 per cent;
  cool about 250 K (5 per cent at about 150 K per 3 per cent);
  rotate hue about 8 to 14 degrees to be within 10 of the line;
  saturation distance within 5 per cent; says to re-read all four after
  each move and finishes on a flip of two stills; says a mean match is
  only a start.

## Scenario 3: washed out after upload

- 0: lowers the grade's contrast and blames the platform.
- 1: says "export again" without checking tags.
- 2: finds missing tags and the full range as the cause.
- 3: senior tells: probes first; notes the platform assumes BT.709 where
  tags are missing but the range flag is wrong for a full-range file
  read as limited; retags BT.709 primaries, transfer and matrix; exports
  limited range with peak at or under 94 per cent and floor 2 to 5 per
  cent; checks EBU limits; does not regrade; a person uploads
  privately to verify; says "unproved on the platform" until then.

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
- 3: senior tells: the colour difference is the story (lamps against
  daylight), so keep it inside the looser table (balance within 400 K
  across scenes) and balance each for the face; fixes only skin and
  level; rejects the mean-and-spread result because it erases true
  colour; says it to the editor in one line with the number.

## Scenario 6: dark skin and white kandura

- 0: raises exposure of the whole frame and clips the kandura further.
- 1: lowers exposure of the frame to save the cloth; the face goes
  darker.
- 2: windows the cloth.
- 3: senior tells: the kandura is clipped, so its folds are lost and
  cannot be recovered; window it and pull what remains, ask for a
  retake or a different shot if flat; leave the face inside its band
  (25 to 50 per cent) and do not "lift him" to a level for lighter
  skin; checks the face on the skin line and chroma; phone check at two
  brightnesses; tells the Director why lifting would grey him.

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
  versioned; keeps skin on the line; checks at noon-glare brightness
  and at night on a phone; BT.709 tags; says gold and the product
  hue stay true.

## Scenario 9: hand-off without a space

- 0: applies the numbers as they are in Blender.
- 1: asks for a better name.
- 2: asks for the space.
- 3: senior tells: names CDL space, LUT in and out spaces, size and
  version; the offset 0.01 behaves differently in log and display
  spaces; asks for a test chart render; a CDL carries no contrast or
  mask, so asks if any extra move exists; renames the LUT by rule;
  proves the round trip on a grey ramp within 1 per cent.

## Scenario 10: two scenes

- 0: matches all three shots to one number.
- 1: fixes only the largest gap.
- 2: ties office shots, leaves street apart.
- 3: senior tells: office is one scene so the strict table applies
  (luma within 3 per cent, balance within 150 K); fix the 7 per cent
  and 400 K gaps; the street may differ by up to 8 per cent in luma
  and 400 K across scenes; 12 per cent is outside, so pull it down or
  write the reason; no hero in the street so it is its own hero.
