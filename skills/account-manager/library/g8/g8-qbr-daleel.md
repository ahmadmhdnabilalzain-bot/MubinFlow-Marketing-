# Example: a QBR and a satisfaction check (Daleel Home Care)

Advice only: we hold no meetings or calls with clients; updates are written in
the client's app and email.

Invented client, invented figures. Daleel Home Care, a package client
for 14 months. Uses [QBR](qbr.md), [satisfaction](client-satisfaction.md)
and [numbers storytelling](numbers-storytelling.md); the template is
[QBR template](qbr-template.md).

## Decision list (slide one)

1. Approve AED 12,000 a month more ad spend on search for Arabic queries.
2. Choose route A or B for the spring campaign by 20 January.

## Results

Goal: 400 bookings a month. Actual: 452 in the quarter's last month,
13% over, up from 361 in its first month (then 405) (+25%). Cost per booking
fell from AED 61 to AED 52. Base: 1,218 bookings in the quarter on
AED 70,500 of spend. The headline: "Bookings rose 25% in three months
and each cost 15% less."

## Satisfaction

Five contacts answered the 0 to 10 question: 10, 9, 9, 8, 6. Promoters 3,
passives 1, detractors 1; score 40. Run `node skills/account-manager/
scripts/nps-score.mjs 10 9 9 8 6`: n=5 promoters=3 passives=1 detractors=1
score=40 (under 10 answers: read the comments, not the score). The 6
came from the finance lead: the invoice reaches them late. Action: send it
with the order confirmation; check at the next review.

## Upsell

The trigger is the result above; the proof is the booking trend; the
step is a pilot in Arabic search for 90 days with a stop rule at cost
per booking above AED 65. ([upsell](upsell-method.md))

## What the example shows

A decision list first, a base with each percentage, and a score read
with its comments, not alone.

Not legal advice.

## Choosing

- This shape fits a client with a clear numeric goal and a single
  decision-maker. For a client with no target, set one first
  (the onboarding agent's goal-and-ceiling method); a QBR without a
  goal is a report.
- Fewer than 10 survey answers: show the comments and drop the score
  as a headline. A score of 40 from five people moves with one answer.
- The upsell belongs in the QBR only when the result proves it; if the
  quarter missed, fix first and propose later.

## Traps

- Quoting the 25% without the three-month window and the 361 base.
- Letting a detractor's comment (late invoices) wait for the next
  quarter: it is the cheapest fix in the pack.
- Spend and cost per booking taken from different date ranges.

## Method check

Recompute before sending: 1,218 bookings on AED 70,500 is AED 57.9 a
booking over the quarter; the AED 52 is the last month only, so label
both with their period.
