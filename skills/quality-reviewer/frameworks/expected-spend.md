# Expected spend and the first-attempt share

Read when a plan is reviewed before money moves, and when a lead asks
"does it fit the budget". A plan's ceiling is not its expected cost;
the review shows both, and the room left. Verified: 2026-12-11.

## Three numbers

- **Ceiling**: assets x attempts allowed x cost of an attempt. The
  most the plan can spend if every asset uses every attempt. It is
  the money rule: no third attempt is ever paid
  ([severity](severity-and-the-budget.md)).
- **Expected spend**: assets x cost x (1 + redo share), where the redo
  share is 1 minus the first-attempt share, and no asset gets more
  than the attempts allowed.
- **Near-worst spend**: the expected redo count plus 1.645 standard
  deviations, priced. The 95th percentile of what a run of this
  size is likely to cost [judgment].

## Working

For n assets, attempt cost c, first-attempt share s, redo share
r = 1 - s, two attempts allowed:
- Expected attempts per asset 1 + r. Expected spend n x c x (1 + r).
- Redos follow a binomial: mean n x r, standard deviation the root of
  n x r x (1 - r). Near-worst redos = mean + 1.645 x deviation,
  rounded up.

Worked (Kharaz Dates, invented): 9 assets, AED 38 an attempt, s 0.62.
- Ceiling: 9 x 2 x 38 = AED 684. Room under AED 900: AED 216.
- Expected: 9 x 38 x 1.38 = AED 472 (about 12.4 attempts).
- Redos: mean 3.42, deviation 1.46, near-worst 5.8, so 6 redos: 15
  attempts, AED 570.
- Room: AED 900 - 472 = AED 428 expected; AED 900 - 570 = AED 330 at
  the near-worst; AED 216 at the ceiling.
The plan fits the money. Fitting the money is not a pass.

## The share is not one number

An average share hides the hard assets. Hands holding a labelled box,
fine drawn words, Arabic on a pack and crowds fall well under the
plan's average; plain product on a plain ground sits above it
[judgment]. Price the hard asset on its own share:
- 8 ordinary assets at s 0.62: 8 x 38 x 1.38 = AED 419.5.
- 1 hard asset (hands, label and Arabic) at s 0.30: 38 x 1.70 =
  AED 64.6.
- Total AED 484. Almost every redo is bought by the one asset.
The cure is in the plan: replace the asset with a route the model can
make (a composite of a clean hand and a separate label), or keep it
and write that the first attempt may be the last, so the attempt that
fails is the only one paid for and the fall-back costs nothing.

## What the review states
1. Ceiling, expected and near-worst spend, each with its sum.
2. The share used and where it came from (the host's record, the
   interval; under 5 assets, counts only, not a rate).
3. The asset that carries most of the expected redo, and the change
   that would lower it.
4. The room left, and the fact that room is never a reason to allow a
   third attempt or to skip a stop.
5. Money is never asked for. If the ceiling is over the plan's own
   total, the plan is returned for the owner of the plan to cut.

## Failure modes
- Passing because the ceiling fits.
- Quoting the average share for a plan whose risk sits in one asset.
- Pricing the claim, the licence or a fee the plan does not state:
  write `not priced: <input>` and name who has it.
- Counting a `failed` or `nsfw` request as spent; it is not charged
  by the host, so it is counted as "no result" and reported
  ([share](../playbooks/first-attempt-share.md)).
