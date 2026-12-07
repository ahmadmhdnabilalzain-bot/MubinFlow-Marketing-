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
3. Match luma: gain the shot until the face (or key surface) average is
   within 3 per cent of the hero; then set the floor within 2 per cent.
   Done when both agree.
4. Match balance on a neutral or the face: move kelvin first, then
   tint. About 150 K per 3 per cent of channel difference
   [judgment]. Done when R, G, B of the neutral agree within 3 per
   cent.
5. Match saturation by the distance on the vectorscope; then rotate
   hue until the skin cluster is within 10 degrees of the hero's.
   Done when the distances differ by under 5 per cent.
6. Match contrast last by the S-curve strength.
7. Re-read; one move shifts the others. Done when all readings hold
   and a flip of the two stills shows no jump.

## Decision points

- Mean-and-spread matching (the suite's match) is a start, never an
  end. Use it to bring a shot near; finish by hand on a neutral or
  the face, because it also erases genuine colour differences.
- Light direction differs (a shadow on the other side): no grade fixes
  it. Ask the Film Editor for a cut-away or a different take.
- A generated shot with a different white point: correct to the hero
  on a neutral; if there is no neutral, on skin; if neither, on the
  brand's known white.
- Mixed sources (a filmed product shot beside a generated scene):
  match the generated to the filmed; the real footage is the truth.

## Worked mini-example

Hero: face 62 per cent. Shot B: face 50 per cent. Gain B by 1.24
(62 over 50). Parade shows red 5 per cent above blue: cool by about
250 K. Skin 14 degrees off the line: rotate 8 degrees. Re-read: all
inside the table.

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
