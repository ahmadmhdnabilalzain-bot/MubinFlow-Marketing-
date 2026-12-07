# Playbook: match shots

## Trigger

Two or more shots of one scene differ in level, balance or colour, or
the sheet shows a visible jump when flipped.

## Inputs

`rough-cut`, the hero shot's reading, each shot's reading
(reading-scopes), `generation-plan` accept rows for the shots.

## Steps

1. Choose the hero: best light, main subject, closest to the brief's
   look. Done when it is named and corrected.
2. Read the hero and the shot at the same subject box. Done when the
   box is recorded and the two readings sit in a table.
3. Match luma like with like: face to face, a wide to a wide by the
   frame median, a face to a wide by a shared surface (wall, table);
   the face itself is judged against its band. Raise with slope while
   the ceiling stays at 94 per cent or less (ceiling 75 per cent
   takes gain 1.24); beyond that use power (slope 1.24 on a 50 per
   cent face is power 0.69, which also lifts the floor), then pin the
   floor with offset. Done when the luma is within 3 per cent and the
   floor within 2 per cent.
4. Match balance on a neutral or the face: move kelvin first, then
   tint. 150 K at daylight is about 5 mired (measures-and-tolerances).
   Done when R, G, B of the neutral agree within 3 per cent.
5. Re-read the skin angle: the balance move has already turned it. Then
   match saturation by distance on the vectorscope and rotate hue by
   the residual only, until the skin cluster is within 10 degrees of
   the line and 5 of the hero's. A CDL cannot rotate hue: write the
   move as an extra in the `perShot` row (cdl-and-lut-discipline). Done
   when the distances differ by under 5 per cent.
6. Match contrast last by the S-curve strength.
7. Re-read; one move shifts the others. Done when all readings hold
   and a flip of the two stills shows no jump.

## Decision points

- Mean-and-spread matching (the suite's match) is a start, never an
  end. Use it to bring a shot near; finish by hand on a neutral or
  the face, because it also erases genuine colour differences.
- Ask first whether the change of light is in the story (lamps cut to
  daylight, a door opening). A motivated change keeps part of its
  size (measures-and-tolerances); a generated white-point drift does
  not.
- Light direction differs (a shadow on the other side): no grade fixes
  it. Ask the Film Editor for a cut-away or a different take.
- A generated shot with a different white point: correct to the hero
  on a neutral; if there is no neutral, on skin; if neither, on the
  brand's known white.
- Mixed sources (a filmed product shot beside a generated scene):
  match the generated to the filmed; the real footage is the truth.

## Worked mini-example

Hero: face 62 per cent. Shot B: face 50 per cent, ceiling 71. Gain B
by 1.24 (62 over 50; ceiling becomes 88, inside 94). Parade shows red
5 per cent above blue: cool by about 250 K. Re-read the skin: after
the cooling it is 8 degrees off the line, so rotate 8, not 14.
Re-read: all inside the table.

## Quality gate

The strict table holds in the scene; skin on the line; the sheet
shows before and after at the same crop.

## Output

A `perShot` row for each shot (correction as CDL, space named) in the
`grade-pass`.

## Failure modes

- Matching to the average of all shots: the scene drifts.
- Matching on a screen grab: compression moved the colour.
- Forcing a match across a real change of light (an interior to the
  street): keep the difference in the looser table.

## Effort

10 minutes a shot, plus a re-read.
