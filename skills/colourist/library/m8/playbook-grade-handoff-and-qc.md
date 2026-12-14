# Playbook: from a re-cut brief to a measured grade hand-off

Verified: 2026-12-14

When you need X, read from the line of Y:
- The order of work: "Steps".
- What blocks a hand-off: "Quality gate".
- Where each step's detail lives: "Where the detail is".
- Which route fits which brief: "Choosing".

## Trigger

A signed rough cut changes after grading began, or a grade must go to
another tool or a post house, or a client asks "can you prove it
matches". Use it from the brief to the hand-in. It joins the new
reference files of unit M8 into one run; the film-level playbook is
`../../playbooks/grade-a-film.md` and the hand-off playbook is
`../../playbooks/version-and-hand-off.md`.

## Inputs

The signed `rough-cut`, the previous grade pass (if any), the clips and
their probes, the client's delivery spec and screen list, the edition of
the finishing engine, and the brand guide.

## Steps

1. Read the previous pass. Answer each "Reopen if" in its rejected
   alternatives (`alternatives-rejected.md`). Done when each has one
   line of answer.
2. Relink check every clip against its original: rate, frame count,
   duration, start timecode (`grade-round-trip.md`). Done when no clip
   is a proxy and none fails; a failure goes back to the editor.
3. Name the edition and what it lacks (`resolve-studio-colour-tools.md`).
   Done when no planned step needs a tool the edition does not have, or
   it is marked "needs the owner".
4. Check the tags and the pipeline per clip (`../h3/container-tags.md`,
   `../../scripts/colour-check.mjs`). Done when input, working and
   delivery spaces are written.
5. Copy the approved grade onto the re-cut where it applies, then open
   every unmatched or doubtful clip by hand (`grade-round-trip.md`).
   Done when each clip has a grade and a source of that grade.
6. Grade what changed. Build the tree as a spec: serial per shot, look
   last, one layer mixer only if the look needs it
   (`resolve-node-tree.md`). Done when each node has one job and a
   label.
7. Measure per frame and per shot (`measure-in-code.md`). Done when the
   table lists every shot's range, balance and jumps against the
   tolerances, and each failure has a frame number.
8. Bake what must travel: CDL numbers per shot, a cube if a tool needs
   one, tested on a chart (`ocio-tools-and-lut-baking.md`,
   `../../scripts/lut-check.mjs`). Done when `lut-check` passes or each
   flag is explained.
9. Probe the master and run the delivery checks
   (`../h3/delivery-limits.md`). Done when range, tags and phone views pass.
10. Write the pass: look, per shot, consistency table, open issues, the
    rejected alternatives, and the screens assumed
    (`probes-and-profiling.md`). Done when the quality gate holds.
11. Hand off to `film-editor` and `quality-reviewer`
    (`../../templates/grade-pass.md`).

## Quality gate

Do not hand off if any of these is true:
- a clip is a proxy, or a relink check failed and was not reported;
- an edition limit is ignored or a paid tool is assumed;
- a cube has rows outside 0 to 1 that are not explained, or it fails
  `lut-check` on a neutral look;
- a tolerance is missed with no frame number and no reason;
- a rejected alternative has no evidence or no "Reopen if";
- the pass says a screen is calibrated or matches, with no probe
  report from a person.

Traps [judgment]: accepting a ColorTrace match by colour alone; trusting
a name and timecode relink; sending a cube because the receiving tool
"takes LUTs" when the grade has a mask; writing "calibrated" for a
screen no person measured.

## Where the detail is

Filters and measured effects: `ffmpeg-colour-filters.md`. Tools for
stills: `open-colour-tools-stills.md`. Composites and sound:
`fusion-and-fairlight-touchpoints.md`. A worked case:
`example-rimal-recut-handoff.md`.

## Choosing

- A re-cut of a film already graded: all steps; steps 1 to 5 carry the
  value. Not a fresh regrade: it loses the approved look.
- A new short film with no earlier pass: skip step 1 and 5; keep the
  rest. Not the same gate relaxed: the gate stays.
- A hand-off to a post house: CDL and a reference render, and the whole
  gate. Not a project file.
- A single still: not this playbook; use `open-colour-tools-stills.md`
  and `../../playbooks/keep-the-product-true.md`.
