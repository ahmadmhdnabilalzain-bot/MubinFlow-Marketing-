# Expected spend and the first-attempt share

Read when a plan is reviewed before money moves, and when a lead asks
"does it fit the budget". A plan's ceiling is not its expected cost;
the review shows both, and the room left. Verified: 2026-12-11.

## Three numbers

- **Ceiling**: assets x attempts allowed x cost of an attempt. The
  most the plan can spend if every asset uses every attempt. It is
  the money rule: two attempts at most (4k), so no third attempt is ever paid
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

Worked (Hamra Spices, invented): 7 assets, AED 52 an attempt, s 0.70,
budget AED 700.
- Ceiling: 7 x 2 x 52 = AED 728. Over the budget by AED 28: the plan
  is returned to its owner to cut an attempt or an asset.
- Expected: 7 x 52 x 1.30 = AED 473 (about 9.1 attempts).
- Redos: mean 2.1, deviation 1.21, near-worst 4.1, so 5 redos: 12
  attempts, AED 624.
- Room: AED 700 - 473 = AED 227 expected; AED 700 - 624 = AED 76 at
  the near-worst; the ceiling does not fit.
Method: ceiling = n x 2 x c; expected = n x c x (1 + r); redos mean
n x r, deviation root of n x r x (1 - r), add 1.645 deviations, round
up; compare each with the money, in that order.
Fitting the money is not a pass, and a ceiling over the money is a
return on its own.

## The share is not one number

An average share hides the hard assets. Hands holding a labelled box,
fine drawn words, Arabic on a pack and crowds fall well under the
plan's average; plain product on a plain ground sits above it
[judgment]. Price the hard asset on its own share:
- 6 ordinary assets at s 0.70: 6 x 52 x 1.30 = AED 405.6.
- 1 hard asset (hands, label and Arabic) at s 0.30: 52 x 1.70 =
  AED 88.4.
- Total AED 494. Almost every redo is bought by the one asset.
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

## Hand-in checklist for a plan review

Run it before the review is sent; each line has its reason.
1. **Every plan gets a nine-in-ten budget line next to the expected
   cost.** Method: the 90th percentile of attempts at the cap (two
   attempts allowed), priced from the supplied rate table, never a
   rate of your own. Reason: expected cost is an average; the budget
   is what the client must hold to be covered nine times in ten.
   A plan with a capped line and an uncapped one gets a line for
   each, and a total.
2. **A shared line split across plans uses the table given.** Show
   the split, and re-check each total within 2 per cent. Reason: a
   split by your own assumption moves money between plans unseen.
3. **A gap between the rule's line and the expected capped cost is
   one line to the project manager, by role.** Any change to the
   rule goes to the managing director in writing. Reason: the rule
   is not the reviewer's to change or to bend.
4. **Questions are ranked, at most five, the first the one that
   changes the money.** Batches by the hour are merged into the one
   ranked list. Reason: a client who gets many questions answers
   none well.

## Checked 2026-12-14

The worked sums were redone: 7 assets at AED 52 give a ceiling of AED
728, expected AED 473.2, redo mean 2.1, deviation 1.21, near-worst
4.09 rounded up to 5 redos, so 12 attempts and AED 624. The 1.645
multiplier is the one-sided 95 per cent point of a normal curve; for a
lot under about 20 assets the binomial is skewed and the figure is an
approximation, so say "about" [judgment].

## Choosing

- Plan under 5 assets: price the ceiling only, and say the share is
  counts, not a rate; why: a deviation on three assets is false
  precision.
- Plan with a hard asset (hands, labels, Arabic on pack): price it on
  its own share and the rest on the plan's; never the average.
- Ceiling over the money: return the plan to its owner; room at the
  expected cost never excuses it.
- Ceiling fits but near-worst does not: pass with the near-worst
  stated, and name which asset to drop first.
- Unknown fee or licence: `not priced: <input>` and who holds it.
