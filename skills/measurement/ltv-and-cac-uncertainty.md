# Lifetime value and acquisition cost under uncertainty

Verified: 2026-12-14 (BG/NBD note read and run). The formulas are from the
sources cited; the
rules of use are the agency's working rules unless tagged.

Use when a client or finance asks for lifetime value (LTV) that allows
for customers leaving over time and for the time value of money, when
"new customer" counts include returning customers, or when someone
quotes an average cost where the next customer costs more. Base
definitions (contribution, CAC, payback) stay in
[unit economics](unit-economics.md); this file adds how to compute
them honestly when the inputs are uncertain. Cost curves for budgets
are in [spend for a target](spend-for-target.md).

## Map

- Lines 23-85: LTV with decay and discounting.
- Lines 86-116: CAC with reactivations.
- Lines 117-131: average against marginal cost.
- Lines 132-141: how to present the range.
- Lines 142-175: customer-base models, the note read and run.
- Lines 176-194: choosing, and traps.

## LTV with decay and discounting

Three choices change the answer; state each one.
1. **Is the first payment counted, and when does cash arrive?** The
   textbook formulas differ only on this. With monthly contribution m,
   monthly retention r and monthly discount rate d [S312]:
   - first payment at signing: m x (1 + d) / (1 + d - r); the value of
     a customer not yet acquired, and the base for a ceiling on CAC;
   - first payment already received (residual value): m x r / (1 + d
     - r);
   - cash at the end of each period, first one included: m / (1 + d -
     r).
   Use the first form to cap acquisition spend for a customer who
   pays at signing, and write which form you used.
2. **How does retention behave?** The formulas above assume one
   constant retention rate. Real cohorts lose many customers early and
   fewer later, so a single churn figure is wrong in both directions.
   The authors state that average lifetime computed as 1 / churn
   should not be reported unless the constant-churn assumption has
   been shown to fit and to forecast cohort data [S313]. Use the
   observed cohort survival curve for the months you have, a stated
   tail churn beyond them, and a horizon cap.
3. **Which discount rate?** Use the client's cost of capital as an
   annual rate and convert: monthly d = (1 + annual)^(1/12) - 1 (10
   percent a year is 0.80 percent a month). If no rate is given, show
   the figure undiscounted and at 10 percent and say the rate is an
   assumption [judgment].

Procedure with a cohort curve:
1. Take monthly survival S(t) from the client's cohort table. Fill
   months you lack with the last observed churn, and label the filled
   months.
2. LTV = sum over t of m x S(t) / (1 + d)^t, for t = 0 to the horizon
   (36 months by default; shorter if the offer or contract ends).
3. Report undiscounted and discounted, and the horizon.
4. With under 12 months of history, give a range from two scenarios
   (tail churn at the last observed rate, and at 1.5 times it)
   [judgment].

Worked case (Marsa Fitness, fictional). Monthly contribution AED 132
(AED 240 fee at a 55 percent contribution margin; the margin is an
assumption). Observed monthly churn: 20 percent in month 1, 12.5
percent in month 2, 8.6 percent in month 3, 5 percent in months 4 to
6, 3.5 percent in months 7 to 12; assumed 3 percent after. Survival:
80 percent at month 1, 64 percent at 3, 55 percent at 6, 44 percent at
12, 31 percent at 24, 21 percent at 36. Over 36 months: undiscounted
LTV AED 1,980; discounted at 10 percent a year AED 1,783.
The shortcuts mislead: m / month-1 churn = AED 660 (too low); m / tail
churn = AED 4,400 (too high); constant churn of 6.6 percent, the
first-year average, gives AED 2,012 only by luck of the chosen rate.

Payback with decay: add m x S(t) month by month, the first payment at
t = 0, until the running total reaches CAC. Simple CAC / m understates
the time, because later months bring fewer payers. With the curve
above and a CAC of AED 429, the total is AED 414 after month 3 and AED
495 after month 4: payback is month 4, against 3.2 from the simple
formula [judgment: arithmetic]. Use the upper CAC when returning
customers are unsplit.

Where a client has one churn figure only and no cohorts, use the
constant-retention formula, show it as a range over plausible churn
(for example 4 to 8 percent), and mark it as a rough guide [S313].

## New-customer acquisition cost with reactivations

