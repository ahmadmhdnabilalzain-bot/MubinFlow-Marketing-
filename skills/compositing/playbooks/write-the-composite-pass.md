# Playbook: write the composite pass

Verified: 2026-12-06

## Trigger

The work on the shots is done or held, and the pass must be recorded
and handed to the Film Editor.

## Inputs

The work list from open-the-job; per shot: method, measures, before
and after files; the signed `rough-cut` and `generation-plan`.

## Steps

1. Open [templates/composite-pass.md](../templates/composite-pass.md)
   and fill the header: client, version, author, status, built from
   (`production-plan`, `generation-plan`, `rough-cut`, each with its
   version).
2. One shot block for every shot of the rough cut that has work, in
   the order of the cut. A shot with no work is not listed; the
   hand-off says "all other shots unchanged".
3. For each block write:
   - `work`: the kind (cut-out, placement, relight, removal, track,
     graphic, repair, enlarge, frames), the method in one line, the
     measures and their numbers, and `held for machine check` with frame
     ranges where something is not finished;
   - `before` and `after`: references to files or frame sheets of the
     same frames, so a reader can compare without opening the tool.
   - Alternatives rejected: for each shot with work, the route chosen
     with its fact, two routes not taken each with a checkable fact
     and whether it was tried, and what would reopen it (see
     [alternatives rejected](../library/m9/alternatives-rejected.md));
     "Not applicable:" where the client's file forces one route.
4. Count the shots by outcome: done, held, changed, declined. Done
   when the counts add up to the shots listed.
5. Name each paid task with its generation-plan asset id and its
   estimate; sum them; the sum is within the plan's estimate.
6. List the labels and records: generated or altered content that the
   platform or the law asks to be labelled (compliance pack); which
   source assets carried Content Credentials and what is known of each
   output (a bench re-render carries none that is confirmed; write
   "Not known:" and who will find out); a note of what was placed or
   removed in the provenance record where the tool keeps it (the C2PA
   specification has "placed" and "removed" as named actions [S16]).
7. Open items: every held shot, with owner and due date.
8. Hand off: to the Film Editor with the changed files named by shot
   and frame range; copy to the Creative Director. Each file has the
   rough cut clip's size, frame rate, frame count and in and out
   points to the frame, a stated colour space and range, and a form
   that loses little (a lossless or high-quality intermediate, with
   alpha only where a layer is handed over). Done when the frame
   count of every file equals the cut's, checked, not assumed.
   [judgment]
9. Run the [pre-hand-off check](../checklists/pre-handoff.md).

## Choosing

- A full pass with all fields: every piece the production plan marks
  piece-needs-compositing, even one shot.
- A short pass: one shot block and the three lines of a declined
  request, when the work is a refusal (see [when not to
  composite](when-not-to-composite.md)).
- Near alternative: a note in the hand-off only; not for work that
  changes files, since the Film Editor needs the shot ids and frame
  ranges to place them.

## Decision points

- A held shot blocks the film: say so at the top of Open items and
  tell the Creative Director the same day.
- Two shots need different looks for the same product: the product's
  reference sheet from the brand decides; do not average.

## Quality gate

Each row has before, after, method and numbers; the counts add up;
nothing paid outside an asset; no claim that anything was looked at
when a tool only measured it;
say "checked by automated readers"; write
"not checked" for what cannot be seen or heard.

## Output

`composite-pass` (a document with no signer).

## Failure modes

- A pass that says "done" with no numbers.
- Before and after of different frames.
- A held item buried in a row and not in Open items.
- Files renamed so the Film Editor cannot place them.

## Effort

20 to 40 minutes for ten rows once the measures exist.
