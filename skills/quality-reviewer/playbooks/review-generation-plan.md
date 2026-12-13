# Playbook: review a generation plan before money is spent

## Trigger
A `generation-plan` is sent for review. The creative director signs
it after you; the host allows no paid request for an asset until it
is signed.

## Inputs
`generation-plan` (the maker is the generation specialist),
`production-plan` (signed), `creative-brief`, the reference sheet,
the money reserved for the piece, and the routing data the plan's
`why` cites.

## Steps
1. **Read the plan against the production plan.** Every shot or
   picture of the production plan has an asset; every asset names the
   shot it serves in `purpose`. Done when no shot lacks an asset and no
   asset lacks a shot. A shot with no asset is a gap to return.
2. **Check the structure rules.** A `film-from-still` names its still
   in `after`; no asset asks a model for words on screen; each asset has
   `attempts` of 1 or 2; the `total` equals the sum of estimates and is
   within the money reserved. Then work out the worst case: each
   estimate times its `attempts`, summed. Write both sums. The host
   stops a piece at twice its estimate (media-generation
   `attempt-budget.md`); if the reserve cannot meet the worst case,
   the plan says which assets are single-attempt or what is dropped.
   Done when each rule is `pass` or `fail` with the asset id.
3. **Judge each `accept` list** ([rows](../frameworks/accept-rows.md)):
   at least three rows, each checkable, and the set covers brief fit,
   subject truth, the named faults, cultural fit, no words and use.
   Done when every asset's rows are `checkable` or returned.
4. **Read `risks` and fall-backs.** Each asset the maker called risky
   has a fall-back that needs no new money, or a step already in the
   plan (media-generation `fallbacks.md`). Done when every risky asset
   has one, or the plan says why none exists.
5. **Check the route's reason.** `model` and `why` cite a source and a
   date; where the plan departs from the routing data's first choice it
   says why. Done when no `why` is bare.
6. **Check what the reviewer can and cannot see.** For each row, the
   input exists in the host (frames, measures, viewer question or an
   automated reader). A row no automated check can answer is listed
   once so the hold is planned, not discovered. Done when each row has an input.
7. **Check the hard shots.** Count assets with a fault of the families
   hands, fine text, fast action, crowds, long speech to camera
   ([faults](../frameworks/fault-catalogue.md)). More than a third of
   the assets in the hard families, with no fall-back, is a plan that
   will miss the nine-in-ten rule [judgment]: return it.
8. **Set the plan's expected share.** Write the first-attempt target
   (0.9 for a plan; 0.8 to 0.9 in bulk) and which assets you think
   carry the risk. Done when the review states it.
9. **Write the verdict**: `pass`, `return` (fix list) or `stop` (a
   decision the plan cannot make: money, consent, the route). Use the
   [plan review template](../templates/review-generation-plan.md).

## Money
Show the ceiling, the expected spend at the first-attempt share and
the near-worst spend, never the ceiling alone
([expected spend](../frameworks/expected-spend.md)). Give every plan
a nine-in-ten budget line beside the expected cost, and send a gap
to the rule's line to the costing analyst by role. Before sending,
run the hand-in checklist at the end of that file.

## Decision points
- Return, not pass, when any asset has fewer than three checkable
  rows, a `film-from-still` without its `after`, or a total over the
  reserve.
- Stop when an asset needs a real person's likeness and no consent is
  on file, or a claim has no claims-log row. Law and consent go to the
  creative director for [compliance](../../compliance/SKILL.md).
- Pass with notes only for items that cannot cost money or the bar.

## Quality gate
Run the [plan checklist](../checklists/plan-review.md); no item blank.

## Output
A plan review in the template; one fix list with the asset id on every
line. Re-review after a return looks at the changed rows only and says
so.

## Failure modes
- Passing a plan whose rows you could not check yourself.
- Rewriting the plan's prompts (that is mending, and the plan is not
  yours).
- Returning for taste ("I would use another model") with no fault the
  rows or the record support.

## Effort
A plan of ten assets: about 20 minutes of reading and one pass.
