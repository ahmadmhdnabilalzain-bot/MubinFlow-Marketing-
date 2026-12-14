# Multiple comparisons and peeking

Use when a test reports many metrics, segments or variants, when a
dashboard is scanned for "what moved", or when someone checks a test
daily. Test set-up is in
[experiment analysis](../../playbooks/experiment-analysis.md).

Decision rule: name one primary metric before launch; treat every other
cut as exploratory, correct the family with Benjamini-Hochberg, and
confirm any survivor with a rerun before it becomes a claim.

## Why it bites
- At the 5 percent level, 20 independent cuts give about a 64 percent
  chance (1 - 0.95^20) of at least one false "win". Segment slicing and
  daily looks are the same trap in two shapes.
- Peeking: stopping at the first significant look inflates false
  positives well beyond 5 percent; fix the sample in advance or use a
  sequential or Bayesian method [S6209].

## Methods
- Bonferroni: p x m (number of tests). Strong control, low power.
  Starting point when m is 5 or fewer and a false claim is costly.
- Holm: step-down Bonferroni, never worse than Bonferroni; use it
  instead of plain Bonferroni [S6200].
- Benjamini-Hochberg (BH): controls the false discovery rate, the share
  of claimed wins that are false. Sort p ascending; adjusted p_k is the
  smallest of p_j x m / j for j at or above k [S6200], [S6220].
  Starting point for exploratory segment scans, q = 0.05 or 0.10. Valid
  for independent or positively dependent tests; use Benjamini-Yekutieli
  for arbitrary dependence [S6200].
- Depart: a single pre-registered primary metric needs no correction;
  guardrail metrics (revenue, refunds) are checked for harm, not wins.

## Traps
- Correcting after seeing which cuts look good: the family is every cut
  you looked at, including the ones you did not report.
- Counting only the metrics shown on the slide.
- Treating "not significant" after correction as "no effect"; it is
  "not shown", often a power problem ([power by metric](power-by-metric.md)).

## Choosing
- No correction: one primary metric, fixed horizon.
- Holm: fits 3 to 10 confirmatory comparisons, such as three offers
  against control, where each claim ships money.
- BH: fits scans of 20 or more segments or keywords where some false
  leads are acceptable and each lead gets a rerun.
- Sequential or Bayesian looks: fits clients who will check daily.
  Does not fit: peeking with a fixed-sample p-value.

## Own run on 2026-12-13
statsmodels 0.15 on ten invented p-values (0.001 to 0.71): seven are
below 0.05 raw; Bonferroni keeps 1, Holm keeps 1, BH at q 0.05 keeps 3
(adjusted 0.010, 0.040, 0.040). Same result from
`scripts/stat-checks.mjs bh`. Bonferroni's adjusted second p was 0.08,
BH's 0.04: the price of strong control is lost leads.

Sources: [S6200], [S6209], [S6220], [S6223] (original BH paper, not read).
