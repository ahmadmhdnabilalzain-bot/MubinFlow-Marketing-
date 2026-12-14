# Propensity, churn and uplift models

Use when a list must be ranked: who is likely to buy, renew or leave.
Retention measures are in
[cohort, LTV and funnel](../../frameworks/cohort-ltv-funnel.md).

Decision rule: build a model only if an action exists for the top of the
list and the lift in the top decile beats rules such as "no order in 90
days"; judge it on a later period, not on the data it learned from.

## Method
- Define the label first: churn = no order in the next N days for a
  customer active now, with N set to the usual purchase gap (about 1.5
  to 2 times the median gap). Write the observation date and the
  outcome window.
- Features from before the observation date only: recency, frequency,
  value, tenure, category, channel, discount use, support contacts. Any
  feature from after it is leakage.
- Model: regularised logistic regression first, gradient-boosted trees
  second [S6214]. Keep the simpler one unless the held-out gain is
  clear.
- Split by time (train on earlier months, test on the latest), never at
  random across the same customer.
- Judge: AUC for ranking, lift and capture in the top decile for action,
  Brier score and a calibration curve for the probabilities
  [S6214]. Recalibrate (sigmoid for small samples, isotonic for large)
  when predicted risks are used as numbers.
- For repeat-purchase timing without a label, the BG/NBD model gives the
  expected purchases and the probability a customer is still active
  [S6217]; it needs only recency, frequency and age.

## Uplift
- Propensity ranks who will buy anyway; uplift ranks who buys because of
  the offer. Needs a randomised holdout from the last campaign. Target
  "persuadables", skip "sure things" and "do not disturb" groups.
- Trap: sending a discount to those who would have bought anyway.

## Traps
- Leakage; time-blind splits; a base rate of 2 percent with accuracy
  quoted (always predicting "no" is 98 percent accurate); acting on
  probabilities without calibration; personal data in model files
  ([consent](../../frameworks/consent-and-privacy.md)).

## Choosing
- Rule list (recency over 90 days): fits small lists and quick action.
- Logistic regression: fits explainable lists and 2,000 or more cases
  with 200 or more events.
- Boosted trees: fits large, rich data; needs monitoring.
- BG/NBD: fits non-contractual repeat buying, small feature sets.
- Uplift model: fits when a holdout exists and the offer costs money.

## Own run on 2026-12-13
scikit-learn 1.10, 5,000 invented customers, churn rate 15.1 percent:
logistic regression on a time-ordered 30 percent test, AUC 0.806, Brier
0.109, top decile captured 32.8 percent of churners (lift 3.28).
Invented data; no client lists.

Sources: [S6214], [S6217].
