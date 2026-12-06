# Unit economics

Use when setting a target cost per acquisition (CPA) or return on ad
spend (ROAS), checking that a goal is viable, or judging whether a
channel pays. Do not use to forecast a whole business: it ignores fixed
cost and capacity.

All worked figures use the fictional clients in the repository's fixture
list; margins and rates not given there are invented for the example and
marked as assumptions.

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
  Say which one a figure is.
- **Lifetime value (LTV)**: use contribution, never revenue.
  - Repeat purchase: average contribution per order x expected orders
    in the horizon (state the horizon: 12 months by default).
  - Subscription or contract: monthly contribution per customer /
    monthly churn rate. Cap the lifetime at 36 months when churn is
    under 3 percent a month [judgment].
- **CAC payback (months)** = CAC / monthly contribution per customer.
- **Blended efficiency (MER, marketing efficiency ratio)** = total
  revenue / total marketing spend, all channels, including revenue no
  platform claims. It has no attribution model, so no platform can
  inflate it. Its break-even is the same as break-even ROAS.
- **Platform ROAS** = platform-attributed conversion value / that
  platform's spend. It depends on that platform's attribution window.

## Worked example 1: Rimal Roastery (e-commerce)

Assumptions (fictional): order value AED 138 (fixture), gross margin 58
percent (fixture) so product cost AED 57.96; delivery and packaging AED
18.00; payment fees 2.5 percent = AED 3.45.

1. Contribution per order = 138.00 - 57.96 - 18.00 - 3.45 = AED 58.59.
2. Contribution margin = 58.59 / 138 = 42.5 percent.
3. Break-even ROAS = 138 / 58.59 = 2.36. Break-even CPA on a first
   order = AED 58.59.
4. A Meta campaign reporting ROAS 3.0: per AED 100 spent, revenue AED
   300, contribution 300 x 0.4246 = AED 127.4, profit AED 27.4 before
   fixed cost. At ROAS 2.36 profit is zero.
5. Goal MER of 4 means marketing is 25 percent of revenue. At AED
   400,000 revenue: spend AED 100,000; contribution 400,000 x 0.425 =
   AED 170,000; contribution after marketing AED 70,000.
6. Repeat buyers: if an acquired customer places 1.7 orders in 12
   months (assumption), 12-month contribution = 1.7 x 58.59 = AED 99.6.
   A first-order CPA of AED 80 loses 21.4 on the first order and
   recovers it at the second; accept it only if cash and the repeat
   rate (measured, not hoped) allow.

When the standard move is wrong: do not set the ROAS target from the
break-even alone. Add the profit the client needs. Target ROAS = 1 /
(contribution margin - required marketing profit share). Needing 10
percent of revenue as profit after ads: 1 / (0.425 - 0.10) = 3.08.

Cash on delivery: 28 percent of orders (fixture) fail more often. Net
the expected failed-delivery cost against order contribution before
calling a COD-heavy campaign profitable; compute it per payment method.

## Worked example 2: Sahaab Skin Clinic (lead to patient)

Assumptions (fictional): 78 percent of booked consultations attend; 60
percent of attendees start treatment; contribution margin on services 55
percent; twelve-month patient value AED 4,200 (fixture); goal cost per
booked consultation AED 260 (fixture).

1. Booked to patient = 0.78 x 0.60 = 46.8 percent.
2. Cost per new patient = 260 / 0.468 = AED 555.6.
3. 12-month contribution per patient = 4,200 x 0.55 = AED 2,310.
4. Contribution per booked consultation = 0.468 x 2,310 = AED 1,081.
5. Contribution per AED of consultation cost = 1,081 / 260 = 4.2.
6. Allowable cost per booked consultation at 1:1 contribution within 12
   months = AED 1,081; the AED 260 goal leaves wide headroom, so the
   binding limit is lead volume and capacity, not cost [judgment].

Track attended and treated as stages: a cheap booking that does not
attend is the usual failure. Use the tracked rates, not these.

## Worked example 3: Tharwa Advisory (qualified lead to client)

Assumptions (fictional): qualified lead to proposal 50 percent; proposal
to signed client 30 percent; client value AED 30,000 a year, average
tenure 3.4 years (fixture); contribution margin 60 percent; goal cost
per qualified lead AED 900 (fixture).

1. Lead to client = 0.50 x 0.30 = 15 percent.
2. Media CAC per client = 900 / 0.15 = AED 6,000.
3. LTV = 30,000 x 3.4 x 0.60 = AED 61,200.
4. LTV / CAC = 61,200 / 6,000 = 10.2.
5. Monthly contribution per client = 30,000 / 12 x 0.60 = AED 1,500;
   payback = 6,000 / 1,500 = 4 months.
6. Annual churn implied by 3.4-year tenure = 1 / 3.4 = 29 percent.

Fully loaded CAC includes partner and business-development time; with a
sales cost of AED 4,000 per client, CAC is AED 10,000, LTV/CAC 6.1,
payback 6.7 months. A 30-60 day sales cycle means spend this month
produces clients in two to three months: judge cost per qualified lead
now, cost per client with a lag.

## Worked example 4: Daleel Home Care (capacity-bound)

Assumptions (fictional): one-off job AED 290 (fixture); 31 percent
rebook within 12 months (fixture) at the same value; job contribution
margin 38 percent; goal cost per booked job AED 45 (fixture).

1. 12-month revenue per first-time customer = 290 x 1.31 = AED 379.9.
2. 12-month contribution = 379.9 x 0.38 = AED 144.4.
3. The AED 45 goal is 31 percent of that: viable.
4. Capacity: technicians limit jobs. When bookings exceed capacity,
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
