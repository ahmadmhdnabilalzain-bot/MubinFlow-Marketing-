# Sequential testing: stopping rules with tables

Verified: 2026-12-14. Read when a client wants to look daily and stop
early without breaking the error rate, or when a platform offers
"sequential" or "always valid" results. Fixed rules are in [test
statistics](../../frameworks/test-statistics.md).

Decision rule: pick one method before launch: fixed horizon, a sequential
method built into the tool, or Miller's rule below. Never switch method
after seeing data. A test with no written stopping rule is not read.

## The cost of looking (own run, 2026-12-14)

A/A tests (no true difference), 5% rate, 4,000 visitors an arm, a
two-sided 5% z test at each look, 4,000 trials, stop at the first
"significant" look:

| Equal looks | False winners |
|---|---|
| 1 | 5.6% (nominal 5%; run noise about 0.4) |
| 2 | 7.9% |
| 5 | 12.9% |
| 10 | 19.5% |
| 20 | 24.4% |

Optimizely reports that classical statistics with continuous looks and
many goals can raise the chance of a wrong winner by over 5 times, which
is why it built a sequential Stats Engine [S8405].

## Method A: Miller's counting rule [S8400]

One-sided, for low conversion rates. Fix N, the total successes you will
accept, before launch. Count treatment successes T and control successes
C as they arrive, with 50/50 assignment.

1. Stop and call the treatment a winner when T - C reaches 2 x sqrt(N).
2. Stop with no winner when T + C reaches N.
3. Ignore failures and visitors; only successes count.

Check with `scripts/check-experiment-stats.mjs miller T C N`. Example:
N = 400, boundary 40; at T 130 and C 80 the gap is 50, so stop.

Own run (baseline 5%, N = 400, 3,000 trials): no true effect, 3.7% false
winners; true +20% (5.0 to 6.0%), 51% found, 340 successes used on
average; true +50%, 98.5% found, 197 successes used. Reading: the rule
is cheap and safe, and it is one-sided: it finds gains, not harm. It
needs a large lift to stop early; for a +20% change choose a larger N.

## Method B: a platform's confidence sequence

GrowthBook's sequential option replaces the interval by a confidence
sequence with a tuning parameter N*; intervals are wider than fixed ones,
and you may look at any time [S8402]. Optimizely's Stats Engine states
valid results at any time [S8405]. Starting point: keep the default
tuning, set the minimum run to two weekly cycles, read at the planned end
unless a guardrail fires. Departure: set N* near the sample you expect to
reach, so the sequence is tightest where you will most likely stop.

Cost: wider intervals mean a given lift needs more traffic to show than a
fixed test. Gain: you may stop early on large effects or harm.

## Choosing

- Fixed horizon fits: a planned two to four week test with one read and
  a client who accepts waiting.
- Sequential (tool) fits: high-risk pages where harm must stop early;
  many parallel tests with a platform that supports it.
- Miller's rule fits: low rates (a few percent), a small team, no
  platform support, and effects of 30% or more.
- Not fits: sequential for tiny effects on low traffic (use the
  [low-traffic playbook](../../playbooks/low-traffic-pages.md)); Miller
  for two-sided questions or revenue per visitor.

## Trap

Calling a fixed-horizon test early because "it is sequential now".
Applying a sequential tool's results with a manual p-value read. Mixing
methods mid-test. Failure modes: stopping rule written after launch, N
changed during the run, guardrails ignored when stopping early.
