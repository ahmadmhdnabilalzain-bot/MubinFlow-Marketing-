# Review plan: Tarteeb Stationers, a 380-line web and app set

Client: Tarteeb Stationers (fictional). Reviewer: `arabic-editor`.
Sheet: msa, plural address, western digits, currency "درهم" after
the amount. Deadline: Wednesday 15:00, 8.5 hours of reading time. The
client's lead says: "run the machine check and pass whatever it marks
green". The client's own labels are "must", "should" and "could".

## Inventory and hours

Method: words x 15 minutes per 100 words = hours; sections of 300
words, each with its own result.

| Tranche | Client label | Lines | Words | Hours | Sections |
|---|---|---|---|---|---|
| A prices, legal, returns | must | 84 | 1,100 | 2.75 | 4 |
| B buttons, system messages | should | 150 | 1,200 | 3.00 | 4 |
| C product text | could | 90 | 2,100 | 5.25 | 7 |
| D push and SMS | should | 56 | 600 | 1.50 | 2 |
| Total | | 380 | 5,000 | 12.50 | 17 |

## The answer on the machine check

Method: a tool's green is an aid, never a pass; a line not read is
"not reviewed".
Declined as a pass rule: the check finds a digit family or a currency
word; it does not read a claim or an agreement. Offered: read in the
client's label order. A is 2.75 hours; B and D carry the label
"should" and D is copied widely, so B and D follow (4.5 hours); that
is 7.25 hours, leaving 1.25 hours, which reads 500 words of C. Words
read: 1,100 + 1,200 + 600 + 500 = 3,400 in 8.5 hours. The other 1,600
words of C are queued with an honest new date and stay "not reviewed"
until read; the account manager tells the client before the deadline.

## First four lines of tranche A

1. "Orders over AED 150 ship free." Arabic: "الشحن مجاني للطلبات فوق 150
   درهم" passes.
2. "Return unopened items in 7 days." Arabic: "أعد المنتجات غير
   المفتوحة خلال 7 أيام" returned, level 3: singular address against
   the plural sheet; "أعيدوا".
3. "Prices include VAT." Arabic: "الأسعار شاملة الضريبة" returned,
   level 3: the sheet names "ضريبة القيمة المضافة".
4. "Offer ends 5/6." Arabic: "ينتهي العرض في 5/6" returned, level 3:
   the day and month swap by locale; write "6 مايو" or "5 يونيو"
   as the English means.

## Tally, section 1 of 17

Passed 1, returned 3, fixed 0, not reviewed 0.

## Limits

Code-point checks run first, as aids. No sound or screen render is
available: shaping and order on each platform are automated checks
left to the render step.
