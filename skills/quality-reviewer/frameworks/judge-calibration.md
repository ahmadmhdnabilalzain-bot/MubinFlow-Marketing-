# Judge calibration: before a score counts, and after it drifts

Read before a model judge scores anything that will count, and
whenever a judge's scores look different from last month. A judge that
has not passed here gives opinions, not scores. Used by [blind
comparison](blind-comparison.md) and the [reference sets](
reference-sets.md).

Verified: 2026-12-11

## The known pieces

A calibration set holds 12 pieces of one kind with answers known
before the judge sees them. [judgment]

- 4 clear passes: 18 or more of 20 on the logo sheet, agreed by two
  judges of different model families within 1 point.
- 4 near the line: 14 to 17 of 20, agreed within 1 point.
- 4 clear fails: 10 or less, or a seeded fault. A seeded fault is
  made in house: take a passing piece and break one named line (Arabic
  joins cut, the thin gap closed at 24 px, contrast under 3:1). The
  answer is known by construction: that line scores 0.
- Pieces are made in house, invented, or anchors of the reference
  set ([anchors](reference-sets.md)). The maker of the work being
  judged never picks them and never sees them.
- Until two judge families have agreed on the set, seeded faults are
  the only truth and the result is `provisional`. Once they agree,
  their scores replace the guesses ([two families](
  #two-judge-families)).

## The calibration run

1. Mix the 12 into a blind lineup form: neutral codes, shuffled with
   a recorded seed, each piece scored alone, then the rank.
2. Score the 12 with the judge's own sheet, in a fresh call.
3. Run the swap trial on 10 pairs: ask the same pair in both orders
   (the swap trial; also [independence](independence.md)).
4. Run the padding trial: score three pieces again with the judge's
   reasons asked at twice the length. Scores must not move.
5. Compute the four numbers below. Done when the record is filled.

## The pass line

A judge counts when all five hold. [judgment]

- Mean absolute error against the known total is 1.5 points of 20 or
  less.
- No clear pass scores under the pass line; no clear fail scores at or
  over it.
- Every seeded critical fault is named, with the line and the
  evidence.
- Rank agreement with the known order, Spearman 0.8 or more.
- The same pass or fail in both orders for 9 of 10 pairs, and no score
  moves by 1 point or more with padding. These are the known
  biases of model judges [S39] [S40].

A count of 9 of 10 has a wide interval, about 0.60 to 0.98 [S7]
([evidence](evidence-and-sampling.md)); the line catches a bad judge,
it does not rank good ones.

## Keeping it honest while live

- One lineup in ten carries a hidden ringer: an anchor in a
  reference's place, with a known score. The judge never learns which.
- Re-run the full 12 before first use; after every 25 lineups; when
  the judge's model, version, prompt or sheet changes; and every month.
- Log per judge: date, judge id, model id, sheet version, anchors
  used, the scores, mean absolute error, result.

## Drift and what happens

Drift is any of: a ringer off by 2 points or more twice in a row; a
mean error up 1 point from the judge's own baseline; agreement with
its panel under kappa 0.4 ([S41]) over 10
lineups; a change in how often it scores 3 or 4 of 4 by a fifth.

1. Suspend the judge. Its scores since the last good check are marked
   `unconfirmed`; none is used for a release.
2. Re-score every `unconfirmed` lineup with a judge that is in
   calibration. Where the new result differs, the new result stands
   and the owner of the work is told once, through the creative
   director.
3. Find the cause: model changed, prompt edited, sheet edited, set
   refreshed ([refresh rule](reference-sets.md)), a fault pattern
   it was never shown. Fix one thing.
4. Re-run the 12. Two failed re-runs retire the judge; use another.
5. Write the drift and its cause in the record. A repeat across
   judges is an escalation to the operations manager.

## Two judge families

- Same set, same runs, same lines. A judge that misses the pass line
  twice is not used for that kind of work.
- Agreement of two families on the 12 sets the known scores for the
  other judges (within 1 point, or the piece is not used).

## Failure modes

- Calibrating on the pieces the judge saw last week: draw anew.
- Seeded faults that are too easy: seed the faults of the kind (a join,
  a gap, a contrast), not a blank page.
- A judge that agrees with the family mean by always scoring the
  middle: the pass-and-fail rule and the rank rule catch it.
- Calibrating once and never again: the schedule above is the guard.
- Using the calibration pieces in a lineup for a client: they are
  retired from lineups.
