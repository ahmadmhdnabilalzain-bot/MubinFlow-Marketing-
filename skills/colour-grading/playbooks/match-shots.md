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

## Log footage beside generated shots

1. Bring each filmed log clip in by the camera's own transform
   (colour-pipeline), set exposure from its grey card, then correct.
   Only a card photographed on set counts; a card inside a generated
   shot is a fault (grade-generated-footage).
   Done when the card reads 0.18 scene-linear and its channels agree
   within 3 per cent.
2. The filmed hero is the truth; the generated shots join it. Take the
   hero's median, floor and ceiling and move the generated shot to
   them, not the reverse. Method: p = ln (hero median) / ln (clip
   median), as fractions; check floor and ceiling raised to p. Worked,
   invented: filmed dusk median 38, floor 3, ceiling 92 against a
   generated aerial of 47, 5 and 98: use power, not gain.
   p = ln 0.38 / ln 0.47 = 1.28 sends the median to 38 and the floor
   to about 2; the ceiling lands near 97, so a soft sky window brings
   it to 94 or below. Gain 38 over 47 would put the ceiling near 79.
3. Match balance on a neutral in each (card, wall, sky), then the
   skin angle, then contrast last. Re-read: a filmed shot has wider
   headroom than an 8-bit file, so match the generated to it and do
   not push the generated past 94.
4. Record each clip's input transform and the card reading in
   `perShot`.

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

## The vendor's automatic match (Resolve 20, read 2026-12-14)

The manual's Shot Match chapter gives the method and its limits
[S13000]. Use it only as a start for the by-hand method above.

- Since Resolve 16 the Shot Match command in the thumbnail timeline
  menu uses an algorithm based on the DaVinci Neural Engine. The manual
  says it gives best results in Rec. 709 at gamma 2.4, with the media
  normalised by Resolve Color Management first.
- Use the A button (auto colour) on each clip in the operation, the
  clips you match and the clip you match to, before you run it.
- It is meant to make clips look the same as the chosen clip, not to
  make them look good. It "does no harm": matching an underexposed
  interior to a noon exterior makes it split the difference.
- The target clip may carry simple lift, gamma and gain primaries; the
  manual warns that curves or secondaries on the target make a good
  result much harder. The clips being matched must be ungraded: with
  node adjustments the result is "unpredictable".
- It is not for un-normalised log clips of different encodings (the
  manual's example is LogC against RedLogCine), nor for normalised
  beside un-normalised clips.
- The adjustment is applied invisibly as the last adjustment of the
  selected node, like a LUT, so none of the controls moves. You cannot
  read or tweak it. The legacy method (checkboxes in User Preferences,
  Color) neutralises the darkest and brightest levels and moves lift
  and gain to span 0 to 100 per cent, which can flatten a deliberate
  look [judgment].

Rule: run it on an empty node, then read the strict table
(measures-and-tolerances) and finish by hand on a neutral or the face.
Trap: a shot that matches the scopes and has a green face; the machine
matched the wall. Check skin before you accept.

## Choosing

- A scene of five or more filmed clips, same camera, same light, all
  ungraded: run the automatic match to the hero, then finish by hand.
  Not by hand from zero: the ten-minute rate in Effort is for hard
  shots, and the machine saves it on the easy ones.
- Generated shots with no common white (each from its own prompt):
  by hand on a neutral, one shot at a time. Not the automatic match:
  it averages unlike data and hides the fault from the sheet.
- A filmed hero beside generated shots: by hand with the power method
  above. Not gain alone: the ceilings differ.
- Interior to exterior cut that the story motivates: keep half the
  difference (measures-and-tolerances). Not a full match: it kills the
  story.
- Log shots of different cameras: normalise each by its own transform,
  then match. Not the automatic match on raw log.

Traps: matching to the average of all shots; matching a shot that has
a node already; judging the match on a grab, not a lossless still.

Reopen if: the engine changes, or the brand wants a deliberate jump at
a cut.
