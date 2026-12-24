# Agency economics

Verified: 2026-12-06

Use when reading margin, the scorecard, concentration, a late payer or
a model of the agency, or when deciding hires. Do not copy a benchmark
without its definition: the sources below measure different things on
different agency sizes.

## Definitions the agency uses

- **Revenue**: fees invoiced (no VAT is charged) and excluding media paid by
  clients to platforms. Report pass-through separately.
- **Delivery margin**: (fees minus direct delivery cost) divided by
  fees, where direct cost is salaries and freelancers of people who work
  on client accounts, at loaded cost.
- **Net margin**: profit after all costs and before tax, divided by
  revenue.
- **Utilisation**: billable hours divided by available hours, by role.
- **Revenue per head**: revenue divided by full-time staff.

## What the sources say, and for whom

- Net margin, digital agencies, 2025, survey of 119 owners and managers
  (not UAE data): 13% average after tax; 19% for under 10 staff, 12%
  for 10 to 24, 9% for 25 to 49, 8% for 50 or more [S2].
- Project margin where tracked: 35% average, against 13% net [S2].
- Adviser targets, not averages: delivery margin 60% to 70% of gross
  income per project and 50% or more across the agency [S3]; a split of
  gross income of 55% people, 25% overhead and 20% profit before tax
  and bonuses [S4]. Gross income there means fees less direct costs
  such as freelancers.
- Revenue per head: no sourced figure passed the check. Method: fees
  (not pass-through) over the 12 months divided by average full-time
  equivalents, humans only; count AI agents separately. A working range
  for a UAE agency of 5 to 25 people is AED 450,000 to 800,000 a head;
  below AED 350,000 a head means overstaffing or underpricing, above
  AED 900,000 means stretched staff or heavy freelancer use. [judgment]

Net result: a small agency (under 10 people) can reasonably target 15%
to 20% net; at 25 or more, 8% to 12% is typical, and 20% is a stretch.
These are judgement calls built on the sources above. [judgment]

## Test lines and targets for this agency

- A test line is a test of the sheet, never a price input. It is measured,
  not used to set or change a price (no discount, test line or fee review
  does): the price is the owner's fixed price ([AI agency
  pricing](ai-agency-pricing.md)). A brief that gives human-hour costs
  gets the rule price and the gap recorded as evidence.
- Delivery margin test: 45% of fees; target 55%. A margin under 45%
  means the sheet missed a cost or review time is too high: fix the
  sheet or the process, never the price. [judgment]
- Net margin target: 15%; red below 8%. [judgment]
- Utilisation of billable roles: 70% to 75% target; above 85% for two
  months is a burnout and quality risk; below 60% means overcapacity.
  [judgment]
- Overhead: at or under 25% of gross income [S4].
- Partner and director time is priced in, even if unbilled; leaving it
  out flatters margin.

## Client concentration

Sources disagree: 20% or less for one client [S5], a buyer's view of 10%
or less with the top three under 25% [S6]. One practitioner says no universal
number exists and that delivery concentration matters as much as
revenue [S42]. Rule for this
agency: [judgment]

- Cap at 25% of revenue for any client; amber from 20%.
- Top three clients combined under 55%.
- A client above the cap needs a written reduction plan within 90 days
  and a fixed term with no auto-renewal (4qr).
- Also watch delivery concentration: a client using more than 25% of
  senior hours is concentrated even at a lower revenue share.

## Concentration after a win

Test every new account before the bid goes in. R is last year's fee
revenue, L the new account's annual fee, c the cap (25%).

- **Share after the win** = L / (R + L). Over c: reshape or decline.
- **Largest lot the cap allows**: L / (R + L) = c gives
  **L = c x R / (1 - c)**, which is R / 3 at 25% and R / 4 at 20%
  (amber).
- **Top three after the win**: add L to R, then add the three largest
  accounts, counting the new one if it is bigger than the smallest of
  the old three (it displaces that one). Over 55%: reshape.
- **Work concentration**: senior hours the account needs, over all
  senior hours worked after the win. Fixed capacity: new hours over
  today's total. Hired capacity: new hours over today's total plus the
  new hours. Over 25%: a delivery risk even if revenue passes.

Worked: R is AED 5.0m; top three are 1.1, 0.8 and 0.6 (22%, 16%, 12%).
A win of AED 1.8m is 1.8 over 6.8, 26.5%: over the cap. Largest lot:
5.0 over 3 is AED 1.667m; take AED 1.65m, 24.8%. Top three then are
1.65 plus 1.1 plus 0.8 over 6.65, 53.4%, under 55%. Work: 640 senior
hours used today and 190 needed is 190 over 640, 29.7%, on fixed
capacity; hire to 830 and it is 22.9%.

