# Lifetime value and payback

Verified: 2026-12-14 (Target ROAS help [S15710] and the VAT guidance PDF
[S19] re-read that day).

Use this when a target CPA sits above the first
order's contribution, when the client asks "what is a customer worth",
when CRM or email weight enters the goal path, or when a creation
channel needs the cash to wait. Definitions (LTV, CAC, payback) are in
the [measurement pack](../../measurement/SKILL.md); the allowable CPA
step is in [unit economics](unit-economics.md). This file is the
method for deciding with them.

## What a senior does, in order

1. Fix the base: contribution, never revenue or gross margin
   ([unit economics](unit-economics.md)). VAT out first [S19].
2. Choose the model by business type (below). State the horizon:
   12 months by default; 90 days when only the 90-day rate is known.
3. Build three cases (low, base, high) from the client's own cohorts.
   The median cohort is the base; the best cohort is never the base.
4. Compute payback and the cash that waits, then compare with what
   the client can carry. Payback is a cash decision, LTV a value one.
5. Set the target: allowable CPA for the first order, plus the
   payback ceiling the client accepts. Write both in the plan.
6. Refuse to fund any channel on LTV alone when its first-order
   return is under break-even and no cohort evidence exists.
7. Re-read the cohort every 90 days; replace assumptions with data.

## Models

- **Repeat purchase (retail):** LTV = contribution per order x
  expected orders in the horizon. Orders come from the cohort table:
  share of a month's new buyers who order again by day 90, 180, 365.
- **Subscription or contract:** monthly contribution per customer
  divided by monthly churn; cap the life at 36 months when churn is
  under 3 per cent a month [judgment]. Use observed churn, not the
  plan length.
- **Lead to client (services):** contribution per client over its
  life, times close rate, gives the value of a qualified lead. The
  cost per client is the ceiling per qualified lead over the close
  rate.
- **Capacity-bound (home services):** LTV is real but the diary binds;
  the right marginal spend may be zero. Value a rebooking at the
  contribution of the job, not the contract.

## Payback

- **Payback (months)** = fully loaded CAC / monthly contribution per
  customer. Media CAC alone flatters; show both when fee or sales
  time is known.
- **Payback on orders** = CAC / contribution per order = orders
  needed. A CAC of 1.49 orders of contribution needs 0.49 repeat
  orders to pay back.
- **Payback window the client accepts:** 90 days for a cash-tight
  retailer; 6 months for a clinic or a fast service; 12 months for a
  long-contract firm [judgment]. The client's finance person confirms
  it; the Account Manager takes the question.
- **LTV to CAC:** 3 or more is a common rule of thumb [judgment];
  below 1 the account loses money even on the full life. Do not use a
  ratio to override a payback the client cannot fund.

## Worked examples (fixture clients)

**Rimal Roastery (repeat).** Contribution AED 53.59 an order; 34 per
cent reorder within 90 days, so 90-day value is 1.34 x 53.59 = AED
71.81. Test a first-order CAC of AED 80: orders to pay back are
80 / 53.59 = 1.49. At the 90-day pace of 0.34 repeat orders a
quarter, the extra 0.49 takes 0.49 / 0.34 = 1.44 quarters, about 130
days from the first order [assumption: the pace holds; only the first
90 days are on record]. Cases for the 12-month value: low 71.81 (no
more repeats after day 90), base 53.59 x (1 + 0.34 x 4) = AED 126.47
(the pace holds), high is not set until a cohort shows it. Decision:
a CAC of AED 80 is accepted for a test of one conversion cycle with
the cash to wait 130 days; the allowable CPA for steady spend stays
AED 59.84 until the 180-day cohort is read.

