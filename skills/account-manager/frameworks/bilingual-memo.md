# Framework: bilingual decision memo (Arabic and English)

A one-page memo that asks a client for a decision, written in English and formal
Modern Standard Arabic with identical figures. Use for a decision, a recap of a
meeting or a change. The Arabic is drafted by the agent from the English, then
reviewed by the arabic-editor and put through the gulf-reader's attested-usage
check (`../../gulf-reader/frameworks/attested-usage.md`) before it is shown; the
agent does not release its own Arabic unreviewed. Voice notes and late-hour asks
on WhatsApp get a short written recap in this shape the next morning.

## Rules

1. One memo, one decision. Ask first; reasons after.
2. Same figures, same dates (YYYY-MM-DD and the weekday), same names in
   both languages. Arabic-Indic or Western digits: follow the client's
   usual; never mix in one memo.
3. Currency as AED or د.إ, once per memo style. VAT shown as stated.
4. Titles and honorifics as the client uses them (see
   [UAE considerations](../uae.md)).
5. Arabic reads right to left; keep numbers and Latin names inside
   the sentence order; check on a phone.
6. Decision line carries an owner and a date; deemed approval only if
   the contract says so.
7. The "If no reply" line uses the fallback the client or the contract
   has stated (for example "we will call you at 10:00"); never swap in
   our own default. With none stated, write "we will call you at
   <time> to confirm" and keep the work held.
8. Client-facing text carries no internal tags: no [judgment],
   [unverified] or reader-panel notes. Keep them in the hand-off note.
9. Send a dated PDF as the record; the chat message only points to it.

## Shape

```
Subject: Decision needed by <weekday>, <date>: <topic>
الموضوع: مطلوب قرار قبل <اليوم>، <التاريخ>: <الموضوع>

1. Decision / القرار المطلوب
2. Why now / لماذا الآن
3. Options and effect / الخيارات وأثرها (cost AED, days)
4. Our recommendation / توصيتنا
5. If no reply / في حال عدم الرد
6. Owner and date / المسؤول والموعد
```

## Worked example: Rimal Roastery, Ramadan gift box

English: "Decision needed by Thursday, 2027-01-28: approve the gift-box
photo shoot on 2027-02-01. Option A: shoot on the 8th, live 2027-02-05
(AED 4,200 extra). Option B: use library images, live 2027-02-03 (no
extra cost). We recommend A. If we hear nothing by 17:00 Thursday, we
proceed with B."

Arabic (formal, MSA):

الموضوع: مطلوب قرار قبل الخميس 2027-01-28: جلسة تصوير علبة الهدايا

الأستاذة ليال المحترمة،

نرجو التكرم باعتماد جلسة تصوير علبة الهدايا المقررة يوم 2027-02-01.

الخيار (أ): التصوير في 2027-02-01 والنشر في 2027-02-05، بتكلفة
إضافية قدرها 4,200 درهم.
الخيار (ب): استخدام صور المكتبة والنشر في 2027-02-03 دون تكلفة إضافية.

توصيتنا هي الخيار (أ). وفي حال عدم وصول ردكم قبل الساعة 17:00 من يوم
الخميس، سنمضي في الخيار (ب).

وتفضلوا بقبول فائق الاحترام والتقدير،

Checks before it goes: figures match line by line; the weekday matches the date;
the fallback is the client's own default, not ours to impose without their prior
written agreement; the attested-usage sheet for the memo is in the ticket.

## Terms and recap lines (reuse)

- Recap opener: "Thank you for your time today. We record the following
  decisions:" / "نشكركم على وقتكم اليوم، وفيما يلي القرارات المتفق عليها:"
- Open item: "Still open: <item>, owner <name>, by <date>" /
  "ما يزال معلقاً: <البند>، المسؤول <الاسم>، حتى <التاريخ>"

## Failure modes

- Figures differ between the two versions. Detect: read both against a
  single table before sending.
- Machine-literal Arabic that sounds foreign. Detect: reader-panel note.
- A deadline stated without a weekday; the weekend differs by entity
  (see [working week](../../uae-market/SKILL.md)).