CAC divides acquisition spend by customers who were acquired. A
returning customer who lapsed and bought again was reactivated, not
acquired; counting them lowers CAC and flatters the channel. The
denominator is customers with no earlier purchase in the client's
own records (match on email or phone, not on the platform's "new
customer" label, which only sees the platform's own history).

1. Pull the period's first-order list from the client's records.
2. Split into new (no earlier order, ever, or none in a stated
   window such as 24 months) and reactivated (earlier order outside the
   active window). Name the window.
3. Split the spend if the campaigns separate (prospecting against
   win-back). New CAC = prospecting spend / new customers;
   reactivation cost = win-back spend / reactivated customers.
4. If the spend cannot be separated, report a range: the reported
   figure (all spend over everyone the platform called new) is the
   lower bound; all spend over genuinely new customers is the upper
   bound. Quote the upper for LTV / CAC and payback until the split is
   known [judgment].
5. Value reactivated customers on their own curve; they do not share
   the new-customer LTV.

Worked case (fictional, spend AED 90,000): the platform reports 300
new customers, AED 300 each. Records show 90 had bought before. Spend
split: AED 70,000 prospecting, AED 20,000 win-back. New CAC = 70,000 /
210 = AED 333; reactivation cost = 20,000 / 90 = AED 222. With no
split, the range is AED 300 to AED 429 (90,000 / 210). Payback at AED
132 a month: 2.5 to 3.2 months.

## Average against marginal cost

Average CAC hides the price of the next customer. To get marginal CAC,
compare two budget levels over the same weeks and audience: extra
spend / extra new customers. Example: AED 60,000 gave 200 new, AED
90,000 gave 255; average AED 300 then AED 353; marginal 30,000 / 55 =
AED 545. Judge whether to scale on the marginal figure against the
ceiling (contribution over the accepted horizon). Fitting a curve to
plan a larger budget is in [spend for a target](spend-for-target.md).

Also compare CAC by cohort of acquisition month, not one blended
average, and watch for CAC falling because a cheap audience is
exhausted for brand-new people: the cost figure improves while volume
shrinks [judgment].

## Presenting the range

1. LTV: undiscounted and discounted, horizon, tail assumption, range.
2. CAC: media and fully loaded ([unit economics](unit-economics.md)),
   new only; reactivations on a separate line.
3. LTV / CAC and payback on the lower LTV and the upper CAC; show the
   central case beside them.
4. State the one input that would move the answer most and how it
   will be measured next.

## Probabilistic customer-base models, read 2026-12-14

For repeat buyers who can leave without telling you (a cafe, a
roastery, a salon), Fader and Hardie's BG/NBD model estimates, from
each customer's purchase count, last purchase date and age, how many
more purchases to expect and the chance the customer is still active;
the author's note shows how to fit it in a spreadsheet [S14330]. Use
it when you hold a transaction log of at least 12 months and a few
hundred repeat customers [judgment on size]. It is the wrong tool for
subscriptions with a known end date (use cohort survival) and for
one-off purchases (nothing to model).

### What the note itself says, read and run on 2026-12-14

The author's note (PDF) needs three facts per customer: x repeat
transactions in the period (0, T], the time tx of the last one, and
T, the time the customer has been observable [S19514]. Four
parameters (r, alpha, a, b) are fitted to the whole base; the note's
CDNOW example gives r 0.243, alpha 4.414, a 0.793, b 2.426 in weeks.
Its equation (3) gives the expected purchases in the next t weeks for
one customer. I coded it and ran customer 0001 (x 2, tx 30.43, T
38.86, t 39): 1.23 purchases, against the note's "1.2" [S19514].
The chance the customer is still active, from the same model, was
0.73 for that customer. Traps the note's setup implies:
- A customer with x = 0 has no recency, and the model gives chance
  active 1.0; do not report "still active" for people who never
  repeated [judgment from the formula].
- The expectation needs a above 1; a fit with a at or below 1 breaks
  the formula, so check the fitted a before forecasting.
- Time is in the unit the fit used (weeks in the note); mixing days
  and weeks gives nonsense.
- The note's data are first-time buyers of one site in one quarter;
  a base mixed from several launches violates its assumptions.

## Choosing

- Under 100 customers or under 6 months: a plain cohort table with
  the range from the file above; no model.
- Retail or food with repeat purchase, 12 months of orders: BG/NBD
  for expected purchases, times margin per order, discounted.
- Contract clients (retainers, memberships): survival by start
  month; LTV is margin times expected months.
- Always show LTV to CAC as a range; payback in months is the
  figure a client can check against cash.

## Traps

- Fitting a model to a year that included a launch discount: the
  repeat rate is inflated.
- Averaging LTV across a mix of one-off and loyal customers: report
  by segment.
- Quoting an LTV that needs a retention figure from a benchmark
  rather than the client's own cohort.