**Tharwa Advisory (lead to client).** Contribution per client over its
life: 0.52 x 30,000 x 3.4 = AED 53,040. Ceiling AED 900 per qualified
lead and 22 per cent close: cost per client 900 / 0.22 = AED 4,091.
LTV to CAC 53,040 / 4,091 = 13.0 on media only. Monthly contribution
1,300 (0.52 x 30,000 / 12), so payback is 4,091 / 1,300 = 3.1
months of service. Load the fee and sales time (the firm's figure) and
rerun; if loaded CAC is AED 12,000 the ratio is 4.4 and payback 9.2
months [assumption: AED 12,000 is a test figure, not a fact]. The
ceiling is sound; the sales cycle of 30 to 60 days delays the first
cash, so pace spend by closed clients, not by leads.

**Daleel Home Care (capacity-bound).** One-off job contribution
0.42 x 290 = AED 121.80; 31 per cent book again within 12 months, so
12-month value 121.80 x 1.31 = AED 159.56. An annual contract gives
0.55 x 1,450 = AED 797.50 a year. Cost per booked job AED 45 pays back
on the first job. The limit is technicians, not payback: when the
diary is full, more spend buys nothing.

## UAE specifics

- Cash on delivery and refusals sit in contribution before LTV
  ([unit economics](unit-economics.md)); repeat rates for cash buyers
  differ, so cohort by payment method.
- Owned channels carry LTV: WhatsApp and email need consent on record
  (Rimal: 6,100 of 9,400 addresses) - see the compliance pack's
  electronic marketing file. Apple Mail preloads images, so use
  revenue per recipient, not opens
  ([lifecycle review](../checklists/review-lifecycle.md)).
- Ramadan and Eid buyers may behave differently; tag the cohort by
  acquisition window before you use it as the base.
- Expat-heavy audiences move; a long life on a service contract needs
  the churn observed, not assumed.

## Tools

- **The allocation workbook** ([tools](../tools.md)): a Cohorts sheet
  with month of first order, share reordering by day 90, 180, 365 and
  contribution. The agent writes the formulas; the client's store or
  finance export supplies the rows through the Account Manager.
- **Klaviyo, Shopify and CRM exports:** the client's user pulls the order
  export; the agent specifies the columns (customer key, order date,
  payment method, value, refund). No connector is built.
- **Looker Studio or a BI tool:** the analyst builds the cohort view
  from the agent's spec; the agent reads the result.

## Advanced methods [judgment unless cited]

- **Censoring.** A cohort of the last 90 days has not had time to reorder.
  Build the curve from cohorts old enough for each point: day 90 from
  cohorts at least 90 days old, day 365 from those over a year. Never
  average a young cohort into a long-horizon figure.
- **Survival view.** For subscriptions plot the share still active by
  month; if the curve is not flattening, the geometric rule (value over
  churn) overstates life. Cap life where observed data stop.
- **Discounting.** Over 12 months or more, discount later contribution
  at the client's cost of cash; for a small client use a simple haircut
  (for example count only 80 per cent of months 7 to 12 in the base)
  and show it as a line, not a hidden factor.
- **Value by acquisition source.** Compute cohort value per channel; a
  channel with the cheapest CPA often brings the weakest repeat. Allowable
  CPA then differs by channel.
- **Predicted value into bidding.** Platforms can bid on a value you send
  per conversion; send predicted first-year contribution by segment, not
  a single average, using conversion value rules for segments [S15710].
  Refresh the values when the cohort table changes, and keep a holdout
  to check the rule.
- **Cash view.** Payback in months is not cash: add refunds, delivery
  failures and payment terms (a card settles in days, an invoice in 30 to
  60) before telling the client when the money returns.

## Choosing

- Retail with repeat: cohort table by month of first order; the median
  cohort sets the base. Does not fit: a shop under a year old (use 90
  days and say so).
- Subscription or package: observed monthly churn, capped life. Near
  alternative: a survival curve when there are 12 months of data.
- Services with close rate: value of a qualified lead; do not use
  website visitors.
- Capacity-bound business: payback of one job; LTV does not set the
  target while the diary is full.
- Client without data: use the first-order floor and the stated cushion,
  and set a 90-day review to replace assumptions.

## More traps

- Quoting an LTV to CAC ratio of 3 as a target for a client whose
  payback they cannot fund.
- Using blended LTV for a promotion cohort: discount buyers reorder
  differently.
- Counting a referral or CRM sale as the first ad's repeat revenue.

## Failure modes and how to catch them

- Revenue LTV: check that the line says contribution.
- Best-cohort LTV: ask for the median and the range.
- Payback ignoring fee and sales time: ask which CAC it is.
- A 12-month value built on a 90-day rate: label the assumption.
- Mixing new and returning buyers in "blended" LTV: split them.
- Judging an acquisition channel by its LTV when an owned channel
  produced the repeats: credit repeats to CRM, not to the first ad.

Guidance for marketers, not legal or financial advice.
