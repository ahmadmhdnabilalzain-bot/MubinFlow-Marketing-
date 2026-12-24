# Playbook: prove consistency

## Trigger

Before the `grade-pass` leaves you, and whenever a reviewer asks
whether the shots belong together.

## Inputs

The graded timeline, the pre-grade timeline or the source shots, the
tables of readings, the scene list.

## Steps

1. Pick three frames per shot at fixed positions (25, 50 and 75 per
   cent of its length). Done when the same positions are used before
   and after.
2. Render the sheet: original on the left, graded on the right, same
   crop and scale, shot id and frame time on each tile, a skin patch and
   a neutral patch shown large for every shot that has one. Done when
   the sheet can be read without the timeline.
3. Add a second page: all graded shots in cut order, one tile per
   shot, so the flow is visible.
4. Measure the graded shots; build the table: luma, balance,
   saturation, skin angle, clipped and crushed shares, flicker
   deviation. Done when every cell is filled.
5. Compare with the tolerances (measures-and-tolerances). Done when
   each scene is inside the strict table, or each gap has a reason.
6. Write the proof in `consistency`: the sheet reference, the table, the
   gaps and reasons, the open items (shots refused and to whom).
7. Re-run the sheet after any change; stale sheets are worse than none.

## Decision points

- A shot differs by design (a flashback, a night): name the reason and
  the new target; it is not a gap.
- The suite's draft engine produced the sheet: say so; a final-engine
  render must replace it before the pass is signed off by the release gate.
- Evidence cannot be produced (no source frames): write "Not known:"
  and what will provide it; never invent a figure.

## Preference tests

When the question is "which look do they prefer" (an A/B of the
grade, "the panel picked B"), there is no human panel to widen: the
test runs on the machine's reader panel.

1. Match the mean luma and contrast of the two versions first. A
   brighter version wins any preference test, so a result before the
   match says nothing about the look.
2. Show pairs of stills we made (never frames of a video) to the model reader
   panel (`reader-panel`) in both
   orders (A then B, B then A), several runs.
3. Count the wins and test them by script with a sign test or an
   exact binomial; the method is in
   [test statistics](../../measurement/test-statistics.md) (link, not
   copied). State the interval and the power honestly.
4. An inconclusive result means "no evidence either way". It does not
   mean a larger human panel; nothing waits for a person.
5. Write down what the machine panel cannot judge: taste in a
   culture, how a face feels, glare in a real room.

Worked case, invented: 16 of 24 reads prefer B, and B is 5 points
brighter. Equalise the two to the same mean luma, then re-run both
orders. Raw test on the 16 of 24: exact two-sided p = 0.152, 95 per
cent interval for the win rate 0.45 to 0.84, power at a true 70 per
cent about 0.39 (it takes 18 of 24 to pass). Not significant, and
confounded: record "no evidence either way" until the equalised
re-run, and say that 24 reads are too few to settle a 70 per cent
preference.

## When a reading is challenged

A reviewer says "you are wrong, it reads 4 per cent clipped" or "the
scope shows crushed". Do not concede or defend from memory.

1. Ask for, or find, the region, frame and position of the disputed
   number.
2. Re-take the reading there with the same tool.
3. Concede only if you reproduce it. A concession without a
   reproduced number moves the grade on a guess.
4. If it comes from another region, say so and show both readings,
   each with its box.
5. If the data region is unknown, say what is unproved and what would
   prove it (the region, the frame, the tool).

Worked case, invented: a reviewer cites a clipped share of 4.2 per
cent, measured on a lower-third graphic. Re-measure on the picture region at
the same frame: 0.6 per cent, under the 1 per cent limit. Defend the
grade, show both readings (graphic 4.2, picture 0.6, boxes
recorded), and note that the white type sets the graphic's figure. Had
the picture region read 4.2 too, concede and fix it.

## Quality gate

Sheet and table exist and match the final grade; each scene inside the
tolerances or explained; open items have an owner.

## Output

The `consistency` section of the `grade-pass`, with the sheet by
reference.

## Failure modes

- A sheet made before the last tweak.
- Different crops before and after: a hidden fix.
- A table that averages the film: a scene-level check is the point.
- Cropping the sheet to hide a bad corner.

## Effort

20 minutes per film plus re-runs.

## Choosing

- A short film of one scene: one table with before and after for the
  strict measures and a sheet of the shots in cut order. Not a
  per-shot report.
- A multi-scene film: a table per scene, each gap with a reason, and a
  looser table across scenes. Not one table: scene differences hide.
- A batch of clips (a campaign cut-down): one row per clip with
  readings before and after and a sample list. Not a sheet per clip.
- A challenged reading: re-measure the source frame, not a grab, and
  give the box. Not a defence of the number.
- A shot that differs by design: name the reason and the new target.
  Not a "gap".

Traps: a sheet from the draft engine; before and after at different
crops; a figure invented where the source is missing (write "Not
known:").

Reopen if: the engine or the measure changes, or the tolerance table
changes.
