# Playbook: customer segments and ranked lists

Trigger: the client wants to know who to target, win back or protect,
or asks for a churn or propensity list.

Inputs: order or booking history with customer key (24 months if
possible), channel and consent flags, the action available and its cost
per contact, the lawful basis noted by the client.

## Steps
1. Data check: duplicate customers
   ([Arabic name matching](arabic-name-matching.md)), test orders,
   refunds, currency; log counts.
2. Consent filter: include only customers whose consent covers the
   use ([consent and privacy](../../frameworks/consent-and-privacy.md));
   the client's adviser confirms the lawful basis.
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
