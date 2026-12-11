# Saudi unit economics

Verified: 2026-12-11

Use when a UAE client opens a Saudi store or channel and the target,
the budget or the order promise is being carried over from the UAE.
Rules for Saudi creators, licences, language and the calendar sit in
the gcc-markets pack: [gcc-markets](../../gcc-markets/SKILL.md), its
[commerce](../../gcc-markets/saudi-commerce.md),
[calendar](../../gcc-markets/saudi-calendar.md),
[licence check](../../gcc-markets/saudi-licence-check.md) and
[language](../../gcc-markets/saudi-language.md) files. This file
rebuilds the numbers.

## Rule

A target is a result of cost lines, not a number to move across a
border. Rebuild the break-even in riyals from the Saudi price, VAT,
delivery, payment mix and refusals. A UAE target that happens to sit
near the Saudi one is not the Saudi one.

## Steps

1. **Strip VAT.** Saudi standard VAT is 15 per cent
   ([neighbouring markets](../../uae-market/SKILL.md)). Price ex VAT =
   price / 1.15.
2. **List the cost lines per placed order**: goods, packaging,
   delivery, card fee on the VAT-inclusive price, cash-on-delivery
   handling.
3. **Price the refusals.** A refused cash order costs delivery both
   ways, the handling and the share of goods that cannot be resold.
   Weight by the cash share and the refusal rate.
4. **Contribution per placed order**, weighted across card, accepted
   cash and refused cash.
5. **Break-even return** = price including VAT / contribution (the
   basis your platforms report). **Allowable cost per order** =
   contribution / 1.5 for a new market with no history.
6. **Range the orders.** Start from the UAE cost per order converted at
   the stated rate, then apply 1.5, 2.0 and 2.5 times for a cold
   market [judgment]. Orders = budget / cost. A range with its high
   cost above break-even is a range that loses money.
7. **Refuse the number that does not fit.** If the founder's order goal
   needs a cost under the UAE cost, it is not reachable at any plausible
   cost, and no guarantee is given.

## Worked example: Qamar Gifts, Saudi store (fictional)

Price SAR 260 with VAT, goods 71, packaging 9, delivery 24; 55 per cent
card at 2.2 per cent; 45 per cent cash with SAR 8 handling, 18 per cent
of cash orders refused (8.1 per cent of all orders), a refused order
costing delivery both ways, handling and half the goods.

- Price ex VAT 260 / 1.15 = SAR 226.09.
- Card order: 226.09 - 71 - 9 - 24 - 5.72 = 116.37 (weight 0.55).
- Accepted cash order: 226.09 - 104 - 8 = 114.09 (0.45 x 0.82 = 0.369).
- Refused cash order: -(48 + 8 + 35.5) = -91.5 (0.081).
- Contribution per placed order: 64.00 + 42.10 - 7.41 = SAR 98.7.
- Break-even return 260 / 98.7 = 2.63. Allowable cost 98.7 / 1.5 = SAR
  65.8. The UAE target 4.0 allows 65 an order: near, but it was set on
  UAE lines.
- UAE cost per order AED 41 x 1.0211 = SAR 41.9. At 1.5 times (62.8) SAR
  300,000 buys 4,777 orders; at 2.0 times (83.7), 3,584; at 2.5 times
  (104.7), 2,865, a cost above 98.7, so those orders lose money. Even at
  the allowable 65.8 the most is 4,559. 5,000 would need SAR 60 an order,
  1.43 times the UAE cost. No guarantee is given.

## Structure and gates

- **Separate Saudi ad account**, in riyals, on Saudi time (UTC+3). The
  Emirati account's history, pixel and audiences do not carry over.
- **Last order dates** = start of Ramadan minus delivery days minus a
  day for the moon sighting. For an expected start of 8 February: far
  cities (5 to 8 days) about 30 January; Riyadh and Jeddah (3 to 5
  days) about 2 February. Dates are estimates until announced. Switch
  off geography after its date.
- **Staged release.** About 25 to 30 per cent of the money in the first 7
  days; read cost per order against break-even; then steps of 15 to 25
  per cent. Stop-loss at the break-even cost per order (SAR 98.7) over a
  stated number of orders, with a confirmation call or message for cash
  orders before dispatch to lower refusals.
- **Creator gate.** A paid post to Saudi readers needs the licence
  checked ([licence check](../../gcc-markets/saudi-licence-check.md)).
  The Emirati creator's status does not carry over. If the licence takes
  about 30 days, it may not exist before Ramadan: plan without the
  creator and say so. Nothing is claimed as approved by a regulator.
- **Language.** Saudi readers are written to in Saudi register Arabic,
  natively, not translated from English or from Emirati dialect
  ([language](../../gcc-markets/saudi-language.md)). No promise words.
- **Reports.** Daily short in Arabic, weekly in English, with the one
  number that matters (cost per order against break-even).

## Reply for the Account Manager

Arabic text, for the client (prepared; the agent does not send):

> شكراً على التفاصيل. بعد إعادة حساب التكاليف في السعودية (ضريبة ١٥٪،
> الدفع عند الاستلام، المرتجعات)، نقطة التعادل ٢٫٦٣ وليست ٤. لا نستطيع
> ضمان ٥٠٠٠ طلب؛ المتوقع بين ٢٨٦٥ و٤٧٧٧ طلباً. نقترح حساباً سعودياً
> مستقلاً بالريال، وإطلاقاً على مراحل، وآخر موعد للطلب قبل رمضان.
> المؤثرة الإماراتية تحتاج ترخيصاً قبل أي منشور مدفوع. نحتاج قرارك
> في الترخيص وفي الإطلاق.

English text, written for the same reader, not a translation: "Rebuilt
on Saudi costs, break-even is 2.63, not the UAE 4.0. We cannot promise
5,000 orders; the range is about 2,900 to 4,800 and the top of it
needs a low cost per order. Separate Saudi account, staged release,
last order dates before Ramadan. The creator needs a licence check
before any paid post. Two decisions are yours: the creator and the
release."

## Failure modes

- Carrying the UAE target and the UAE ad account across.
- Forgetting the refused goods on gift lines that cannot be resold.
- Last order dates counted from the moon sighting, with no buffer.
- A promise word in either language.
