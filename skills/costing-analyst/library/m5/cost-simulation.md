# Ranges and Monte Carlo for cost

Verified: 2026-12-14

Use when a sheet has lines whose size is uncertain: film seconds
that depend on takes, voice runs that depend on edits, a stills set
that depends on rejects. A single total hides the spread; a range
shows what to hold back.

## Three-point per line

Give each uncertain line three figures: low (a); likely (m); high
(b). The weighted mean and spread are E = (a + 4m + b) / 6 and
SD = (b - a) / 6 [S10406]. The high figure is a real bad case
(for film seconds: every take needs the allowed retry), not a
guess at the worst imaginable.

Rule of thumb for the first pass [judgment]: set low at 80% of
likely for fixed-price lines, 70% for run-count lines, and the high
from the retry rule ([retries](../../frameworks/retries-and-rejects.md)).

## Simulate the total

Adding the three-point means gives the expected total but not the
chance of overrun. The script draws each line from a triangular
distribution many times and reads the total at a percentile
[S10406]:

    node scripts/cost-simulate.mjs sheet.json

`sheet.json` holds `runs`, `seed`, `p` (default 0.8) and `lines`
with `name`, `low`, `likely`, `high`. A fixed seed makes the run
repeatable; the unit test proves the P80 sits above the sum of
likely values and that a line with low above likely is refused.

## Worked (ran here, 2026-12-14)

Four lines in USD: film seconds 120 / 160 / 300; Claude text 14 /
18 / 30; voice 22 / 26 / 45; stills 30 / 40 / 90. Seed 42, 20,000
runs. Sum of likely values 244.00; median 293.34; P80 335.39. The
spread above the likely sum is USD 91.39, 37.5% of it. The median is above the
sum because every line has a longer tail upward than downward: the
likely figure is the most common outcome, not the middle.

## Which percentile

| Percentile | Meaning | Use |
| --- | --- | --- |
| P50 | even chance of overrun | internal target only |
| P80 | one chance in five of overrun | a shoot budget's contingency line |
| P90 | one in ten | the worst case shown to the owner |

The agency's own cost sheet carries no contingency line and the
price stays the owner's fixed price (owner, LEDGER 4ml). The range does other
work there: it shows the margin at risk (price less the P80 cost,
over price), tells which line to check first, and sets the retry
allowance per line. A shoot budget apart does carry a contingency
line ([budget structure](../g5/production-budget-structure.md));
the percentile sizes it ([contingency](contingency-sizing.md)).

## Traps

- Treating lines as independent when they share a cause: if one
  rejected film run triggers a stills redo, the real spread is wider
  than the simulation. Group the linked lines into one line.
- Ranges set after seeing the budget. Set them first, from the
  [analogy store](analogy-and-parametric.md).
- Reporting P80 to two decimals: round to the nearest USD 5.

## Choosing

- Fits: three or more uncertain lines, a firm price, a client who
  reads a range. Does not fit: one uncertain line (read the high
  case directly) or a fully quoted sheet.
- Near alternative: a flat percentage contingency
  ([contingency](contingency-sizing.md)). Cheaper; right when the
  agent has no ranges yet. Not chosen once ranges exist, because it
  ignores which line is uncertain.
- A paid risk package: needs the owner; the script does the job.
