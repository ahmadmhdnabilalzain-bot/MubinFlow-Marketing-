# Example: Hayat Clinic, one month coded

This is an invented example. Hayat Clinic is an invented dental
clinic in Abu Dhabi with 640 items in a month (comments, messages,
reviews). Run is [code and report](code-and-report-comments.md).

Code book: eight intents, topics price, wait, staff, booking, result.
Sample of 50: agreement 78 percent, kappa 0.54; confused pair
complaint / question ("why is the wait long?"). New near-miss added;
recode: kappa 0.68, passed.

Coding: complaint 21 percent (134), question 38 (243), praise 24
(154), booking intent 11 (70), other 6 (39). Spot-check of 30 per
code: 2 of 30 wrong for complaint; automation kept.
Arabic and Arabizi items: 190 of 640; two Arabizi spellings of a
rude word were not on the AutoMod-style list; added.

Four lines: median first reply 22 minutes, 90th percentile 3 hours;
81 percent closed in one reply; 70 booking intents, of which the
clinic confirmed 31 booked [measured]; most common topic wait time.
No patient names in quotes; see
[patient enquiries](../../frameworks/patient-enquiries-and-privacy.md).

Additions: 3 bank entries (wait time, first visit, insurance
question referred to person); rule change: pin opening hours.
Failure modes avoided: no score; shares have counts.

## Notes on the example

The first kappa of 0.54 failed the 0.6 rule, a near-miss was added for
the confusing pair, and the recode passed at 0.68. The spot-check kept
automation for complaints at 2 wrong of 30. Copy the sequence (sample,
kappa, fix the pair, recode, spot-check), not the figures; they belong
to an invented clinic.

## Choosing (additional)

- 640 items a month: this method. Not a keyword count.
- A figure from a sample of under 30: counts only.
