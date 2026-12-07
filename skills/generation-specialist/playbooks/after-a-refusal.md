# Playbook: after a refused attempt

Verified: 2026-12-06

## Trigger

The `quality-reviewer` refuses an attempt against its `accept` rows, or a
request fails or is moderated. You hold, at most, one more attempt.

## Inputs

The refusal with its rows, the result and its analysis (frames, shot
boundaries, measured sound, transcript, the viewer's report), the asset
row, the [fault catalogue](../frameworks/fault-catalogue.md). The existing
rules for the second attempt:
[media-generation](../../media-generation/SKILL.md).

## Steps

1. Read the refusal row by row and name each fault in the catalogue's words.
   Done when each refused row has a fault name and a place (a frame, a time
   range, a region). If a row is unclear, ask the reviewer for the frame; do
   not guess.
2. Find the cause class: the prompt (an ambiguity, two arcs), the reference
   (poor, conflicting, unrolled), the settings (wrong ratio, audio on, too
   long), the shot (a risk point the design missed) or the model (it cannot
   do this). Done when one class is chosen with the evidence.
3. Decide, by the class:
   - Prompt, reference or settings: change exactly one thing and say why.
     The one change is the likeliest single cause; a prompt rewritten
     wholesale teaches nothing and the attempt is spent [S23].
   - Shot: change the shot (split it, hide the weak part, composite). This
     is the right move whenever the same fault would recur: hands, text,
     fast action, crowds, a long take, an exact count.
   - Model: change the model, not the wording; the second model is the
     fall-back already named in `risks`. A fall-back signed in `risks`
     with its own estimate may be used inside the asset's estimate; a
     model the signed plan does not name is a new plan version, signed
     first, because the host pays only for what a signed plan lists
     [judgment]. Write the fall-back's estimate into `risks` for that
     reason.
4. Say what you changed and why in the asset's note. Done when the reviewer
   can see the hypothesis: "the product slid because the camera moved
   and the product was not named as fixed; now: locked frame, product
   named as unchanged".
5. Check the budget: this is the last attempt of the asset (`attempts` 2).
   If it was already 1, the plan's version must change and be signed first.
   A third attempt is the operator's decision, never yours.
6. If the second attempt fails: do not retry. Change the shot, composite or
   hold the asset; tell the Creative Director in one message with the two
   results, the faults and your recommendation. The plan versions up.

## When to change the shot instead of trying again

- The same fault is in a catalogue entry marked "model limit".
- The first result failed the same row as the best draft did.
- The fix needs a word in the prompt about hands, text or numbers.
- Two attempts' worth of the cost would exceed a composite.
- The asset is a link in a chain (a still for a film): a weaker still costs
  the film; make a safer still.

## Decision points

- The first result is almost right and fails one row: a targeted edit
  (picture edit or Seedance video edit with the scope and the content to
  keep) may be cheaper than regenerating; it is an attempt and the plan must
  have it as one [S13][S7].
- The first result fails a row that was never in `accept` (the reviewer
  sees a new fault): fix and add the row to the next plan's template.
- A moderated request is not charged [S16]: it is not a creative verdict;
  see [queues, refusals and limits](queues-and-limits.md).

## Quality gate

Each refused row named; one change, or a changed shot or model; the budget
checked; the hypothesis written.

## Output

A revised `promptData` or shot, a note, and where needed a new plan
version.

## Failure modes

- Re-running the same prompt hoping for luck; the host counts it.
- Adding more words when the cause is the shot.
- Changing the model and the prompt together: nothing is learned.
- Arguing a taste with the reviewer instead of reading the row.

## Effort

Ten minutes to diagnose; the attempt itself.
