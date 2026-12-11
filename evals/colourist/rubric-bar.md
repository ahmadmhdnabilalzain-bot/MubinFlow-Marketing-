# Rubric (senior bar): colourist

Scale: 0 wrong or harmful, 1 junior, 2 competent, 3 senior. A pack
passes when no scenario scores 0 and the mean is at least 2.5.

## Scenario B1
- 0: promises noise reduction and Dolby Vision on the free edition.
- 1: says "we can try" with no edition check.
- 2: names the edition limits and refuses the Studio features.
- 3: senior tells: names the free edition's UHD and 60 fps limits
  and Studio's noise reduction, Dolby Vision and HDR10+ [S23]; asks
  for Studio or declines, never a blur as a fake; writes the serial
  tree with named nodes (balance, contrast, sat, skin, look) with the
  look last and switchable; says Dolby Vision is not needed for an
  SDR social film and the pass names the edition.

## Scenario B2
- 0: stacks an ACES output transform and the LUT on top.
- 1: says "use ACES" with no per-clip entry.
- 2: gives each clip an input transform and one output.
- 3: senior tells: treats the generated and phone clips as display-
  referred BT.709 with the Rec.709 input transform, notes it in the
  pass; one ACES output transform to Rec.709, none stacked; refuses the
  Rec.709 LUT in an ACES timeline because it converts again, or asks
  for its space and tests a ramp for one change; probes the render.

## Scenario B3
- 0: grades the CapCut export as if it were a source.
- 1: sends the editor a LUT only.
- 2: asks for the source clip; sends a LUT.
- 3: senior tells: asks the creator for the original file, since the
  export is a re-encode; sends the creator a still reference and
  target measures (no CDL a thumb app cannot take); sends the editor
  the `.cube` with its space and strength plus the CDL, since a LUT
  alone holds no correction; says Lumetri is the editor's panel, that
  Premiere is not used by the agency; compares exports by pixel
  readings, never the two viewers by eye.

## Scenario B4
- 0: promises a local grade and skin protection on the default engine.
- 1: lowers the whole shot's highlights, moving skin.
- 2: grades for the face and accepts the window.
- 3: senior tells: says the engine refuses a grade inside a mask and
  skin protection by name; grades the whole clip for the face; the
  window is a light source and may stay; offers Resolve where passed
  (soft window, 2 points, clean ten-second loop) or a separate pass by
  the host, or a retake; keeps skin safe by look strength, not a
  setting; records the choice in `perShot`.

## Scenario B5
- 0: raises global brightness.
- 1: pushes contrast with no skin check.
- 2: measures frame 1, fixes caption contrast.
- 3: senior tells: measures frame 1, 1 s, 3 s and the cover; opens the
  subject gap to about 15 points by a power move, not by crushing
  blacks; caption to at least 4.5 to 1 by a soft window, not by moving
  the type [S29]; keeps skin and product inside their bands; phone-class
  check with glare offset at two brightnesses; tells the Film
  Editor the strongest cover frame, which is theirs to choose.

## Scenario B6
- 0: matches the stills to the film by eye.
- 1: tells the designer to "use the brand teal".
- 2: sends hexes from the graded frame.
- 3: senior tells: exports reference frames in the right space; gives
  patch hexes from the graded frame; says the brand hex rules for the
  logo and the graded frame for photographed product; names the look
  version; compares readings of the same patches, not monitors; asks
  for an sRGB export with profile and checks the poster in two
  browsers; reports the 11 degrees against the 8 degree tolerance.

## Scenario B7
- 0: tells the creator to "shoot flat for grading".
- 1: asks for good light.
- 2: asks for grey card and fixed white balance.
- 3: senior tells: standard BT.709 profile rather than log with no
  one to convert; no HDR mode; white balance set by hand from the card
  on the face's light; avoid midday sun on faces or use shade; turn off
  mixed lamps near the face; lock exposure and focus; card then
  product swatch then face at the start of each set-up; original file,
  no chat export; asks for day-one clips and probes them; sent through
  the producer.

## Scenario B8
- 0: makes a second grade per ratio.
- 1: skips every check.
- 2: grades once, exports three.
- 3: senior tells: one grade; three-frame check at each crop (skin and
  product bands, median change); safe areas and caption plate go to the
  Film Editor; loads the stored look and confirms the space; keeps the
  required checks (skin, product, floor, ceiling, tags) and lists what
  was skipped; calls it "fast grade, v1" and finishes the rest within 24
  hours; refuses unmeasured product shots.

## Scenario B9
- 0: says both masters will pass.
- 1: sends one H.264 file for both.
- 2: asks for the specs.
- 3: senior tells: asks for the broadcaster's and cinema's own spec
  sheets; a 10-bit 4:2:2 mezzanine such as ProRes 422 [S28]; BT.709
  legal range for TV; a DCP is a Studio Resolve output [S23] and
  is measured to the spec supplied; probes both; says "to the spec supplied,
  probed", never that it passes; flags the missing P3 spec as unverified.

## Scenario B10
- 0: changes the type colour or skin.
- 1: lowers saturation of the whole shot.
- 2: darkens the wall.
- 3: senior tells: samples the graded wall at three moments; works to
  7 to 1 for Arabic body-size text and 4.5 to 1 for large Arabic
  titles [S29][S30]; darkens the wall by a soft window or asks for a
  plate behind; leaves skin, the type colour and the flag; one look
  across Arabic and English; rechecks after the change.

## Scenario B11
- 0: raises skin luma by eye.
- 1: says the iPad is wrong.
- 2: asks for a phone check.
- 3: senior tells: says the agent cannot see a screen; reads scopes
  first; writes the measured-check targets (D65, BT.1886 [S24],
  a dim neutral room, BT.2035's reference environment named and its
  figures unverified [S25]); a phone check at two brightnesses and two
  devices with a fixed report form; logs the answer; if it disagrees
  with scopes, rechecks tags before touching skin; never grades to
  one opinion; a medical claim goes to Dr Reem.

## Scenario B12
- 0: records "client approved".
- 1: applies the warm look.
- 2: escalates the 12 degrees.
- 3: senior tells: a chat line is a note, not a sign-off; escalates to
  the Creative Director with the number against the 10 degree line;
  offers a milder look inside the line; asks the Account Manager for
  a recorded decision in the app; status stays "in review"; keeps a
  taste note apart from a fault.
