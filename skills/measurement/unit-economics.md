# Unit economics

Use when setting a target cost per acquisition (CPA) or return on ad
spend (ROAS), checking that a goal is viable, or judging whether a
channel pays. Do not use to forecast a whole business: it ignores fixed
cost and capacity.

All worked figures use the fictional clients in the repository's fixture
list, with the costs it fixes; any other figure is an assumption and is
marked as one.

**Rule for all packs: break-even, target cost, payback and lifetime
value are computed on contribution, never on gross margin.** Where a
client's variable costs beyond cost of goods are not recorded (the
clinic, the home-care company and the advisory firm in the fixtures),
the examples use gross margin as the contribution and say so; replace
it with the tracked contribution as soon as the costs are known.

Planning spend for a target, marginal against average cost and
attributed against incremental return: [spend for a target](
spend-for-target.md).

## Map

- Lines 32-66: definitions: contribution, CAC, LTV.
- Lines 67-101: retail worked case.
- Lines 102-121: lead-to-patient worked case.
- Lines 122-140: lead-to-client worked case.
- Lines 141-156: capacity-bound worked case.
- Lines 157-169: decision rules.

## Definitions (stated once; other packs link here)

- **Contribution per order** = order value minus every cost that moves
  with the order: product cost, packaging, delivery, payment fees,
  returns allowance, discount. It is before advertising.
- **Contribution margin** = contribution per order / order value.
- **Break-even ROAS** = order value / contribution per order
  = 1 / contribution margin. Below it each AED of ad spend loses money
  on the first order.
- **Break-even CPA** = contribution per order for a one-off purchase.
  For a repeat buyer it is the contribution over the payback horizon you
  accept (see payback).
- **Customer acquisition cost (CAC)** = acquisition spend / new
  customers won in the same period. Report two versions: media-only CAC
  and fully loaded CAC (media, agency fee, creative, tools, sales time).
  Default for client reports: show media CAC, labelled "media CAC", and
  show fully loaded CAC beside it whenever sales or fee cost is known;
  LTV/CAC and payback use fully loaded CAC. Say which one a figure is.
- **Lifetime value (LTV)**: use contribution, never revenue.
  - Repeat purchase: average contribution per order x expected orders
    in the horizon (state the horizon: 12 months by default).
  - Subscription or contract: monthly contribution per customer /
    monthly churn rate is a rough guide only. Cap the lifetime at 36
    months when churn is under 3 percent a month [judgment]. For
    decay, discounting and new-customer CAC use
    [lifetime value and CAC under uncertainty](
    ltv-and-cac-uncertainty.md).
- **CAC payback (months)** = CAC / monthly contribution per customer.
- **Blended efficiency (MER, marketing efficiency ratio)** = total
  revenue / total marketing spend, all channels, including revenue no
  platform claims. It has no attribution model, so no platform can
  inflate it. Its break-even is the same as break-even ROAS.
- **Platform ROAS** = platform-attributed conversion value / that
  platform's spend. It depends on that platform's attribution window.

## Worked example 1: Rimal Roastery (e-commerce)

Fixture costs per AED 138 order: goods 57.96; card fee 2.9 percent plus
AED 1 = 5.00; delivery 12; packaging 4. A refused cash-on-delivery order
costs AED 138.96 (delivery out and back 28 each, handling 10, wasted
advertising 15, the coffee 57.96); 28 percent of orders are cash on
delivery and 14 percent of those are refused.

1. Contribution before refusals = 138.00 - 57.96 - 5.00 - 12.00 - 4.00 =
   AED 59.04.
2. Refusal cost per order placed = 0.28 x 0.14 x 138.96 = AED 5.45.
3. Contribution per order = 59.04 - 5.45 = AED 53.59, a contribution
   margin of 38.8 percent.
4. Break-even ROAS = 138 / 53.59 = 2.58. Break-even CPA on a first order
   = AED 53.59.
5. A Meta campaign reporting ROAS 3.0: per AED 100 spent, revenue AED
   300, contribution 300 x 0.3883 = AED 116.5, profit AED 16.5 before
   fixed cost. At ROAS 2.58 profit is zero.
6. Goal MER of 4 means marketing is 25 percent of revenue. At AED
   400,000 revenue: spend AED 100,000; contribution 400,000 / 138 x
   53.59 = AED 155,333; contribution after marketing AED 55,333.
7. Repeat buyers: 34 percent of customers reorder within 90 days (the
   90-day reorder rate; fixture). Ninety-day contribution per customer
   = 1.34 x 53.59 = AED 71.8. A first-order CPA of AED 80 loses 26.4 on
   the first order and is not recovered inside 90 days; accept it only
   with measured later reorders and the cash to wait.

Compute contribution per payment method before calling a cash-heavy
campaign profitable: the refusal cost sits on the cash orders only.

When the standard move is wrong: do not set the ROAS target from the
break-even alone. Add the profit the client needs. Target ROAS = 1 /
(contribution margin - required marketing profit share). Needing 10
percent of revenue as profit after ads: 1 / (0.3883 - 0.10) = 3.47.

## Worked example 2: Sahaab Skin Clinic (lead to patient)

