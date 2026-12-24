# Worked example: Layali Fashion, day 1 of a 3-day sale

Verified: 2026-12-11

Layali Fashion (fictional) sells clothing online. Sale budget AED
150,000 a day (AED 6,250 an hour). Average order AED 220 with VAT,
contribution before advertising 40 per cent of delivered revenue, so
break-even return is 2.5. Cash on delivery is 30 per cent of orders and
10 per cent of those are refused: 3 per cent of all orders. Normal
platform-to-store ratio is 1.2. All figures are invented.

At 15:00 it is found that the tag container changed at 12:00.

| | 00:00 to 12:00 | 12:00 to 15:00 |
| --- | --- | --- |
| Spend | AED 66,000 | AED 39,375 |
| Platform purchases (value) | 1,037 (AED 228,100) | 944 (AED 207,700) |
| Store orders (value) | 864 (AED 190,100) | 390 (AED 85,800) |

## Read

- Ratio: 1,037 / 864 = 1.20 in the morning, 944 / 390 = 2.42 in the
  window. Twice normal times store orders is 2 x 1.2 x 390 = 936, near
  944: a doubled purchase event, not demand.
- Delivered return, after the 3 per cent refusals: morning 190,100 x
  0.97 / 66,000 = 2.79; window 85,800 x 0.97 / 39,375 = 2.11; day to
  date 267,600 / 105,375 = 2.54, against break-even 2.5. The window lost
  money: contribution 83,226 x 0.40 = 33,290 against spend 39,375, a
  shortfall of AED 6,085.
- Pace: 13,125 an hour in the window against 6,250, 2.1 times plan.

## Decision to the client

The owner asks for 50 per cent more on days 2 and 3 (AED 75,000 a day,
AED 150,000 in all). No. At the window's return of 2.11 each dirham
yields 2.11 x 0.40 = 0.84 of contribution, so AED 150,000 loses about
AED 23,000. Spend above the plan is the client's decision in any case.

## Pacing

- Remaining today: 150,000 - 105,375 = AED 44,625 over 9 hours is
  4,958 an hour. Morning pace was 5,500. Ceiling: the lower, about AED
  4,500 to 4,950 an hour, by daily caps on the two largest campaigns.
- Stop-loss: rolling 3-hour delivered return under 2.5 cuts to 70 per
  cent of plan (4,375 an hour); under 2.25 for 3 hours, half of plan
  (3,125) and the owner stops the worst two.
- Days 2 and 3: plan pace returns after two consecutive hours of
  ratio within 15 per cent of 1.2 on test and real orders.

## Instructions

Web team: one purchase event with a transaction identifier, tested by
16:30. Analyst: confirm on test orders, mark 12:00 to the fix as
corrupted. Campaign owners: hold targets, no edits, log changes.

## Reply to the platform representative

Decline the automated format today: signals are being repaired, a
credit is a discount, not profit. Revisit after two clean days.

## End of day

Delivered orders by hour from the store, refusal adjustment, platform
count beside the store count. Message: "No to the raise. The sale has
paid 2.54 against 2.5. We cut pace until the fix; we look at the raise again
after two
clean days."
