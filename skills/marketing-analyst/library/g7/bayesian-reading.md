# Bayesian reading of tests and rates

Use when a client asks "what is the chance B beats A", when traffic is
too low for a fixed-sample test, or when a platform shows "probability
to be best". Frequentist power rules are in
[test statistics](../../../measurement/test-statistics.md).

Decision rule: report the probability that B beats A, the expected loss
if you ship wrong, and the interval of the lift; ship when expected loss
is below the cost threshold agreed before the test, not when one number
crosses 95 percent.

## Method
- Rule: conversion rates take a Beta prior; with a successes and b
  failures the posterior is Beta(prior + a, prior + b). Closed forms for
  A/B and counts exist [S6208].
- Starting point: a weak prior, Beta(1, 1), when there is no history; an
  informative prior from the last 12 months only when the page and
  audience are unchanged. State the prior in the report.
- Read three things: P(B > A); the credible interval of relative lift
  (the range holding 95 percent of the posterior); expected loss, the
  average rate given up if B is chosen and A was better.
- Decision loss: choose a stop rule in advance, such as "ship B when
  expected loss is under 0.05 percentage points", then check it at each
  planned look.

## Traps
- Peeking still hurts: stopping when "probability to be best" first hits
  95 percent inflates false wins; fix the horizon or a loss threshold
  first [S6209].
- Strong prior hides data: a prior worth 1,000 visits swamps a 200-visit
  test. Test the result with a flat prior; if the answer flips, say so.
- "95 percent probability" is not "95 percent confident it works in
  production"; novelty and seasonality still apply.
- Ranking many variants: the best-looking arm is biased upward; shrink
  with a shared prior or confirm with a rerun.

## Choosing
- Bayesian read: fits small or slow traffic, repeated looks, and clients
  who want a plain "chance" statement; does not fit regulated claims
  needing a fixed-sample p-value.
- Fixed-sample frequentist: fits one planned look and big traffic;
  does not fit "can we peek".
- Sequential frequentist: fits platforms that offer it and need a
  guaranteed false-positive rate.

## Own run on 2026-12-13
numpy Beta draws, 200,000: A 120 of 10,000, B 150 of 10,000, flat prior. P(B >
A) 0.966; mean relative lift 25.8 percent; 95 percent interval -1.6 to +58.7
percent. A one-sided p-value near 0.03 and a "96.6 percent chance" read the same
way: likely better, wide range, not proof.

Sources: [S6208], [S6209].
