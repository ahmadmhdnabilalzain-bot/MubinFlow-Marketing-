# Customer value segments and motive segments

Use when a small client asks "who are our best customers" or "which
groups should we chase". Not for survey-based STP (read
[STP](../../frameworks/stp-and-entry-points.md)).

Decision rule: rank customers by the profit they bring over a
realistic lifetime, then ask what the top group has in common.

## Lifetime value without a data team

1. Monthly margin per customer = average monthly spend x gross margin.
2. Lifetime in months = 1 / monthly churn; at 5 percent churn, 20 months
   [S6412].
3. Value = margin x lifetime; discount future months if payback is
   long. Example: AED 400 spend, 30 percent margin, 5 percent churn =
   AED 2,400 [S6412, arithmetic].
4. Always show a low, base and high with different churn, using
   [sensitivity](../../frameworks/decide-under-uncertainty.md). A value from
   under 100 customers is a guess; say so.
5. Trap: using revenue, not margin, and an average that hides a long
   tail of one-time buyers.

## RFM bands

Score customers on recency, frequency and monetary value, with bands
from business rules, such as bought in the last 90 days, 91 to 365,
and longer [S6420].
1. Three bands per measure gives 27 cells; merge to five groups:
   champions, loyal, new, at risk, lapsed.
2. Read size and value of each group; the plan targets the at-risk
   group with high past value first.
3. Done when each group has a size, a value and a next action. No
   customer is contacted by the agency; the client's consent route
   governs any message.

## Motive segments in the UAE

Segments by motive rather than nationality labels: gifting and
occasion buyers, convenience buyers, status and quality buyers, price
and value buyers, family-led buyers. Evidence for each comes from
interviews and the client's data, not from assumptions about a
group; read the segment facts and the calendar in [uae](../../uae.md).
A resident, a visitor and a tourist buy the same offer for different
reasons; give each its own message only if the cell is big enough.

## Choosing

- Simple lifetime value: fits clients with under 1,000 customers.
- RFM: fits any client with purchase dates in a sheet.
- Cohort models in PyMC-Marketing (Apache 2.0) [S6423]: fit clients
  with thousands of customers and an analyst; not run here.
- Motive segments: fit a plan needing different messages; do not fit
  a client with one product for one need.
Why not the others: a model with no data is a story.
