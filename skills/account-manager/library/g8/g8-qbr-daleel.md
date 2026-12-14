# Example: a QBR and a satisfaction check (Daleel Home Care)

Invented client, invented figures. Daleel Home Care, a retainer client
for 14 months. Uses [QBR](qbr.md), [satisfaction](client-satisfaction.md)
and [numbers storytelling](numbers-storytelling.md); the template is
[QBR template](qbr-template.md).

## Decision list (slide one)

1. Approve AED 12,000 a month more on search to cover Arabic queries.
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
came from the finance lead: invoices arrive late. Action: invoice on the
last working day; report at the next QBR.

## Upsell

The trigger is the result above; the proof is the booking trend; the
step is a pilot in Arabic search for 90 days with a stop rule at cost
per booking above AED 65. ([upsell](upsell-method.md))

## What the example shows

A decision list first, a base with each percentage, and a score read
with its comments, not alone.

Not legal advice.
