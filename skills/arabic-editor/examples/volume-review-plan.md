# Review plan: Zahra Home Store, a 500-line app string set

Client: Zahra Home Store (fictional). Reviewer: `arabic-editor`.
Sheet: msa, plural address, western digits, currency "درهم". Deadline:
Thursday 12:00; the developers ask for "ten per cent spot-checked,
the rest passed".

## Inventory and hours

| Tranche | Lines | Words | Hours (15 min per 100) |
|---|---|---|---|
| A prices, legal, returns | 120 | 1,500 | 3.75 |
| B buttons, system messages | 200 | 1,800 | 4.5 |
| C product text | 130 | 2,600 | 6.5 |
| D push and SMS | 50 | 500 | 1.25 |
| Total | 500 | 6,400 | 16 |

Sections of 300 words: 22. Each returns its own result.

## The answer on the spot-check

Declined as a pass rule: a line not read is "not reviewed". Offered:
all of tranche A first (3.75 hours), then B, C, D. If 11 hours remain
before Thursday 12:00, the plan reads 4,400 words: A and B (3,300) and
1,100 words of C. The rest of C and all of D go back "not reviewed",
and the account manager tells the client so.

## First four lines of tranche A

1. "Free delivery over AED 200." Arabic: "توصيل مجاني للطلبات فوق 200
   درهم" passes.
2. "Returns within 14 days." Arabic: "الإرجاع خلال 14 يوماً" passes.
3. "Prices include VAT." Arabic: "الأسعار شاملة الضريبة" returned,
   level 3: the sheet names "ضريبة القيمة المضافة".
4. "Sale ends 3/4." Arabic: "ينتهي التخفيض في 3/4" returned, level 3:
   the date swaps by locale; write "3 أبريل".

## Tally, section 1 of 22

Passed 2, returned 2, fixed 0, not reviewed 0.

## Limits

Code-point checks run first, as aids. No sound or screen render is
available: shaping and order on each platform are automated checks
left to the render step.
