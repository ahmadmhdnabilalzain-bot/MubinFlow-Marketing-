# Live run: blender, R1 hero scene cameras for site-v3

Model: Sonnet 5.5 subagent (in session). Date: 2026-12-16.
Prompt files: skills/blender/SKILL.md,
skills/blender/website-product-hero-scene.md (and the links it needs),
`packages/scene-kit/src/render/spec.ts`. Not in this checkout:
`site-v3/PICTURES.md`, `r1.jpg`, the Web Developer's slot facts. Nothing
was run in Blender; every number was derived by hand and marked so.

## Scenario

Plan the R1 hero scene cameras for the wide and phone slots, English and
Arabic, with text space.

## Expected (the senior bar)

Slot table; one camera per slot and language; lens shift, not rotation;
Arabic flip in the scene; named objects; passes; `.glb` and poster;
hand-offs; checks; conflicts between review lists flagged, not decided.

## Actual (summary)

Four slots with box fractions, four cameras (50 mm, sensor-fit
horizontal, zero pitch, shifts of about 0.22 and 0.17), a scene of two
live screens and six waiting panels with a full naming table, passes per
slot, a `.glb` plan with the Arabic edition from one source, posters per
slot and edition, hand-offs, checks, and a list of conflicts between the
Claude and Gemini review lists for the Creative Director.

## Did the playbook carry the answer?

- Slot table: form yes, numbers no. Fixed: start proportions, the phone
  text band, who chooses the ratio.
- Camera plan: partly. Lens shift yes; no sign or unit; the scene kit's
  camera spec has no shift. Fixed: sign, unit, the wider-canvas crop.
- Names: partly. Fixed: group first, two-digit numbers, ten-object limit.
- Passes: partly. How a hand-built scene reaches the passes is not
  stated. Open.
- Arabic edition: yes for the flip; a mock-up needed the rule "move
  objects, keep meaningful geometry". Fixed.
- `.glb`: partly (camera shift, two editions in one file). Fixed as
  notes, marked unverified.
- Fallback: partly (clay or final, one per edition). Fixed.
- Hand-off: partly; the Creative Director's review of the clay render
  was missing. Fixed (step 9). Who receives the `.glb` and posters
  depends on `website-order.md`, which does not exist yet.
- Conflicting review lists: no step existed. Fixed (step 9).
- Judge step: no test for "box empty". Fixed (object-id pass, tone).

## Changes made after the run

`website-product-hero-scene.md`: slot proportions, shift sign and
canvas equivalent, naming scheme, edition build rule, glTF camera note,
poster rule, conflict step, box-empty test.
