# Unit economics

Use this before any target, budget or scale decision. Every target in
this pack is derived from it. Do not use it to forecast company
profit: it covers the cost of winning a customer, not overheads.

## The five numbers to compute

1. **Net price.** Revenue per order or job excluding VAT. UAE VAT is
   5 per cent [S19], so a VAT-inclusive price is divided by 1.05. Ask
   which basis the client's figures use; one wrong basis moves every
   target by 5 per cent.
2. **Contribution per order.** Net price minus every cost that rises
   with an order: product cost, fulfilment, packaging, payment fees,
   technician time, refunds and refused cash-on-delivery orders. Not
   rent, salaries or advertising.
3. **Break-even return on ad spend (ROAS).** Net price divided by
   contribution per order. It is the return at which a first order
   pays for its own advertising and nothing more.
4. **Allowable cost per acquisition (CPA).** Contribution over the
   payback window, divided by a cushion. The cushion is 1.5 unless the
   client has proven repeat data [judgment].
5. **Payback and lifetime value to cost ratio.** Months until
   cumulative contribution covers the CPA; contribution over twelve
   months divided by CPA. Aim for payback inside twelve months and a
   ratio of at least 3 [judgment]. Cash-poor clients need payback
   inside the first order or the first month.

## Procedure

1. Collect price, cost lines, repeat rate, refusal or no-show rate.
   Done when each line is a number with a source (client finance,
   store export) or is marked as an assumption in the artifact.
2. Compute items 1 to 5. Done when break-even ROAS and allowable CPA
   are written to two decimals with the arithmetic shown.
3. Compare with the client goal. If the goal CPA is above allowable,
   the goal is unprofitable; if far below, the goal is conservative
   and growth is being left unbought.
4. Store the result in the `budget-allocation` assumptions block.

## Worked example: Rimal Roastery (fictional)

Fixture: average order AED 138, gross margin 58 per cent, cash on
delivery 28 per cent of orders. Assumptions for the example,
labelled as such: fulfilment and payment fees 14 per cent of
revenue; 12 per cent of cash-on-delivery orders are refused and cost
AED 25 each in two-way shipping; 1.6 orders per new customer in
twelve months.

- Share of orders kept: 1 - (0.28 x 0.12) = 0.9664.
- Contribution per placed order: 0.9664 x 138 x (0.58 - 0.14) =
  0.9664 x 60.72 = 58.68, less refusal shipping 0.28 x 0.12 x 25 =
  0.84, giving AED 57.84.
- Break-even ROAS on first orders: 138 / 57.84 = 2.39.
- Twelve-month contribution per new customer: 57.84 x 1.6 = AED 92.54.
- Allowable CPA with the 1.5 cushion: 92.54 / 1.5 = AED 61.70, which
  is a new-customer ROAS of 138 / 61.70 = 2.24.

The founder's goal is blended efficiency (revenue over all marketing
spend) of at least 4. That is an average across new and returning
buyers; it does not say what a new customer may cost. Platform ROAS
for acquisition campaigns can sit at 2.3 and still be on target.

## When the standard method is wrong

- Services with long sales cycles (Tharwa Advisory): use contribution
  over the client lifetime and the close rate, and measure CPA at the
  stage the client agrees is a qualified lead, not at the form fill.
- Capacity-bound businesses (Daleel Home Care): allowable CPA is a
  ceiling, but the binding limit is technician hours; when the diary
  is full the right CPA is zero extra jobs, not the allowable figure.
- Clients who cannot supply costs: use the margin range the client is
  willing to state, compute at both ends, and set the target at the
  worse end until real data arrives.
- Subscriptions: lifetime value is driven by retention; use the
  observed monthly churn, not a plan duration.

## Failure modes

- Gross margin used as contribution margin. Gross margin ignores
  fulfilment, fees and returns; break-even ROAS comes out too low and
  the account over-spends.
- Platform-reported revenue used as the numerator. See
  [blended against platform](blended-vs-platform.md).
- Lifetime value built from a client's best cohort. Use the median
  cohort and show the range.

Guidance for marketers, not legal advice; confirm with the regulator
or counsel before acting.
