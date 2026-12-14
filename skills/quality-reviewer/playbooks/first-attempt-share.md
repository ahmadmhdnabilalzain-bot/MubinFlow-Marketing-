# Playbook: the share accepted at the first attempt

## Trigger
Every attempt reviewed; a report at the end of each piece; an action
when the share falls.

## What is counted
- **Denominator**: assets whose first attempt was reviewed in the
  period (a piece, a week, a client).
- **Numerator**: those accepted at attempt 1, with or without a note
  or a usable range.
- **Not counted**: assets whose first attempt was held and never
  decided (list them separately); a request that ended `failed` or
  `nsfw` (not charged [S15][S16]; count it as "no result" and report
  the number); attempts the host cancelled.
- The share is of the plan and the maker, not of you: an
  attempt accepted with a point for its owner counts as accepted.
- **Unplaced**: an asset accepted on its measured rows whose attempt
  number is blank. Never hold it for the blank
  ([hold](hold-or-release.md), "A field is missing"). Report the
  share twice, unplaced in and out, each with its interval, and send
  the blank field to the log owner by role.

Worked (fictional voice batch, 12 lines): the measured table passes
on all 12; the log has no attempt number on 3. Accept all 12; write
the finding. Out (the 3 left out): 7 of 9 at attempt 1, 0.78
(Wilson 0.45 to 0.94). In (the 3 counted as attempt 1): 10 of 12,
0.83 (0.55 to 0.95). Worst case (the 3 counted as later attempts):
7 of 12, 0.58 (0.32 to 0.81). The gap shows what the blanks could
move; none of the 12 was held.

## Steps
1. **Record every verdict** with the asset id, attempt number and
   fault code. Done when the host's record has all three.
2. **At the end of a piece**, compute the share and the Wilson
   interval ([evidence](../frameworks/evidence-and-sampling.md)); write
   both and the counts. With under 5 assets write the counts only.
3. **Tally refusals by code and by cause**: plan-side (the rows, the
   wording, the route), maker-side (the request as written), model
   (the family cannot be made), shot (the shot list asks too much),
   review-side (your rows or tiers).
4. **Compare with the target**: 0.9 for a plan; 0.8 to 0.9 in bulk.
   Act when the interval's upper end is under the target; watch when
   the target is inside the interval.
5. **Send the finding**, not the number alone: the cause that holds
   the most refusals, the assets it touched, and one change to the
   plan or the route.

## When the share falls: what to do first
Look in this order; stop at the first that explains it.
1. **One code dominates** (40 per cent of refusals or more
   [judgment]): the cause is in the plan's wording or the route for
   that family. Send one note to the generation specialist, with the
   assets and the viewer's answers.
2. **The shots are the hard families** (hands, fine text, fast
   action, crowds): change the shots in the production plan. Ask the
   film editor whether the cut needs them.
3. **A reference problem**: one reference is bad (low resolution, odd
   angle) and four assets inherit it. Replace the reference.
4. **The reviewer drifted**: two reviewers (or you, a week apart) on
   the same twenty units, kappa under 0.6 [S8]. Fix the rows, then
   the tiers; the cure is not leniency.
5. **A model change**: a provider's model was updated; compare the
   last good run. Tell the operations manager.
6. **Nothing explains it**: it is the client's category (reflective
   metal, steam, glass). Say so and propose a different route
   (composite or simulation).

## Decision points
- Never raise the share by accepting faults. The share is a signal; a
  falling share with the critical list intact is the system working.
- A share above 0.95 over 20 or more assets with no late faults found:
  check for a rubber stamp (kappa on a sample, late faults at the
  audit).
- Late faults found at the film audit that the attempt reviews
  passed: record them as review misses and add the row that would have
  caught them.

## Output
A share line in each piece's report: counts, share, interval, top
code, action. Escalate to the operations manager when the action
threshold is met two pieces in a row.

## Failure modes
- Counting an accepted-with-range shot as a refusal.
- Reporting a share from three assets as a rate.
- Blaming the model by habit.

## Effort
Five minutes a piece once the record is kept.

## Choosing

- Under 5 assets: report counts only; an interval on three assets is
  decoration.
- Interval's upper end under target: act and name the cause; target
  inside the interval: watch and report again next piece.
- One code over 40 per cent of refusals: fix the plan wording or
  route for that family before touching the maker.
- Share above 0.95 over 20 or more assets: audit for a rubber stamp
  (kappa on a sample, late faults at the film audit) before praising.
- Blank attempt numbers: report in and out, never hold for the blank.

## Traps

- Raising the share by loosening rows: the share is a signal, not a
  target to hit.
- Mixing pieces of different difficulty in one share.
