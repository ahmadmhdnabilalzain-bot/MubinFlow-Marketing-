# Break-even and targets for paid media

Use before any plan, budget or target. It turns the client's costs into
the most a result may cost. The method (contribution per order,
break-even return, break-even cost, payback, lifetime value) lives in
the unit economics file of the [measurement pack](../../measurement/SKILL.md).
This file does not redefine it; it shows how the PPC specialist applies
it. Never take a return target from a platform recommendation or from
gross margin: break-even is on contribution.

## Steps

1. Get the client's costs that move with an order or a lead: goods,
   payment fees, delivery, packaging, refused or returned orders. Use
   the figures in the client brief. Done when contribution per order or
   per customer is written with its source.
2. Take break-even return and break-even cost from the measurement
   method. Done when both are stated on the first transaction and, if
   the client has agreed a horizon, on that horizon.
3. Choose the basis: first transaction when cash is tight or repeat is
   unproven; a longer horizon only when repeat has been observed for
   that client and the client can wait for the cash [judgment].
4. Convert to the stage the client pays for: allowed cost per lead =
   allowed cost per booked job (or consultation) times the lead-to-job
   rate. Done when each campaign's target sits on a stage you can
   count.
5. Set the target above break-even by the profit the client needs, as
   the measurement file shows. Set a bid target 10 to 20 percent on the
   safe side of that [judgment]; platforms treat a target as an
   average, so some spend runs worse than it.
6. Back-solve the budget the goal needs: results required times
   forecast cost. If it exceeds the approved budget, the goal and the
   budget disagree: escalate before building.
7. Forecast low, base and high: base from account data or sourced
   assumptions, low 30 percent worse conversion, high 30 percent better
   [judgment].

## Worked mini-example: Rimal Roastery

Fixture costs: contribution AED 53.59 an order before advertising
(38.8 percent of the AED 138 order, after the cost of refused
cash-on-delivery orders); break-even return on ad spend 2.58.

- A campaign at return 2.0 loses AED 22 for every AED 100 spent
  (100 x 2.0 x 0.388 less 100); at 2.2 it loses AED 15. Neither is
  profitable on the first order.
- At 3.0 it earns AED 16.50 per AED 100; target return for 10 percent
  profit after ads is 1 / (0.388 - 0.10) = 3.47.
- Repeat: 34 percent reorder within 90 days, so 90-day contribution
  per customer is 1.34 x 53.59 = AED 71.8. A first-order cost between
  AED 54 and AED 72 is recovered only with later reorders and cash to
  wait; accept it only for a measured, funded test.
- Goal check: AED 400,000 a month at blended efficiency 4 allows
  AED 100,000 of marketing spend, against a media budget of AED 35,000.
  At efficiency 4 that budget supports AED 140,000. Escalate: the goal
  needs more budget, a higher efficiency or a longer path.

## Worked mini-example: Sahaab Skin Clinic

Fixture: 72 percent of booked consultations attend; 48 percent of
attendees buy a treatment; treatment margin 60 percent (used as the
contribution margin, an assumption in the measurement file);
twelve-month patient value AED 4,200.

- Cost per booked consultation at the cap AED 260. Cost per new
  patient (a treatment buyer) is 260 / (0.72 x 0.48) = AED 752. This
  per-buyer basis is the one to report.
- Twelve-month contribution per patient 4,200 x 0.60 = AED 2,520:
  AED 752 is 30 percent of it, so it pays back over the year, not on
  the AED 650 first visit.
- Ask the client for the clinic's own cost per treatment before
  committing to a lower cap.

## Worked mini-example: Daleel Home Care

Fixture: one-off job AED 290 at 42 percent margin (AED 122, used as
contribution); 31 percent rebook; 46 percent of leads become booked jobs.

- Allowed cost per lead at AED 45 per booked job: 45 x 0.46 = AED 20.70.
- The first job's contribution is AED 122, so AED 45 is 37 percent of
  it; 12-month contribution per first-time customer is
  290 x 1.31 x 0.42 = AED 160, so AED 45 is 28 percent of that.
- Goal check: 600 booked jobs at AED 45 is AED 27,000 against an AED
  18,000 budget. Only the 220 extra jobs fit (AED 9,900 at the cap) if
  the current 380 keep arriving without paid spend. Ask the performance
  lead which reading applies.
- Capacity binds before cost: when technicians are full, cut spend
  rather than chase a lower cost.

## Worked mini-example: Tharwa Advisory

Fixture: 22 percent of qualified leads become clients; client AED
30,000 a year for 3.4 years; margin 52 percent; cap AED 900 a lead.

- Media cost per client 900 / 0.22 = AED 4,091; lifetime contribution
  AED 53,040; payback about 3.1 months (see the measurement file).
- Value of a qualified lead 0.22 x 53,040 = AED 11,669, so the cap is
  not what binds; the budget is. AED 12,000 buys at most 13 leads at
  AED 900, so a goal of 25 needs a lower cost or referrals.

## When the standard move is wrong

- Do not set a target at break-even: it leaves no profit and half the
  spend runs worse.
- A good return on brand search proves little: see
  [brand bidding](brand-bidding.md).
- Compare platform return only with a break-even on the same value
  definition (revenue, margin or net of returns).

## Traps

1. Taking gross margin instead of contribution after refusals and fees.
2. Setting the bid target at break-even, so average spend loses money.
3. Mixing first-order and repeat bases in one plan.
4. Using a lead break-even without the lead-to-job rate.

## Run today

Run 2026-12-14 in Node, once, on every worked example above: Rimal
(contribution 53.59 on 138 is 0.3883; break-even return 2.575, shown as
2.58; losses 22.33 and 14.57 per AED 100 at returns 2.0 and 2.2; gain
16.50 at 3.0; target return 3.47; 90-day contribution 71.8), Sahaab
(752.3 per patient, 29.9 percent of 2,520), Daleel (20.70, 36.9 and 28.2
percent) and Tharwa (4,091; 53,040; payback 3.15 months; 11,669; 13
leads). Every figure reproduced; the file's rounding is the only
difference. Each figure on the platform side is an input, not read from
a platform: no vendor setting sets break-even, and the platform
recommendation is never the source of a target [judgment].

## Choosing

- First-order basis: fits tight cash, a new client, a service with no
  repeat history. 90-day basis: fits observed repeat and a funded wait
  (coffee, care plans). Lifetime basis: fits only a client who has
  held customers for a year or more.
- Stage of the funnel: price the stage the client can count and pay
  for (booked job over lead) when the lead-to-job rate is stable.
