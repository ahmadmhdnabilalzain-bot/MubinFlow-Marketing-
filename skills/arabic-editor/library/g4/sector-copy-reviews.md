# Sector copy reviews: four invented clients

Verified: 2026-12-13

Four reviews done by [review sector copy](review-sector-copy.md). Every
business is invented. The
scan lines are from `scripts/sector-claims-scan.mjs`; the gloss is
the English the reviewer reads. The client's approver confirms each
claim; no compliance is claimed.

## 1. Safwa Finance: car financing (Islamic)

Piece, Instagram caption, product document: murabaha.

`تمويل سيارة بفائدة منخفضة ونسبة أرباح مضمونة. سندات جاهزة!`

Gloss: "Car financing at a low interest and a guaranteed profit
rate. Bonds ready!"

Scan with `--islamic` (run on the day, in rule order): line 1 L2
finance/guaranteed-return, finance/interest-islamic and
finance/sukuk-bond; 3 hits, highest level 2.

Findings:

1. `فائدة` on a murabaha: level 2; the document says profit margin.
2. `أرباح مضمونة`: level 2, an outcome claim on a return.
3. `سندات`: level 2; the line has no sukuk, and the word is wrong in
   this trade; the sentence has no meaning for the product. Remove.

Fix: `تمويل سيارة بالمرابحة بهامش ربح تنافسي. اطلب عرضك اليوم.`
Gloss: "Car financing by murabaha at a competitive profit margin. Ask
for your offer today." Choice record: used the document's contract
word; the gloss form rejected, the caption holds one line; the plain
form rejected, it drops the contract. Claim question to the client's
compliance reader.

## 2. Nabd Clinic: headache programme

Piece, reel script, a licensed clinic.

`علاج نهائي للصداع بدون آثار جانبية، سارعوا فالكمية محدودة جدًا.`

Scan (run on the day, in rule order): line 1 L2 health/health-cure,
health/health-urgency, health/health-safe; 3 hits.

Findings: a final cure (rung 4), a safety claim (rung 5), and the
urgency line the health advertising resolution names [S5908]; three
level 2 findings in one sentence.

Fix: `برنامج لعلاج الصداع بحسب تقييم الطبيب. احجز استشارتك.` Gloss:
"A headache programme per the doctor's assessment. Book your
consultation." Choice record: service line chosen; the educational
form rejected because the brief had no doctor on camera; the offer
line rejected because it had no price. Medical director confirms.

## 3. Manarah Properties: off-plan launch

Piece, bilingual landing page. English: "Off-plan launch. Escrow
account registered. Payment plan on request."

`مشاريع على الخارطة، ملكية حرة مضمونة، عائد مضمون 9%. ادفع العربون
اليوم.`

Scan (run on the day): line 1 L2 finance/guaranteed-return (`عائد
مضمون`); 1 hit. The scan misses `ملكية حرة مضمونة` and `العربون`,
which the review finds by reading.

Findings: `عائد مضمون 9%` is a claim the English does not hold
(level 2); `ملكية حرة مضمونة` states title status the English does not
(level 2); `العربون` where the English means a payment plan (level 2,
wrong meaning: `عربون` is earnest money that counts against the
price and as compensation if cancelled [S5900]); the escrow line
`حساب ضمان مسجّل` is a registration claim that needs the project
certificate [S5905] (check, not a finding).

Fix: `مشاريع على الخارطة بحساب ضمان مسجّل. اطلب جدول الدفعات.`
Gloss: "Off-plan projects with a registered escrow account. Ask for
the payment schedule." The permit number position comes from the
client's adviser [S5906].

## 4. Raseef Retail: weekend sale email

Piece, customer email, English: "Weekend sale. Up to 50% off
selected items. Offer ends 15 December. Terms apply."

`إنذار أخير! خصم حتى 50% على كل شيء، ضمان مدى الحياة، حتى نفاد
الكمية.`

Scan (run on the day, in rule order): line 1 L2
retail/lifetime-warranty, L3 retail/up-to-discount, L4 legal/warning-act;
3 hits. It misses `على كل شيء`, which the review finds against the
English.

Findings: `على كل شيء` (on everything) against "selected items"
(level 2); `ضمان مدى الحياة` has no duration or cover, and the
executive regulation names warranty details [S5911] (level 2);
`حتى 50%` is fine only where the hero item carries it (level 3
check); `إنذار` on a sale (level 4); no end date (level 3).

Fix: `تنبيه: خصم حتى 50% على منتجات مختارة حتى 15 ديسمبر. تطبق الشروط
والأحكام.` Gloss: "Reminder: up to 50% off selected items until 15
December. Terms apply." Choice record: plain formal chosen; law-style
rejected for an email; the layered form rejected, no terms page yet.

## What the four show

- The scan finds the words; the contract, the English and the
  product document find the rest.
- Three of four pieces had a claim the English did not hold; the fix
  every time was to return to the English and the document.
