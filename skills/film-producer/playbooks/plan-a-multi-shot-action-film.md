# Playbook: plan a multi-shot action film

Verified: 2026-12-14

## Trigger

A brief for one film of 30 to 60 seconds with a fight, a crash, a chase
or a collapse, in about nine shots of about five seconds, made in one
prompt or in a few. The design is the cut: plan so the editor can cut
it like the owner's reference [S88] when the brief is like it; the
reference shows how good a cut can be, it is not a template (4gx).
The editor's side is the
`film-editor` playbook `cut-an-action-sequence`, and the numbers are in
`docs/benchmarks/higgsfield/reference-the-fall-edit.md`.

## Inputs

The brief; the length; the plan from [design coverage](design-coverage.md);
the generation route and its clip limit from `generation-specialist`.

## Steps

1. Count the shots: length divided by five seconds, rounded. 45 s is
   nine. Done when the count and the mean are written.
2. Set the order of distance before any shot is described (the table
   below): far first, then near, one far glimpse near the end, a near
   last. Done when each row has a distance word.
3. Write each shot's job in four words and the cut out of it: "on the
   lift", "in dust", "on the hit", "during the swing". A shot with no
   cut out is not planned.
4. Write what each shot must give the editor at its head and its tail
   (the table below). Done when every row has a head line and a tail line.
5. Fix the line: the two parties keep their sides in every row. Write
   "mech left, creature right" once and check each row against it.
6. Fix the carried element, one: dust. Write where it hangs in the tail
   of each shot and the head of the next.
7. Set the sound plan in the same table: the hit at each cut, in frames
   from the cut (see the editor's rules).
8. Set the hit shot short (about 3.5 s) and the far shots short (about
   4 s); the others 5 to 6 s. Done when the lengths sum to the film.
9. Send the rows to `generation-specialist` for the cut cues, with
the framework `cut-cues-and-carry-over`.
10. Check the plan with [the plan check](../checklists/plan-check.md).

## What each shot gives the editor

| Place | Give | Why |
|---|---|---|
| Head, 12 f | the element, the sides, a settled frame | the cut lands |
| Tail, 12 f | the movement unfinished, the element | cut on action |
| Whole shot | one clear event; shake with a cause | readable |
| The hit shot | the body leaves frame; the lens lags | the hit outruns |
| The last shot | a figure that leaves; an empty frame, about 1 s | the button |

## Order of distance, nine shots (the reference's, one option)

| Shots | Distance | Share |
|---|---|---|
| 1 | wide, ground level, then near | first 15 per cent |
| 2, 3, 4 | far, aerial, far to mid | to 45 per cent |
| 5, 6, 7 | near, closer, extreme low | 45 to 83 per cent |
| 8 | near, ending far | 83 to 90 per cent |
| 9 | very low, the figure leaves | last 10 per cent |

## Decision points

- Fewer shots (a six-second ad): keep far first, near last, one cut in
  dust, one on action.
- A route that gives only one clip per call: plan the head and tail
  lines as the first and last frames of each call.
- An element the model drops (dust): plan a shot with it in the first
  12 frames as an anchor.

## Quality gate

Every row has a distance, a cut out, a head line, a tail line, the sides
and the carried element; the lengths sum to the film; the hit shot is
the shortest.

## Failure modes

- Nine near shots, so the giants have no size.
- Nine rows with no cut out, so the editor invents the joins.
- A carried element named in the prompt but not in any head line.

## Effort

A plan for nine shots: one to two hours.

## Traps

- Nine shots of equal size with no far-near plan.
- A prompt that names an element once and loses it at the next shot.
- Planning the cut after the shots are made.

## Choosing

- **One prompt for the sequence** fits a route that holds nine shots in
  one call; **a few prompts** fit a route that holds fewer, with the last
  frame of one call as the first of the next.
- **Plan head and tail lines** fits a route that gives one clip per call.
- **A fixed anchor shot** fits an element the model drops (dust): put it
  in the first 12 frames.
- **Six-second version**: far first, near last, one cut in dust, one on
  action; the editor's action cut rules apply.
