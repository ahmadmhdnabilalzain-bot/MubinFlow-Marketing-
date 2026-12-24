# Example: a slipping plan, Lamsa Pilates Studio

Invented client for the method in
[review and refresh](../playbooks/review-refresh.md) step 4b and
[Value per remaining day](
../frameworks/decide-under-uncertainty.md). A Dubai reformer studio
is relaunching for the January resolution peak. All figures invented.

## The situation

The studio manager writes on day 17 of a 30-day plan: "we have 15
days left, what do we drop?" Four items, value in AED contribution
over the year.

| Item | Value | Banked | Effort | Spent |
|---|---|---|---|---|
| Booking-flow fix | 120,000 | 0 | 10 | 8 |
| January class-pack launch | 90,000 | 0 | 6 | 0 |
| Referral programme | 60,000 | 0 | 8 | 6 |
| Arabic landing pages | 96,000 | 36,000 | 12 | 4 |

The class pack must be live by day 9 (resolutions fade after that).
Arabic pages leak about AED 2,400 a week of enquiries while waiting.

## Step 1: read "days left"

Two fair readings: 15 days remain, or the plan is 30 days in all and
17 are spent, leaving 13. Both worked; the table uses 15 (the
manager's words), and the 13 reading is shown at the end.

## Steps 2 and 3: still to get, still to do, the rate

Apply by reading `scripts/replan.mjs plan.json`.

| Item | Value left | Days left | Per day | Wrong rate |
|---|---|---|---|---|
| Booking-flow fix | 120,000 | 2 | 60,000 | 12,000 |
| Class-pack launch | 90,000 | 6 | 15,000 | 15,000 |
| Referral programme | 60,000 | 2 | 30,000 | 7,500 |
| Arabic landing pages | 60,000 | 8 | 7,500 | 8,000 |

The wrong rate ranks Arabic pages above the referral programme,
because it counts the 4 days already spent. Those days are sunk.

## Step 4: rank, window first

Class pack first (window closes day 9). Done after the booking fix
and the referral programme it would end on day 10 and miss the
window. Then booking flow, referral, Arabic pages.

## Step 5: fill 15 days

Class pack days 0 to 6, booking flow to 8, referral to 10, Arabic
pages to 18. Overrun 3 days. Arabic pages are split: 5 days now, 3
moved. Cost of the move: 3 of 5 days of AED 2,400 a week, about
AED 1,440. On the 13-day reading the overrun is 5 days (one week),
cost AED 2,400.

## Step 6: stop rule

- Booking flow: if its remaining work passes 4 days it falls below
  the referral programme (120,000 over 30,000).
- Referral programme: past 4 days it falls below the class pack.
- Class pack: past 12 days it falls below Arabic pages.

## Step 7: the client line

"Everything but 3 days of the Arabic pages fits in 15 days. Those 3
days move to the week after the pack launch and cost about AED 1,440.
New finish date: 29 January. If the booking fix needs more than 4
more days, tell us and we reorder."
