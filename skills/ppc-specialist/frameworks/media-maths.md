# Media maths card

Verified: 2026-12-10

Use to check any rate card, insertion order, invoice or delivery
report with arithmetic before trusting it. Every formula is one line;
each can be rearranged. Do the sum in AED, state whether VAT is in.
Break-even targets are in [break-even](break-even.md); KPI definitions
for reports are in the [measurement pack](../../measurement/SKILL.md).

## Formulas

- CPM = cost / impressions x 1,000.
- eCPM = total cost / impressions actually served x 1,000. Use it
  when the buy mixes rate types (flat fees, CPC, bonus units), so
  every line is on one comparable rate.
- CPC = cost / clicks. CTR % = clicks / impressions x 100.
- CPL = cost / leads. CPA = cost / actions (say which action).
- CPI = cost / installs (apps only).
- CPCV = cost / completed video views (video only). Say what counts
  as complete: a platform's own completion event, not a guess.
- vCPM = cost / viewable impressions x 1,000. It equals CPM divided
  by the viewable rate: AED 14 CPM at 56% viewable is AED 25 vCPM.
- Cost per thousand reached = cost / people reached x 1,000.
- Pacing % = share of contracted units delivered / share of flight
  elapsed x 100. 100 is on plan; see [pacing](delivery-pacing.md).
- Discrepancy % = (larger count - smaller count) / larger count x 100.
  Always name the denominator. See [discrepancies](discrepancies.md).

## Rearrangements

- Impressions = cost / CPM x 1,000.
- Cost = CPM x impressions / 1,000.
- Clicks = impressions x CTR. Leads = clicks x lead rate.
- Required impressions for a click goal = clicks / CTR.
- Required budget for a lead goal = leads x CPL.
- CPM implied by a CPC deal = CPC x CTR x 1,000. A AED 2 CPC at a
  0.4% CTR is AED 8 CPM; at 0.1% it is AED 2 CPM, and the publisher
  will not run it. Ask a publisher for a CPC rate only with a CTR
  they can hit.

## Worked examples

1. AED 14,000 over 5,000,000 impressions: 14,000 / 5,000,000 x 1,000
   = AED 2.80 CPM.
2. A sponsorship costs AED 60,000 for 1,500,000 impressions plus a
   bonus of 150,000. Rate on the contract: AED 40 CPM. Effective on
   all units served: 60,000 / 1,650,000 x 1,000 = AED 36.36 eCPM.
   The bonus is 10% of the contract (see [terms](insertion-order.md)).
3. 100,000 impressions, 26 clicks, no leads: CTR 0.026%. Doubling to
   200,000 gave 32 clicks. The creative or placement is the fault;
   buying more volume does not repair it. Change the creative first.
4. Viewable rate: 61% viewable of 2,000,000 served = 1,220,000
   viewable. At AED 18 CPM the cost is AED 36,000, so vCPM is AED
   29.51. Compare vCPM, not CPM, across publishers.
5. A Dubai event: AED 9,000, 300,000 impressions, 1,200 clicks.
   CPM AED 30; CPC AED 7.50; CTR 0.4%.

## Sense checks before any invoice is paid

1. Units x rate / 1,000 equals the line total (or per-click rate x
   clicks). Fail: ask for a corrected invoice.
2. Billed units are at most the contracted units plus the bonus the
   terms allow, and no more than the publisher's own report shows.
3. The rate type on the invoice matches the order (CPM billed as
   flat fee is a fail).
4. Currency, VAT line and the TRN match the order
   ([billing](billing.md)).
5. Done when each line passes or has a written query.

## Failure modes

- Comparing CPMs across formats: a video CPM and a banner CPM are not
  the same product. Compare cost per outcome or per viewable second.
- Using CTR from a vendor deck as a forecast. Use the account's own
  past CTR for the same placement and format.
- Mixing time zones when working out daily units.
