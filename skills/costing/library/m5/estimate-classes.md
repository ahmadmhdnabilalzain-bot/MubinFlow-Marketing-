# Estimate classes and accuracy ranges

Verified: 2026-12-14

Every number the agent hands over carries a class: how finished the
scope was when the number was made, and so how far it can be wrong.
Without a class, a quick answer to "roughly what would 20 posts a
month cost?" is read as a quote.

## The classes

AACE International sorts estimates into five classes by how much of
the project is defined; the expected range is the low and high at an
80% interval around the estimate [S10400]:

| Class | Name | Defined | Low | High |
| --- | --- | --- | --- | --- |
| 5 | Order of magnitude | 0-2% | -20% to -50% | +30% to +100% |
| 4 | Intermediate | 1-15% | -15% to -30% | +20% to +50% |
| 3 | Preliminary | 10-40% | -10% to -20% | +10% to +30% |
| 2 | Substantive | 30-75% | -5% to -15% | +5% to +20% |
| 1 | Definitive | 50-100% | -3% to -10% | +3% to +15% |

The practice was written for process-industry projects. Applying it
to a social package or a short film is an analogy: keep the shape
(the range narrows as scope is fixed, and the high side is wider
than the low) and treat the figures as a starting point
[judgment]. The standard itself says the ranges overlap: a Class 5
for a repeat job with good cost history can beat a Class 3 for a
new kind of job [S10400].

## Mapping the agency's work

| What the agent knows | Class | Say |
| --- | --- | --- |
| A one-line ask, no brief | 5 | "Order of magnitude only" |
| Brief, no run counts | 4 | "Range, before run counts" |
| Run counts, rate card dated, no quotes | 3 | "Budget estimate" |
| Run counts, supplier quotes held | 2 | "Cost sheet" |
| A signed cost model, a month actually run | 1 | "Check against actuals" |

The pack's cost sheet ([method](../../frameworks/method-and-formula.md))
is Class 3 when it counts runs from the plan, Class 2 when third-
party lines are quoted. Never print Class 5 or 4 as the single
figure of a proposal.

## Rule, start, depart, trap

- Rule: state the class and the range with every figure; the high
  side is wider than the low.
- Start: the table above; for the first estimate of a service the
  agent has not costed, use Class 4 and the top of the band.
- Depart: when the pack holds actuals for the same service
  ([calibration](estimate-calibration.md)), replace the textbook band
  with the measured one.
- Trap: quoting the low end to win a client; a range is never
  trimmed to the figure the client hopes for.

## Choosing

- A first figure for an inquiry: Class 5 or 4, written to the
  Managing Director as a cost range; the client sees no cost.
  Does not fit: a signed price.
- A package with run counts and quotes: Class 2 and the
  [simulation](cost-simulation.md) for the P80 cost.
- Nearest alternative: a single-point sheet with a flat 10% added.
  Not chosen: it hides which line is uncertain.
