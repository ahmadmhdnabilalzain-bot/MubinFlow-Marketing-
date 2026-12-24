# Playbook: retention and loyalty mechanics

**Advice only: not a service we sell.**

Verified: 2026-12-06

Trigger: repeat purchase is the growth lever (coffee, clinic programmes,
home-care contracts) or churn is rising.

## Steps

1. Measure repeat first: share of customers buying a second time within
   12 months, median gap, value by cohort. Daleel: 31 per cent of
   first-time customers rebook within a year. Done when you can state
   the repeat rate and its cohort.
2. Do not lean on "5 per cent retention lifts profit 25 to 95 per
   cent": the figure traces to one consultancy claim and is disputed;
   see how HBR recounts it [S55]. Build the client's case from its own
   contribution and repeat data.
3. Pick mechanics by business type:
   - Replenishment (coffee): subscription with skip and pause; reminder
     at day 20 to 25.
   - Programmes (clinic): a course tracker and next-visit reminder by
     WhatsApp, with the clinic's own approval of content.
   - Contracts (home care): annual plan with a price lock and a service
     reminder before the hot season.
   - B2B services: annual review meeting and a compliance calendar.
4. Add points or tiers only where contribution allows. Derive the cost: reward
   cost = value promised x redemption rate (1 minus breakage) x cost
   ratio of the reward. Done when the cost per AED 100 of spend is
   modelled and below the contribution you can spare.
   Rimal example (goods are 42 per cent of an order, AED 57.96 of AED
   138; contribution before advertising is 38.8 per cent, AED 53.59):
   promise AED 10 of coffee per AED 200 spent (5 per cent of spend); if
   60 per cent of points are redeemed, the value given is AED 6, and at
   42 per cent goods cost the cash cost is about AED 2.50. Against the
   AED 77.60 of contribution on AED 200 of spend that is 3.2 per cent of
   contribution, to be repaid by a repeat-order gain the holdout must
   prove. [judgment: redemption rate comes from the client's own data;
   contribution method in the measurement pack, unit economics file]
5. Referral: give both sides a benefit, cap abuse, track by code in the
   CRM. Done when a test referral flows through to a source value.
6. Pre-churn signals: lapsed gap above 1.5 times median, skipped
   subscription twice, support complaint, falling engagement. Route to
   a human for high value.
7. Cancellation flow: ask why with a picklist, offer pause or swap
   before cancel; keep a one-click cancel.

## Break-even when the credit scales with spend

The credit is paid on the extra spend too, so costing it on baseline
spend only understates the growth needed. Use this form.

- Credit cost as a share of member spend: c = promised share x
  (1 - breakage) x cost ratio of the reward.
- Contribution rate before the credit: k (contribution divided by
  spend).
- A member who grows spend by g keeps (k - c) of each AED spent, so
  break-even is (k - c) x (1 + g) = k, which gives g = c / (k - c).
- The baseline-only form charges the credit once on old spend:
  k x (1 + g) - c = k, so g = c / k. Since k - c is smaller than k,
  c / (k - c) is always larger: the baseline form understates it.

Worked case, a salon visit card (not the coffee case): credit of 4
per cent of spend, redeemed on later visits, treated as cash off
(cost ratio 1); breakage 30 per cent; k = 40 per cent before the
credit. c = 0.04 x 0.7 = 0.028. g = 0.028 / (0.40 - 0.028) = 7.5 per
cent; the baseline-only form gives 7.0 per cent. A member spending
AED 2,400 a year must reach about AED 2,581 for the card to pay.
Range over breakage (k = 40 per cent): 10 per cent gives c 0.036 and
g 9.9 per cent; 30 per cent gives 7.5; 50 per cent gives c 0.020 and
g 5.3 per cent [judgment]. Stress case for finance: no breakage and
k 35 per cent gives c 0.04 and g 12.9 per cent; if that is out of
reach for the client's members, cut the credit or add a spend floor.
The 12-month holdout stays the proof that g was reached [judgment].

Step 4 uses this form for any credit that scales with spend.

## Decision points

- Discounts versus service: give service perks (priority booking) when
  contribution is thin.
- Loyalty needs the CRM to know purchases: fix data first.

## Quality gate

Repeat rate baseline, a cost model, a holdout to prove the lift.

## Output

Flows in the `lifecycle-map`; a retention note.

## Failure modes

- Points liability grows unnoticed: report outstanding points monthly.
- Referral fraud with fake accounts.

## Effort

One week for design; ongoing review.

## Choosing

- Repeat rate under 20 per cent [judgment] and no programme: fix post-purchase
  and replenishment before points.
- Points with an AED credit: run the break-even; do not launch a credit
  that scales above margin.
- Annual-contract business: renewal care, not points.
- Tiny list: a hand-written thank-you and a referral link; not a
  programme.
