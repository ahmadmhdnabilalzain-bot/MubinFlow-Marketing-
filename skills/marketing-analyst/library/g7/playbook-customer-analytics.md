# Playbook: customer segments and ranked lists

Trigger: the client wants to know who to target, win back or protect,
or asks for a churn or propensity list.

Inputs: order or booking history with customer key (24 months if
possible), channel and consent flags, the action available and its cost
per contact, the lawful basis noted by the client.

We send no campaign or bulk email and no WhatsApp marketing: the client
sends any contact itself; we deliver the list and read the result.

## Steps
1. Data check: duplicate customers
   ([Arabic name matching](arabic-name-matching.md)), test orders,
   refunds, currency; log counts.
2. Consent filter: include only customers whose consent covers the
   use ([consent and privacy](../../frameworks/consent-and-privacy.md));
   where the basis is not clear, leave those customers out.
3. RFM groups with sizes and revenue share
   ([segmentation](segmentation-rfm.md)).
4. Decide if a model is warranted: an action for the top decile, enough
   events ([propensity and churn](propensity-churn.md)).
5. Build on a time split; report AUC, top-decile lift, Brier and a
   calibration check.
6. Holdout: keep 10 percent of the target list uncontacted so the
   effect can be measured.
7. Hand over: segment profile, list with segment code only (no more
   personal fields than the action needs), contact plan.
8. Read after 4 weeks: lift against holdout, profit per contact.

## Quality gate
- Each segment has size, profile and one action.
- Time-ordered test; no feature from after the observation date.
- Calibration shown if probabilities are used.
- Holdout defined before sending.
- List holds the minimum personal data; file location and access noted.
- Rejected approach named (rule list or clusters, and why not).

## Failure modes
- Leakage makes a 0.95 AUC that fails in use.
- Everyone in "Champions" gets a discount.
- Model ranks sure buyers, wasting the offer.
- Duplicates split one customer into two segments.

Sources: [S6202], [S6214], [S6217].

## Holdout size and calibration, run and read 2026-12-14 [S14135]
- **Holdout size, run.** A 10 per cent holdout of a 20,000 list is 2,000
  people. To see a lift from a 2 per cent to a 3 per cent response at 80
  per cent power and 5 per cent two-sided error needs about 3,800 per
  group (normal approximation, same script style as the deep dive), so a
  2,000 holdout cannot show it; a 2 to 2.5 per cent lift needs about
  13,800 per group. So on a list this size the holdout reads direction
  only, or the list must be pooled across waves. State this before the
  send.
- **Calibration.** The scikit-learn guide calls a classifier well
  calibrated when its predicted probabilities match observed
  frequencies, draws reliability diagrams (calibration curves), and
  notes the Brier score and log loss judge calibration and
  discrimination together, so a lower Brier loss does not by itself
  show better calibration [S14135]. Plot the curve in deciles and report
  it beside AUC and top-decile lift.

## Decision rules
1. No send without a stated holdout size and what it can detect.
2. Time split, never a random split, for a model that will score future
   customers.
3. A score used as a probability (profit per contact) must be
   calibrated; one used only to rank need not be.
4. Consent filter before modelling; segment code only on the list.
5. Read after four weeks against the holdout in profit per contact, not
   response alone.
6. An action with a cost per contact above the expected profit of the
   top decile is not run.

## Traps
- A model that predicts last week's buyers.
- A holdout built from the least engaged customers.
- Using AUC alone to promise a response rate.
- A list with more personal fields than the action needs.
- Reading a lift on a 2,000 holdout as proof.

## Choosing
- RFM groups: fit any client with order history and no data science
  support; a propensity model fits a client with 24 months and an action
  for the top decile ([propensity and churn](propensity-churn.md)).
- Holdout test: fits a list of several thousand; a pooled multi-wave
  read fits a small list.
- Calibrated probabilities: fit profit-per-contact decisions; a rank
  fits a fixed-size contact list.
Choose by list size, history and what the score will be used for.

Sources: [S14135].
