# Playbook: grade a film

## Trigger

A `rough-cut` is signed (the picture is locked) and the film needs
its `grade-pass`. For a generated film the `generation-plan` assets
are already accepted.

## Inputs

`rough-cut` (shots, timelineRef, draftRef), `generation-plan`,
`production-plan`, `creative-brief`, `video-brief`, `brand-guidelines`
(palette), reference frames of the real product where one exists.

## Steps

1. Read the rough cut whole, then each shot's source and tags. Done
   when every shot has an input space and the film's working and
   delivery spaces are written down (colour-pipeline).
2. Measure every shot with the suite's look measure; write the table
   (level, range, balance, saturation, skin share). Done when no shot
   is unmeasured.
3. Pick a hero shot per scene: best light, main subject, skin or
   product in view. Done when each scene names its hero.
4. Correct each hero: exposure, black and white points, balance,
   saturation. Done when it meets the targets in measures-and-
   tolerances.
5. Match the other shots of each scene to their hero (match-shots).
   Done when the strict table holds or each gap has a reason.
6. Check every person (skin-and-dress) and every product
   (keep-the-product-true). Done when each passes or is listed.
7. Fix generated faults the grade can cure; list the rest
   (grade-generated-footage). Done when the list names an agent for
   each remaining fault.
8. Build the look and apply it last (build-a-look). Done when it is a
   CDL plus at most one LUT, switchable, in a named space.
9. Match across scenes within the looser table; justify the gaps.
10. Deliver check: levels, tags, a phone view at two brightnesses
    (deliver-for-platforms). Done when the checks pass.
11. Build the before-and-after sheet and write the grade-pass
    (prove-consistency, template). Done when every field is filled.
12. Run the pre-hand-off checklist and take it into your edit pass.

## Decision points

- Shot needs a stronger grade than three moves: it is a take
  problem; take it to your edit pass or the generation
  specialist, do not push the grade.
- Look conflicts with the product's true colour: the product wins.
- The best-lit shot of a scene is a wide with no face: it is the hero
  for level and balance; each face is judged against its own band
  (match-shots step 3).
- A scene has only one shot: it is its own hero; compare it with the
  neighbouring scenes only through the looser table.

## Quality gate

Strict table holds in each scene; skin and product pass; peaks and
floor within the limits; tags verified; every row of the pass has a
space; the sheet shows each shot before and after.

## Output

`grade-pass` ([template](../templates/grade-pass.md)).

## Failure modes

- Grading before the transform or before matching.
- A look applied under the corrections so each shot's fix fights it.
- A grade that moves the cut: it never does; changes to the lock go
  through your edit pass.

## Effort

A film of three shots: 60 to 90 minutes of measures and moves. Ten
shots: half a day. Longer than that means too many faults to cure
(refuse them).

## Choosing

Choose how much of the method a film gets, from the brief.

- A film of one to three shots from one source (a product reel, a
  single generated scene): steps 1 to 5 and 10 to 12 in one sitting,
  one hero. Not a scene-by-scene sheet: there is only one scene.
- A film of many shots over several scenes: the full twelve steps, a
  hero per scene, the strict table per scene and the looser table
  across them. Not one hero for the film: scenes differ by design.
- A film with generated faults the grade cannot cure: grade the
  curable, list the rest by agent (grade-generated-footage). Not a
  heavier grade that hides faults and breaks skin.
- A film that is a cut-down of a graded film: reuse the stored look
  and references, re-read every shot that moved, and write the
  version. Not a fresh grade: the series drifts.
- A film with a deadline the checks cannot meet: send the master with
  the unproved items named. Not a claim of "checked".

Traps: grading before the transform is fixed; applying the look under
the corrections; judging a shot by the shot alone, not the scene; a
sheet built from the draft engine.

Reopen if: the picture lock changes (any shot added, cut or reordered
means a new read of the affected scene) or the delivery list changes.
