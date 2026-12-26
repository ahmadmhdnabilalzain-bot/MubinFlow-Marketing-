# Playbook: open the job

Verified: 2026-12-06

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

## Trigger

The `rough-cut` is signed and the `production-plan` declares
`piece-needs-compositing`. Run this before any other playbook.

## Inputs

`production-plan` (signed), `generation-plan` with its assets accepted,
`rough-cut` (signed: the picture is locked), `creative-brief`,
`brand-guidelines`, the supplied product photographs or footage.

## Steps

1. Confirm the declaration. Open the production plan and find the
   line that says the piece needs compositing and which shots. Done
   when you can quote it. If it is absent, stop: tell the Creative
   Director, make no pass, and name the shots that seem to need work.
2. Confirm the lock. The rough cut is signed and its `timelineRef`
   resolves. A shot you change keeps its in and out points to the
   frame; a change of length is a re-cut and belongs to your edit pass.
3. List the shots in the rough cut with the work each needs: cut-out,
   product placement, relight, removal, track and attach, graphic,
   repair, enlarge, frames. One shot may need several; write them in
   the order of the order-of-work rule below.
4. For each shot, look at its first, middle and last frame and the
   hardest frame (hands, edge, fast move). Record frame numbers.
5. Route each task with the who-does-the-work framework: bench,
   service or change of shot. Done when every task has a route and a reason.
6. Price the paid tasks. A task that needs a model is an `effects`
   asset; check the signed generation plan has the row and its
   estimate. No row: that task is an open issue for the Creative
   Director, not a request.
7. Apply the least-work rule to each shot (when-not-to-composite).
   Done when each shot is marked do, change shot, or decline.
8. Write the work list and go to the matching playbooks. End with
   write-the-composite-pass.

## Order of work

Do the steps in this order on any shot; the order changes the result:
1. Stabilise and repair the plate (repair, steady).
2. Remove and clean up (clean plate before anything is added).
3. Enlarge the plate, if it must be (before inserts, never after).
4. Retime the plate, only if the speed needs it (before inserts: a
   retimed composite smears the insert's edge and freezes its grain).
5. Track the plate; cut out and place the insert.
6. Match light, shadow, reflection, colour, grain at the output rate.
7. Graphics over the result, then recheck the whole shot.

## Choosing

- Shot passes as it is: write "no work"; do not invent a task.
- One task: route it with [who does the work](
  ../frameworks/who-does-the-work.md) and go to its playbook.
- Three or more tasks on a shot over 4 seconds: ask for time before
  starting, as the decision points say.
- Trouble from the source (wrong product or pose): send it back to
  the generation specialist; a composite cannot cure it.
Near alternative: start with the easiest shots; not before the lock,
since a cut that moves loses a track.

## Decision points

- Shot passes as it is: no row of work; say "no work" in the pass.
- Shot needs three or more tasks and is longer than 4 seconds: check
  in your edit pass if it can be cut shorter or split. [judgment]
- Shot's trouble comes from its source (wrong product, wrong pose):
  go to the Creative Director for a new generated shot.

## Quality gate

Every shot in the rough cut is accounted for: work, no work, changed
shot or declined. Every task has a route. No paid task lacks an asset.

## Output

A work list that becomes the rows of the `composite-pass`
([template](../templates/composite-pass.md)).

## Failure modes

- Starting work before the lock, then a cut moves and a track is lost.
- Enlarging or retiming after the insert is placed: the insert goes
  soft or morphs.
- Treating "the product looks off" as a composite job when the shot
  was generated with the wrong product: replace the shot.

## Effort

Reading and triage: 20 to 40 minutes for a film of ten shots. [judgment]
