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
  render must replace it before the pass is signed off by anyone who
  relies on it.
- Evidence cannot be produced (no source frames): write "Not known:"
  and what will provide it; never invent a figure.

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
