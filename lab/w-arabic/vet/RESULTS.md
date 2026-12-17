# Vetting the Arabic checkers (LEDGER 4me)

Run on 17 Dec 2026 with `lab/w-arabic/vet/run.mjs` on two sets of
Modern Standard Arabic written for the job: each has about 28 known-bad
lines (a fault of one class: hamza, ta marbuta, agreement, a spoken
Gulf word, Latin punctuation) beside the same line made right, and 12
more good lines. "Caught" means the tool flagged the bad line; "false
alarm" means it flagged a good line. Set 1 was used to tune the tools
(rules off in LanguageTool, a hamzat-wasl exception in CAMeL, the
house word list). Set 2 was written afterwards and is the honest
figure. Raw output: `out-*.txt`, `scores-*.json`.

### Set 1 (used to tune)

| Tool | Caught | hamza | ta-marbuta | agreement | dialect | punct | False alarms |
| --- | --- | --- | --- | --- | --- | --- | --- |
| house rules | 10/29 | 0/7 | 0/5 | 0/6 | 5/6 | 5/5 | 0/41 |
| Hunspell (hunspell-ar) | 11/29 | 5/7 | 4/5 | 0/6 | 2/6 | 0/5 | 0/41 |
| LanguageTool (ar) | 14/29 | 6/7 | 4/5 | 2/6 | 2/6 | 0/5 | 0/41 |
| CAMeL Tools (spelling, agreement) | 16/29 | 4/7 | 4/5 | 4/6 | 4/6 | 0/5 | 0/41 |
| CAMeL dialect model | 21/29 | 6/7 | 4/5 | 4/6 | 6/6 | 1/5 | 11/41 |
| all of the above | 25/29 | 6/7 | 4/5 | 5/6 | 5/6 | 5/5 | 0/41 |

Caught by one tool only:

- house rules: 6 (dialect: أبغى أشوف الموقع الحين.; punct: أضف السجل, ثم احفظ.; punct: هل تم الحفظ?; punct: أدخل القيمة; ثم اختر حفظ.; punct: انتظر ساعة , ثم أخبرنا.; punct: اختر "حفظ" ثم اخرج.)
- Hunspell (hunspell-ar): 0
- LanguageTool (ar): 2 (hamza: انت من يختار التصميم.; agreement: الصفحات الجديدة جاهز للنشر.)
- CAMeL Tools (spelling, agreement): 3 (agreement: الرسالة الجديد وصلت إلى بريدك.; agreement: هذا السجلان مطلوبان.; agreement: أضفنا ثلاث سجلات جديدة.)

### Set 2 (held out: written after the tools were tuned)

| Tool | Caught | hamza | ta-marbuta | agreement | dialect | punct | False alarms |
| --- | --- | --- | --- | --- | --- | --- | --- |
| house rules | 7/27 | 0/6 | 0/5 | 0/6 | 3/6 | 4/4 | 0/39 |
| Hunspell (hunspell-ar) | 10/27 | 4/6 | 3/5 | 0/6 | 3/6 | 0/4 | 0/39 |
| LanguageTool (ar) | 13/27 | 4/6 | 3/5 | 3/6 | 3/6 | 0/4 | 5/39 |
| CAMeL Tools (spelling, agreement) | 12/27 | 2/6 | 3/5 | 4/6 | 3/6 | 0/4 | 2/39 |
| CAMeL dialect model | 17/27 | 3/6 | 4/5 | 4/6 | 6/6 | 0/4 | 14/39 |
| all of the above | 21/27 | 4/6 | 4/5 | 4/6 | 5/6 | 4/4 | 7/39 |

Caught by one tool only:

- house rules: 5 (dialect: وين ألقى ملف الشعار؟; punct: اكتب اسمك, ثم اضغط إرسال.; punct: ما اسم شركتك ?; punct: هناك خياران; اختر أحدهما.; punct: اضغط على "تأكيد" للمتابعة.)
- Hunspell (hunspell-ar): 0
- LanguageTool (ar): 0
- CAMeL Tools (spelling, agreement): 2 (ta-marbuta: نقدم لك خطه واضحه للحمله.; agreement: المهام الكبير تحتاج فريقا.)

## What was kept and what was dropped

- **Kept: house rules** (Latin punctuation, spoken-Arabic word list;
  `rules.ts`). Catch all Latin punctuation and most spoken words, no
  false alarm. They run with the engine's checks, so a fault goes to
  the writer before any agent reads the text.
- **Kept: LanguageTool (ar)**, local server. Only tool to catch two of
  set 1's faults; 5 false alarms in 39 good lines on set 2 (style rules
  on homophones, "darja", "worduse"). Five rules were switched off as
  wrong or only typographic; findings on Latin words are dropped.
- **Kept: CAMeL Tools**, morphology and agreement (spelling against the
  lexicon, demonstrative and adjective agreement, counted noun). Only
  tool to catch the agreement faults of a plural noun and a dual
  demonstrative; 2 false alarms on set 2 (a lexicon gap, an adjective
  after a plural noun).
- **Dropped from the default run: Hunspell (hunspell-ar).** Zero
  false alarms but it caught nothing the others did not, on both sets.
  It stays in the code (`marketingRunHunspell`) and can be switched on.
- **Dropped: CAMeL's dialect model (MADAR-26).** It finds the spoken
  words best (6/6 on set 2) but flags 11 of 41 and 14 of 39 good MSA
  lines as Gulf, Levant or Nile Basin Arabic: it was trained on
  sentences, and short clean lines read as dialect to it.

## What the tools cannot do

Together they catch 21 of 27 held-out faults with 7 false alarms in 39
good lines. They miss subject-verb agreement, many initial-hamza faults
on imperatives (the lexicon shows hamza on them wrongly) and anything of
meaning or register. That is the work of the two reviewers; the tools
are a net in front of them, and a finding is a fault the reviewers must
clear or explain line by line.