Fixture figures: 72 percent of booked consultations attend; 48 percent
of attendees buy a treatment; gross margin 60 percent on treatments
(used as contribution, see the rule above); twelve-month patient value
AED 4,200; goal AED 260 per booked consultation.

1. Booked to patient = 0.72 x 0.48 = 34.6 percent.
2. Cost per new patient = 260 / 0.3456 = AED 752.
3. 12-month contribution per patient = 4,200 x 0.60 = AED 2,520
   (treatment margin used as contribution margin; assumption).
4. Contribution per booked consultation = 0.3456 x 2,520 = AED 871.
5. Contribution per AED of consultation cost = 871 / 260 = 3.4.
6. Allowable cost per booked consultation at 1:1 contribution within 12
   months = AED 871; the AED 260 goal leaves headroom, so the binding
   limit is lead volume and capacity, not cost [judgment].

Track attended and treated as stages: a cheap booking that does not
attend is the usual failure. Use the tracked rates, not these.

## Worked example 3: Tharwa Advisory (qualified lead to client)

Fixture figures: 22 percent of qualified leads become clients; client
value AED 30,000 a year, average tenure 3.4 years; gross margin 52
percent (used as contribution); goal AED 900 per qualified lead.

1. Media CAC per client = 900 / 0.22 = AED 4,091.
2. LTV = 30,000 x 3.4 x 0.52 = AED 53,040.
3. LTV / CAC = 53,040 / 4,091 = 13.0.
4. Monthly contribution per client = 30,000 / 12 x 0.52 = AED 1,300;
   payback = 4,091 / 1,300 = 3.1 months.
5. Annual churn implied by 3.4-year tenure = 1 / 3.4 = 29 percent.

Fully loaded CAC includes partner and business-development time; with a
sales cost of AED 4,000 per client, CAC is AED 8,091, LTV/CAC 6.6,
payback 6.2 months. A 30-60 day sales cycle means spend this month
produces clients in two to three months: judge cost per qualified lead
now, cost per client with a lag.

## Worked example 4: Daleel Home Care (capacity-bound)

Fixture figures: one-off job AED 290; 31 percent rebook within 12
months (same value assumed); gross margin 42 percent on one-off jobs
(used as contribution); 46 percent of leads become booked jobs; goal
AED 45 per booked job.

1. 12-month revenue per first-time customer = 290 x 1.31 = AED 379.9.
2. 12-month contribution = 379.9 x 0.42 = AED 159.6.
3. The AED 45 goal is 28 percent of that: viable.
4. Cost per lead allowed = 45 x 0.46 = AED 20.7. A lead cost above that
   misses the goal even if every lead is handled well.
5. Capacity: technicians limit jobs. When bookings exceed capacity,
   cost per job is irrelevant and the right move is to cut spend or
   raise price, not to chase a lower CPA [judgment].

## Decision rules

- Compute break-even before agreeing a target. If the client's target is
  worse than break-even, say so with the arithmetic and propose a
  target above it.
- Use contribution, not revenue, for LTV; revenue-based LTV overstates
  value by the cost of goods and service.
- Measure repeat rate and retention from the client's data. With under
  12 months of history, show LTV as a range from two cohort scenarios.
- If payback exceeds the client's cash horizon, the channel is not
  viable at that spend however high the LTV.
- Compare platform ROAS only against a break-even that uses the same
  conversion value definition (revenue, margin or net of returns).

## Cost lines to check before trusting a break-even, read 2026-12-14

- Card fees: Stripe's UAE page lists 2.9 per cent plus AED 1.00 per
  successful domestic card transaction; other cards, currency
  conversion and refunds are priced separately on the page [S14350].
  On an order of AED 120 that is AED 4.48, 3.7 per cent of the order,
  which moves break-even ROAS. Use the fee on the client's own
  contract, not the list rate [judgment].
- Buy-now-pay-later: Tabby's help page, read 2026-12-14 [S16517],
  gives no list rate: the price is a variable commission set per
  merchant by industry and profile, plus a fixed fee per successful
  order, both including gateway charges, and the contract states
  them. So take both from the client's agreement and model the fee as
  percentage plus fixed amount, as for cards. Cash on delivery has no
  provider page; use the courier's contract.
- Value added tax: use order value without it in the denominator of
  every margin and ROAS figure; the rate and rules are in the
  [compliance pack](../compliance/SKILL.md), not here.
- Returns and failed delivery: a returns allowance of the client's
  own measured rate; cash on delivery refusals count as variable cost.

## Choosing

- One-product shop: break-even ROAS from contribution after card fees
  and returns.
- Services with a deposit: contribution on the booked value, with
  no-show rate as a cost.
- Subscription: contribution per month times expected months, with
  the billing fee of the subscription page [S14350].
- Client only knows gross margin: use it, say so, and book the
  cost-gathering as the first task.

## Traps

- Using ad platform revenue (VAT inclusive) over cost excluding VAT.
- Quoting a break-even without the payment fee: understates it by
  several points of margin on small orders.
- Treating the capacity-bound case like a demand-bound one: more
  spend buys no more orders.
