# Worked case: Nadra Optics, a short contact list and a part-time budget

> Part of the ads management service (LEDGER 4uo), not content creation.

Invented client. An optician with two shops in Sharjah asks for "someone
on the comments" and funds a part-time seat for its own people (our agents
still answer within 15 minutes, at any hour). It shows the method in
[contact hours](../frameworks/contact-hours-matrix-and-cover-gap.md) and
[cover budget](../frameworks/cover-budget-and-honest-figure.md).

## Which hours count

The shop reception is open Sat to Thu 10:00 to 21:00, but reception
cannot decide a health or refund case. The contact list is two people:
the manager, Sat to Wed 10:00 to 14:00 (4 hours a day, 5 days), and the
owner, who answers alerts on Thursday 10:00 to 12:00.

Hours with a name against them: 4 x 5 + 2 = 22. Off: 168 - 22 = 146,
87 per cent of the week. The shop logs 5 to 6 health-related questions
a week (eye pain after lenses, a swollen lid).

Apply by reading: `scripts/rates.mjs cover --hours 4,4,4,4,4,2,0 --events 5-6`
gives `expected: [4, 5]` (4.35 and 5.21, rounded). Written: "4 to 5
of them a week arrive with nobody on the list." The reception's 66
hours do not set this.

## The urgent route

An eye-pain message at 23:10 on Friday is a regulated health matter. It
does not wait for Saturday. The agent alerts the manager in the app and by
email at 23:14, again every 15 minutes until answered, posts the approved
holding line in the window ("a person will contact you privately by
10:00 on Saturday; if it is urgent, please call 999 or your doctor"),
and leaves the case to the manager at 10:00.

## The part-time design

Funded: 6 hours a week. Blocks: Sat to Wed 18:00 to 19:00 (the evening
peak, 5 hours) plus a 30-minute weekend check Friday 17:00. On-call
alerts for the urgent classes. The gap: Thursday 12:00 to Saturday
18:00, 54 hours with one 30-minute check, stated in hours: "nobody
reads for about 54 hours"; the holding line covers those hours inside
the window.

Handling need: 9 hours a week of reading and replies. Apply by reading:
`scripts/rates.mjs cover --hours 4,4,4,4,4,2,0 --events 5-6 --handling 9
--seat 6` gives seats 2: the funded seat of 6 hours is short by 3.

## The headline figure

Written once: "2 of your people's funded hours, with the check steps inside
them." No separate lever or price is offered. Not "2, or 2 plus
one".

## Finished output

- 22 hours on the list; 146 off, 87 per cent.
- 4 to 5 health questions a week arrive off the list.
- Urgent route: app alert and email to the manager inside 15 minutes.
- Gap: about 54 hours, holding line only.
- Headline: 2 of the client's people, checks inside.
