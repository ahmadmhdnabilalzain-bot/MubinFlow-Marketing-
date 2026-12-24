# Worked examples: three invented UAE businesses

Verified: 2026-12-14

All three businesses and their briefs are invented for this file.
Numbers come from the scripts as run on the day.

## 1. Daleel Home Care: a service notice (formal copy)

Brief: a 150-word Arabic notice for customers of a home-care service,
formal register, address in the plural. The brand sheet gives the
visit fee as 250 dirhams. Follow
[the formal piece playbook](play-formal-copy-review.md).

Findings, in the order read:

| Draft line | Fix | Level |
| --- | --- | --- |
| `إذا لم تحضرون في الموعد` | `إذا لم تحضروا في الموعد` | 4 |
| `إن العملاء المسجلون` | `إنّ العملاء المسجلين` | 4 |
| `يستفيدون بخصم` | `يستفيدون من خصم` | 4 |
| `رسوم الزيارة 150 درهما` | `250 درهمًا` (sheet) | 3 |
| `قم بتأكيد الحجز` | `أكّد حجزك` | 5 |

Why each: a ن stays after `لم` in the first (a jussive loses it); the
second is the nominative after `إنّ` and needs the accusative; the
third is the wrong governed preposition; the fourth contradicts the
sheet and blocks release; the fifth is stiff, not wrong.

Score: `node scripts/mqm-score.mjs 150 3 4 4 4 5` returned total 8 and
53.3 per 1000 words, pass true because no limit was agreed. With a
client limit of 40 the same piece fails until the figure is fixed:
after the price is corrected, `150 4 4 4 5` is total 3 and 20 per 1000.
Hand-in states the limit used and that the piece was not
back-translated, since it holds a price.

Note: the back-translation was required for the price line only. A
second reader given only the Arabic would return "visit fee 150
dirhams", which shows the wrong figure; the check works because that
reader never sees the sheet. This case is invented, not a recorded run.

## 2. Rasid Wallet: strings and search (app)

Brief: a bill-splitting app; 40 strings in an ARB file and a feed of
merchant names. Follow
[the strings playbook](play-strings-and-print-proof.md).

Findings:

- `"unread": "{count} رسائل"` shows `1 رسائل` and `2 رسائل`. Replaced
  with the six-form plural in
  [the strings file](ui-strings-and-print-proof.md): `=0`, `one`, `two`,
  `few`, `many`, `other`. Level 4.
- `"hello": "عزيزي {name}"` addresses all users as men. Replaced with
  `مرحبًا {name}`. Level 2 by the pack's address rule.
- The screen put a left-pointing back arrow on the left in Arabic.
  Mirrored. Level 4.

Search: the merchant feed held `أبوظبي مول`, `ابوظبي مول` and `أبو ظبي
مول`. `node scripts/search-key.mjs --compact` put all three under one
key, `ابوظبيمول`, so one index entry serves the three queries; the
display text of each stays as the merchant wrote it. Without
`--compact` the spaced form stayed apart: the run showed it. The
brand name decision, `راصد` for `Rasid`, is in
[the name file](name-form-choice.md), with the not-chosen reason.

## 3. Rimal Roastery: replies and a press line (culture)

Brief: replies on Instagram for a coffee roastery with a youth voice
that the sheet allows in Gulf dialect; one press line for a launch.
Follow [the culture playbook](play-culture-and-name-check.md).

Findings:

- A follower wrote `شخبارك`. The draft reply `مرحبا بك في رمال` is an
  MSA answer to a Gulf greeting; the table gives `الحمد لله طيب،
  حياك الله` ([greetings](greetings-table.md)). Level 5; the sheet
  allowed it, so the author kept the draft and the note stayed.
- The draft joke "قهوتنا تقتل النعاس" (our coffee kills sleepiness) uses
  a violent verb. The humour check named the mechanism (exaggeration)
  and the risk; proposal `تطرد النعاس`. Level 4 for the verb; sent to
  the Gulf reader pack for fit.
- The press line named an official with `سعادة` the client had not
  supplied. Removed; the bare name stayed and the report said why
  ([titles](official-titles.md)). Level 1 until removed.
- The sheet allowed `وايد` in captions only; a draft price line used it.
  Moved to Modern Standard ([slang](slang-and-youth-arabic.md)). Level 4.

Hand-in: four findings by level, one why-not entry for the product
name, two doubts held for the Gulf reader pack.
