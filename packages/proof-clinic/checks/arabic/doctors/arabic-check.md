# Arabic check

Verdict: **failed**

- 4 error finding(s)

## Read-back

| Size px | Words read | Ratio | Status |
| --- | --- | --- | --- |
| 17 | 0/3 | 0% | unsure |
| 24 | 3/3 | 100% | passed |
| 14 | 1/1 | 100% | passed |
| 14 | 1/1 | 100% | passed |
| 14 | 1/1 | 100% | passed |
| 14 | 1/1 | 100% | passed |
| 48 | 4/4 | 100% | passed |
| 24 | 14/15 | 93% | passed |
| 17 | 1/3 | 33% | unsure |
| 34 | 1/1 | 100% | passed |
| 24 | 3/3 | 100% | passed |
| 17 | 2/3 | 67% | unsure |
| 17 | 3/3 | 100% | passed |
| 14 | 3/3 | 100% | passed |
| 34 | 1/1 | 100% | passed |
| 24 | 3/3 | 100% | passed |
| 17 | 2/2 | 100% | passed |
| 17 | 4/4 | 100% | passed |
| 14 | 4/4 | 100% | passed |
| 34 | 1/1 | 100% | passed |
| 24 | 3/3 | 100% | passed |
| 17 | 3/3 | 100% | passed |
| 17 | 5/5 | 100% | passed |
| 14 | 3/3 | 100% | passed |
| 34 | 1/1 | 100% | passed |
| 24 | 3/3 | 100% | passed |
| 17 | 3/3 | 100% | passed |
| 17 | 5/5 | 100% | passed |
| 14 | 4/4 | 100% | passed |
| 48 | 2/3 | 67% | unsure |
| 17 | 1/4 | 25% | unsure |
| 17 | 0/2 | 0% | unsure |
| 24 | 3/3 | 100% | passed |
| 17 | 5/5 | 100% | passed |
| 17 | 12/12 | 100% | passed |
| 14 | 7/7 | 100% | passed |

## Findings

- **word-unread** (warn): "تخطَّ" did not read back at 17 px. `تخطَّ` at [data-ac-id="0"], line 1, offset 0, 17 px ([crop](block-0-crop-17px-word-1.png))
- **word-unread** (warn): "إلى" did not read back at 17 px. `إلى` at [data-ac-id="0"], line 1, offset 1, 17 px ([crop](block-0-crop-17px-word-2.png))
- **word-unread** (warn): "المحتوى" did not read back at 17 px. `المحتوى` at [data-ac-id="0"], line 1, offset 2, 17 px ([crop](block-0-crop-17px-word-3.png))
- **word-unread** (warn): "التي" did not read back at 24 px. `التي` at [data-ac-id="7"], line 1, offset 13, 24 px ([crop](block-7-crop-24px-word-14.png))
- **word-unread** (warn): "احجز" did not read back at 17 px. `احجز` at [data-ac-id="8"], line 1, offset 0, 17 px ([crop](block-8-crop-17px-word-1.png))
- **word-unread** (warn): "مع" did not read back at 17 px. `مع` at [data-ac-id="8"], line 1, offset 1, 17 px ([crop](block-8-crop-17px-word-2.png))
- **face-not-loaded** (error): no loaded web face draws this text (used: DejaVu Sans). `ل
` at [data-ac-id="9"], line 1, offset 9
- **word-unread** (warn): "الطبي" did not read back at 17 px. `الطبي` at [data-ac-id="11"], line 1, offset 2, 17 px ([crop](block-11-crop-17px-word-3.png))
- **face-not-loaded** (error): no loaded web face draws this text (used: DejaVu Sans). `ع
` at [data-ac-id="14"], line 1, offset 14
- **face-not-loaded** (error): no loaded web face draws this text (used: DejaVu Sans). `م
` at [data-ac-id="19"], line 1, offset 19
- **face-not-loaded** (error): no loaded web face draws this text (used: DejaVu Sans). `س
` at [data-ac-id="24"], line 1, offset 24
- **word-unread** (warn): "متى" did not read back at 48 px. `متى` at [data-ac-id="29"], line 1, offset 1, 48 px ([crop](block-29-crop-48px-word-2.png))
- **word-unread** (warn): "اختر" did not read back at 17 px. `اختر` at [data-ac-id="30"], line 1, offset 0, 17 px ([crop](block-30-crop-17px-word-1.png))
- **word-unread** (warn): "يوماً" did not read back at 17 px. `يوماً` at [data-ac-id="30"], line 1, offset 1, 17 px ([crop](block-30-crop-17px-word-2.png))
- **word-unread** (warn): "الباقي." did not read back at 17 px. `الباقي.` at [data-ac-id="30"], line 1, offset 3, 17 px ([crop](block-30-crop-17px-word-4.png))
- **word-unread** (warn): "احجز" did not read back at 17 px. `احجز` at [data-ac-id="31"], line 1, offset 0, 17 px ([crop](block-31-crop-17px-word-1.png))
- **word-unread** (warn): "موعدك" did not read back at 17 px. `موعدك` at [data-ac-id="31"], line 1, offset 1, 17 px ([crop](block-31-crop-17px-word-2.png))

## Limits

- It checks letters and shaping, not meaning; the reader panel judges meaning.
- OCR can misread a clean word, so a low read-back is unsure, not failed, below 32 px.
- Images are scanned only as <img> and <svg>; CSS backgrounds are not.

Checked by automated readers: OCR, HarfBuzz shaping and page inspection.