## Raw basis, corrected basis

When a model carries several corrections, hold two bases beside each
other. Show the raw figure, each correction on its own line with its
effect, then the corrected figure. Never replace the raw basis: the
reader must see both, and which correction moved the answer most.
Do not stack every correction first and show only the end figure.

Worked (fictional, a joinery trade client's account): raw delivery
margin 52% on AED 480,000 of fees. Correction one, director time priced
in, minus 4 points: 48%. Correction two, an unlogged rework month,
minus 3 points: 45%. Show 52%, then 48%, then 45%: the decision (keep,
re-scope by a new sheet) is read at both ends. [judgment]

## Targets, savings and a lost source

Work these in order whenever a memo sets a target or loses an income.

1. **Target and result on one base.** State the base (fees excluding
   pass-through, after director pay) and use it for both. Never join a
   corrected base to a run-rate (a corrected full-year profit over a
   one-month revenue run-rate). Done when target and result are the
   same ratio of the same two lines.
2. **A saving is not margin.** A cash saving (later payment of a
   supplier) or a cost-line saving not yet decided is shown beside the
   profit gap and is not taken off it. Only a decided, dated action
   counts: a licence dropped from a named date. Done when each saving
   is tagged "beside the gap" or "decided, dated".
3. **Cash timing uses each payee's own terms.** Media is paid on the
   supplier's dates (the platform's), not the client's; a freelancer on
   theirs; the client's terms only fund what the client owes. Done when
   each outflow carries its payee's date.
4. **A target the price rule cannot reach.** Show the gap in AED and
   leave the price. Choose scope or cost actions yourself, each with a
   date and its effect, and record them (four lines). Done when the
   remaining gap after decided actions is written.
5. **A lost source is gross profit over its full annual flow**, set
   beside agency profit, not the fee alone. Apply by reading
   `scripts/agency-sums.mjs source-loss --revenue N --gp PCT
   --profit N`. Done when the loss and its share of profit are on one
   line.

Worked (invented): a Sharjah agency, fees AED 2.4m excluding a
pass-through client's AED 1.2m media; profit AED 240,000 (10%); target
15% = AED 360,000, a gap of AED 120,000. Dividing by 3.6m including the
pass-through gives 6.7%: wrong base; both use 2.4m. A supplier moved to
quarterly payment frees AED 40,000 of cash: beside the gap, not off it.
Dropping an unused licence from 1 February 2027 saves AED 18,000 a
year: decided, dated, so the gap is AED 102,000. The price cannot move,
so cut the client's scope by a new sheet (AED 60,000 of cost out) and
record it. A hotel-group referral source brings AED 480,000 a year at
40% gross profit: loss AED 192,000, which is 80% of agency profit, not
the AED 480,000 fee and not a 10% margin point. A saving is not margin;
the referral source is the larger problem.

## Cash cost of longer terms

State which measure is meant before quoting a number.
- **Decision measure: extra funding over the standard terms.** The
  fee tied up beyond the normal terms (here net 30) is the cost to
  carry: annual fee / 12 x (d - 30) / 30, times the funding rate.
- **Second: total tied up.** The whole receivable at d days, shown
  after the extra, never in its place.

Worked (fictional): AED 840,000 a year, net 75 against net 30, funding
at 8%. Extra tied up: 70,000 a month x 45 / 30 = AED 105,000; cost
AED 8,400 a year. Total tied up: 70,000 x 75 / 30 = AED 175,000, cost
AED 14,000. The decision figure is AED 8,400. [judgment]

## When terms or data change a memo

Restate it as ranges, not one point: low and high on each input that
moved. Name the decision that survives at both ends. Refuse to sign a
point estimate when an input has moved. [judgment]

## Worked mini-example

Fictional agency: 11 staff, AED 3.0m revenue a year. Delivery cost AED
1.45m, overhead AED 0.72m, net profit AED 0.83m. Delivery margin 51.7%;
net margin 27.7% before director pay. Subtract director pay of AED 0.5m
not in costs: net 11%. The first figure flatters; use the second.

## Test the sheet, not the price

If delivery margin on an account reads under 45%, ask the Costing
Analyst whether the sheet missed a cost. The price stays the owner's fixed
price; a margin test never produces a quote.

## Failure modes

- Counting AI agents as free capacity: include licence, token and
  review time, or margin looks better than it is.
- Using a non-UAE benchmark to judge a UAE agency without adjusting for
  salary cost and client mix: say so in the scorecard.
- Targeting utilisation without quality: watch first-time approval.
