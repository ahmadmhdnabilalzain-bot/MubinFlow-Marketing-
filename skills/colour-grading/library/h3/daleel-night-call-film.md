# Worked example: Daleel Home Care "late call" film, day for night

Verified: 2026-12-14

Fictional client: Daleel Home Care (`docs/standards/fixture-clients.md`).
Figures marked "worked example" are invented; those marked "ran here"
were run in this session on test patches and clips.

## Brief

A 45-second film for the summer peak: a family in an Al Ain villa, the
air conditioning fails in the evening, a technician arrives at night
and the house cools. Shot in one afternoon in daylight because the
location was free only until 5 pm; two shots (the van arriving, the
technician at the gate) must read as night. Delivery: SDR vertical and
16:9 for social; phone-first. Three shots are generated; the
client filmed six (we book no shoot, 4so).

## Colour script

Three beats (`colour-scripts.md`), planned before the grade:
- Heat (0:00 to 0:14): hue 35 (warm sand and amber), saturation 55,
  value 85. Intent: discomfort.
- Night call (0:14 to 0:30): hue 215 (cool blue), saturation 45, value
  30, with a warm accent: the van's headlamps and the porch light.
- Relief (0:30 to 0:45): hue 190 (cool teal-white) at value 70 with
  warm lamp light on skin. Intent: calm.
Turn 1 is 180 degrees of hue; turn 2 is 25 degrees plus a 40 point
value rise, a turn by value under the rule in `colour-scripts.md`.
The brand's teal anchors beats 2 and 3 on the technician's uniform
and the van. Worked example: the strip method of that file read 36,
214 and 192 degrees for the three beats, within 20 degrees of plan on
each.

## The two day shots

Chosen: day-for-night with setting B, exposure -2.5 stops, saturation
70 per cent, gains 0.88 / 1.00 / 1.18 (`day-for-night.md`). Ran here on
patches: sand 78,73,63 (sat 0.20), sky 42,61,96, skin 72,59,54 (sat
0.25), white wall 98,104,111 at 13.7 per cent luma.
- Not setting C (-3 stops, 50 per cent, blue 1.3): sand went to a
  neutral grey 61,60,60 and the villa wall lost its place.
- Not asking for a re-film: the location window had closed.
- Not generating the two shots at night: the generated faces in the
  other shots were already at the limit of consistency
  (`../../playbooks/grade-generated-footage.md`).
Fixes added: the sky darkened with a gradient to three stops under
the day value; two shadow areas softened because the sun's hard
shadows were visible on the gate; porch lamp and headlamps brought back
warm at day levels with soft masks; skin of the technician raised 6
saturation points.

## Memory colours

The villa wall is sand territory; the technician's skin and the
father's skin are held in their bands; the sky is out of frame in four
shots. Not teal and orange anywhere: the film's own teal anchor does
that work, and sand must stay readable (`memory-colours.md`).

## Phone check

Worked example: the three conditions (as graded, shadows +4 codes,
midtones +10 per cent in linear) were rendered for the night shots;
detail in the bottom 10 per cent stayed separated in all three, so no
extra lift was needed (`phone-screens-and-peaks.md`). A real phone in
sun was not used: no contact with real people without the owner.

## Delivery and checks

SDR HD tags, limited range, 8-bit 4:2:0 delivered; titles in RGB, one
conversion, last (`chroma-and-illuminants.md`). The Arabic call-to-
action "اتصل بنا الآن" (call us now) is white on the dark night blue
32,48,80 at 13.12:1 (ran here), passing the 4.5:1 bar at every size
(`delivery-limits.md`). BRNG measured on the master; tag-check passed.

## Recorded in the grade pass

- Look chosen: night call by setting B plus the colour script; rejected:
  setting C (sand lost), a global teal look (sand and skin),
  a re-film and generation (time and consistency).
- Pipeline: display-referred Rec. 709 route with 16-bit intermediates;
  not ACES, since all nine shots are SDR Rec. 709 sources
  (`aces-transforms.md`, "Choosing").
- Needs the owner: nothing was bought.

## Choosing

Use this route when a film has one or two day shots that must read as
night and the rest is at its true hour.
- Few shots, a closed location window: day-for-night at setting B with
  the sky gradient and soft shadows. Not a re-film the client cannot give.
- Many night shots or a hero night scene: generate at night, or ask the client
  to film at night.
  Not setting C at scale: sand goes grey, as the example measured.
- Brand colour present (the teal): let it carry the cool beats. Not a
  global teal-and-orange look.

Traps: a day sky left in frame; hard sun shadows on a gate; judging
the night shot at studio brightness, not on a phone in the three
conditions.

Reopen if: more than two shots need night, or the location window
reopens.
