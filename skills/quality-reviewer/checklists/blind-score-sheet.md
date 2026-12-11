# Blind score sheet: one per piece, one per judge

Use inside a [blind comparison](../frameworks/blind-comparison.md).
It carries the kind's own sheet ([logo](logo-sheet.md),
[social post](social-post-sheet.md), [website](website-sheet.md)); it
adds the rank and the guess.

Verified: 2026-12-11

## Header

- Lineup id, judge id, judge kind (model), model id of the
  judge, sheet version, seed, date.
- Code of this piece (for example `K7`), never its owner.
- Calibration state of the judge: passed on ___, next due ___.
- The judge made none of the pieces: yes / no.

## Part 1: the piece alone (fresh call, none of the others in view)

| Item | Entry |
|---|---|
| Kind's sheet total and floors | |
| Every 0 and every top score, with one line of evidence | |
| Stops hit | |
| Would a leader of this field put it on its page | yes / no / unsure |
| One line why | |

## Part 2: the lineup (order one, then order two)

| Code | Rank in order one | Rank in order two | One line |
|---|---|---|---|
| | | | |

- Ranks 1 to 5, ties shown as the shared average.
- Ranks differ by 2 or more places for any piece: mark `unstable`.

## Part 3: after everything

- Which piece was commissioned, and why: ___
- Anything in a piece that gave away its maker: ___

## Verdict for this judge

- `level`: the sheet passes with no floor broken AND rank 3 or better
  in both orders.
- `below`: any other case with both ranks stable.
- `no result`: `unstable`, a missing line or a skipped part.

## Panel line (opened by a script, not a judge)

- Judges: ___ agree: ___ Family count: ___ Kappa: ___
- Result: `level` / `below` / `no result`. Strength: `provisional`
  (calibrated on seeded faults only) or `calibrated` (answers agreed
  by two judge families).
- Guess rate: ___ of ___ named ours. Over 40 per cent: `unblinded`.

## Failure modes

- Score copied from the last lineup: each is a fresh call.
- A line with no evidence: the score is void.
- Ranking before scoring: scores first, so the rank cannot lead them.
