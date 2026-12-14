# Evidence and sampling

Read for numbers: how many to check, how to read a share, how to
compare two reviewers. Thresholds marked [judgment] are starting
points; change them with the evidence of your client's record.

## Check every attempt; sample the rest

- Every attempt of a hero asset (the picture or shot that carries the
  product moment, the first two seconds or the end) is reviewed whole.
- In bulk (many like assets: a set of twelve post pictures, forty
  catalogue shots) review every asset against the critical list, and
  every row for a sample ([bulk](../playbooks/sample-in-bulk.md)).
- Sequential sampling suits a run: one item at a time, with the next
  count set by what has been found so far [S6]. It stops early on a
  clean run and widens on a fault.

## Reading a share from a small count

A share of 9 in 10 is not 0.9 with certainty. Use the Wilson interval
for a proportion [S7]: with 9 of 10 first-attempt accepts the 95 per
cent interval is about 0.60 to 0.98; with 18 of 20 it is about 0.70
to 0.97; with 36 of 40, about 0.77 to 0.96. So the rule used here:

- Plan target 0.9; bulk target 0.8 to 0.9 (the owner's rule).
- **Act** when the interval's upper end is below the target: 6 of 10
  (up to 0.83), 15 of 20 (up to 0.89), 30 of 40 (up to 0.86) all
  fall below 0.9 and call for action.
- **Watch** when the target sits inside the interval: 8 of 10
  (0.49 to 0.94), 24 of 30 (0.63 to 0.91).
- Do not report a share from fewer than 5 assets as a rate; report
  the count.

Wilson interval: with x accepted of n and z 1.96, centre
(p + z squared over 2n) over (1 + z squared over n), half-width
z times the root of (p(1-p)/n + z squared over 4n squared) over
(1 + z squared over n); p is x over n [S7].

## Agreement between reviewers

Raw agreement overstates: two reviewers who accept nine in ten agree
by chance most of the time. Use Cohen's kappa on a sample of at least
20 units reviewed twice [S8]: below 0.6 is not acceptable for a gate
[judgment; the source warns that the usual bands are generous]. If
kappa is low, the rows are vague or the tiers are drifting; fix rows
first.

Working: observed agreement po is the share of units on which both
agree. Each reviewer's accept rate is a and b; chance agreement pe is
a times b plus (1 minus a) times (1 minus b). Kappa is (po minus pe)
over (1 minus pe) [S8]. Example: of 20 units, 14 both accept, 2 both
refuse, 3 you accept and they refuse, 1 the reverse. po 0.80; a 0.85,
b 0.75; pe 0.675; kappa 0.385, below 0.6. The four disagreements are
where to look: take each against the critical list.

Kappa falls when nearly everything is accepted, because chance
agreement is then high, even if the two agree on most units. Where
the share is above 0.9, draw the sample to hold at least 8 refused or
doubtful units and read the 2 by 2 counts beside kappa [judgment].
A cell with fewer than 5 units is a prompt to look at the units, not
a result.

## Sampling a film's frames

A film is sampled at its first frame, each cut, the product moment,
and the last frame at least; for 15 to 30 seconds that is 8 to 14
frames [judgment]. A viewer sampling at one frame a second skips what
lasts less than a second [S11]: look at the frames around each cut
and each jump in the difference scores.

## What a number is for

The share steers the plan; the interval stops a false alarm; kappa
checks the reviewer. No number is a reason to accept a critical
fault.

## Worked mini-example

A client's fortnight: 12 pictures, 7 accepted first time. Share 0.58;
interval about 0.32 to 0.81: upper end under 0.9, so act. Tally the
refusals by code: 4 of 5 are `TEXT-DRAWN`. The cause is in the plan's
request wording, not in the pictures: send one note to the generation
specialist, not five refusals' worth of re-tries.

## Checked 2026-12-14

Every interval above was recomputed with the stated formula (z 1.96):
9 of 10, 0.60 to 0.98; 18 of 20, 0.70 to 0.97; 36 of 40, 0.77 to
0.96; 6 of 10 up to 0.83; 15 of 20 up to 0.89; 30 of 40 up to 0.86;
8 of 10, 0.49 to 0.94; 24 of 30, 0.63 to 0.90 (the earlier text said
0.91, a rounding slip, now fixed). The kappa example gives 0.385.
These are run results, not a source claim; the formulas are in S7 and
S8.

## Choosing

- Share from under 5 assets: report the count; no interval.
- Share from 5 to 30 assets: the Wilson interval; why: it behaves at
  small counts and near 0 or 1, where the plain normal interval does
  not.
- Two reviewers, accept rate above 0.9: kappa falls for chance
  reasons; draw a sample with at least 8 refused or doubtful units
  and read the 2 by 2 counts beside it.
- Kappa under 0.6 on a gate: fix the rows first, then the tiers; not
  the reviewers.
- Film frames: first, each cut, product moment, last; at one frame a
  second a sub-second fault is skipped, so look around each jump.

## Traps

- Acting on a share when the target sits inside the interval.
- Treating the interval as a promise about the next batch.
- Calling a cell of 3 units a result.
