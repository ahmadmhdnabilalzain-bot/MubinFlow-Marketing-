# Playbook: sample in bulk

## Trigger
Many like assets arrive together: a set of twelve post pictures,
forty catalogue shots, a month of calendar graphics. The owner's rule
for bulk: 10 to 20 per cent redone is accepted.

## Inputs
The signed `generation-plan` (or the batch's plan), every asset's
accept rows, the batch's money, and the reference sheet.

## Steps
1. **Split the batch by risk.** Hero assets (product moment, first
   frame, end) are reviewed whole, one by one. The rest are the lot.
   Done when each asset is hero or lot.
2. **Check the lot against the critical list, every item.** Drawn
   words, anatomy, product against reference, dress and setting.
   These are cheap to see and expensive to miss. Done when every
   asset has a critical-list answer.
3. **Draw the sample for the full rows.** At least 5 assets or a
   quarter of the lot, whichever is greater, chosen across the batch
   (first, last and spread), not the first few
   [judgment]. Review these row by row.
4. **Read the result sequentially**
   ([evidence](../frameworks/evidence-and-sampling.md)): a fault in the
   sample widens it by half again; two faults of one
   code in the sample mean every asset of that code type is checked
   [judgment; the sequential idea is NIST's, the steps are ours, S6].
   Done when the sample's last assets are clean or the lot is fully
   reviewed.
5. **Decide per asset**, not per batch: accept, refuse, hold. A batch
   is never accepted as one.
6. **Set the redo budget.** Count refusals; 10 to 20 per cent of the
   lot is inside the owner's rule and needs no escalation. Above 20
   per cent, stop reviewing and tell the generation specialist the
   cause by code ([share](first-attempt-share.md)).
7. **Write one review of the batch** with a line per asset and one
   fix list by code.
8. **Record the switch state per class** when the same maker delivers
   again: read the plan from the [tables](../frameworks/inspection-tables.md)
   by lot size, level and AQL; after a rejected lot apply the
   [switching rules](../frameworks/inspection-switching.md), for
   example two of five lots rejected moves that class to tightened
   (worked cases there). Done when the record says normal, tightened
   or reduced for each class.

## Detection power
What a sample of a given size can miss, and the sizes that see a
fault at a stated share, are in
[sampling power](../frameworks/sampling-power.md); for a big lot with
booked media use [review under a deadline](review-under-deadline.md).

## Decision points
- A critical fault found in one lot asset: check every asset made
  from the same reference and request wording; the cause is shared.
- A style drift across the batch (colour cast growing, a face
  changing): refuse the latest assets, and compare with the first.
- Time pressure: reduce the row sample, never the critical list.

## Quality gate
Every asset has a verdict; every accepted asset passed the critical
list; the sample size and draw are written down.

## Output
A batch review (the attempt template, one line per asset) and the
count: accepted at first attempt, refused, held.

## Failure modes
- Sampling the first five and accepting the rest.
- Accepting a batch because the sample was clean though the critical
  list was not run on all.
- Refusing at the rate of 40 per cent and spending the redo budget
  without telling anyone why.

## Effort
Forty assets: critical list 40 to 60 minutes, rows on a sample of ten
about 60 minutes.

## What a sample sees (computed 2026-12-14)

The chance a sample of n assets holds at least one fault, when a share
p of the lot has it, is 1 minus (1 minus p) to the power n. Computed
here for the sizes in step 3:

| fault share | n 5 | n 10 | n 20 | n 29 |
|---|---|---|---|---|
| 10 per cent | 41 | 65 | 88 | 95 |
| 20 per cent | 67 | 89 | 99 | 100 |
| 30 per cent | 83 | 97 | 100 | 100 |

(per cent chance of seeing the fault at least once). So a sample of
five misses a one-in-ten fault more than half the time; that is why
the critical list runs on every asset and the sample is only for the
full rows. The NIST handbook's sequential plan gives the widen-on-
fault idea [S6]; the sizes above are plain arithmetic.

## Traps

- Quoting "a quarter of the lot" for a lot of eight: two assets see a
  10 per cent fault 19 times in 100. Use the 5-asset floor.
- Drawing the sample by looking at thumbnails first: you pick the
  clean-looking ones. Draw by position or a seed.
- Counting refusals per batch rather than per code: the share hides
  one cause.
- Reading a clean sample as "the lot is below 10 per cent": it says
  only that a fault above about 30 per cent is unlikely at n 10.

## Choosing

- Lot of 12 or fewer: review every asset on the full rows; why: the
  sample would be most of it. A sample is for 20 or more.
- Lot of 20 to 60: critical list on all, full rows on 5 or a quarter,
  widen on any fault.
- Same reference and wording behind the lot: one fault is likely
  shared, so widen at once to the assets of that reference.
- Booked media waiting: [review under a deadline](
  review-under-deadline.md), never a shorter critical list.
