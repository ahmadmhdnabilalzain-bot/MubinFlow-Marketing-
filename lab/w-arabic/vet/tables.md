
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
