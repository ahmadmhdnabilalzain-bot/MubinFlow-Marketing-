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

## Worked example: Rawda Sweets, Saudi store (fictional)

Price SAR 180 with VAT, goods 48, packaging 6, delivery 22; 70 per cent
card at 2.4 per cent; 30 per cent cash with SAR 6 handling, 25 per cent
of cash orders refused (7.5 per cent of all orders). Trap: the sweets
go back to stock, so a refused order costs delivery both ways and
handling only; do not charge half the goods because another client did.
Method: read what is lost on a refusal from this client's goods.

- Price ex VAT 180 / 1.15 = SAR 156.52.
- Card order: 156.52 - 48 - 6 - 22 - 4.32 = 76.20 (weight 0.70).
- Accepted cash order: 156.52 - 76 - 6 = 74.52 (0.30 x 0.75 = 0.225).
- Refused cash order: -(44 + 6) = -50 (0.075).
- Contribution per placed order: 53.34 + 16.77 - 3.75 = SAR 66.36.
- Break-even return 180 / 66.36 = 2.71. Allowable cost SAR 44.24
  (66.36 / 1.5). UAE cost per order AED 30 x 1.0211 = SAR 30.63.
- Budget SAR 150,000 at 1.5 times (45.95) buys 3,264 orders; at 2.0
  times (61.27), 2,448; at 2.5 times (76.58), 1,959, a cost above
  66.36, so those orders lose money. Even at the allowable 44.24 the
  most is 3,390. A goal of 4,000 would need SAR 37.5, 1.22 times the
  UAE cost. No guarantee is given.

## Structure and gates

- **Separate Saudi ad account**, in riyals, on Saudi time (UTC+3). The
  Emirati account's history, pixel and audiences do not carry over.
- **Last order dates** = start of the season minus delivery days minus a
  day for the moon sighting. For an expected Eid on 9 March, far
  cities (4 to 7 days) about 1 March; Riyadh and Jeddah (2 to 4
  days) about 4 March. Method: date - delivery days - 1. Dates are
  estimates until announced. Switch
  off geography after its date.
- **Staged release.** About 25 to 30 per cent of the money in the first 7
  days; read cost per order against break-even; then steps of 15 to 25
  per cent. Stop-loss at the break-even cost per order (SAR 66.36) over a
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
> الدفع عند الاستلام، المرتجعات)، نقطة التعادل ٢٫٧١ وليست الهدف
> الإماراتي. لا نستطيع ضمان ٤٠٠٠ طلب؛ المتوقع بين ٢٤٤٨ و٣٢٦٤ طلباً.
> نقترح حساباً سعودياً مستقلاً بالريال، وإطلاقاً على مراحل، وآخر موعد
> للطلب قبل العيد. نحتاج قرارك في الإطلاق.

English text, written for the same reader, not a translation: "Rebuilt
on Saudi costs, break-even is 2.71, not the UAE target. We cannot
promise 4,000 orders; the range is about 2,450 to 3,260 and the top of
it needs a low cost per order. Separate Saudi account, staged release,
last order dates before Eid. One decision is yours: the release."

## Failure modes

- Carrying the UAE target and the UAE ad account across.
- Charging goods on refusals the stock returns from, or forgetting
  them where it cannot.
- Last order dates counted from the moon sighting, with no buffer.
- A promise word in either language.
