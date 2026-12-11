# Arabic check

Verdict: **unsure**

- read-back below the line at 17, 14, 14, 14, 14, 14, 14, 14, 17, 14, 48, 17 px
- 16 word(s) did not read back

## Read-back

| Size px | Words read | Ratio | Status |
| --- | --- | --- | --- |
| 17 | 0/3 | 0% | unsure |
| 24 | 3/3 | 100% | passed |
| 14 | 1/1 | 100% | passed |
| 14 | 1/1 | 100% | passed |
| 14 | 1/1 | 100% | passed |
| 14 | 1/1 | 100% | passed |
| 48 | 2/2 | 100% | passed |
| 24 | 9/9 | 100% | passed |
| 17 | 2/2 | 100% | passed |
| 24 | 2/2 | 100% | passed |
| 17 | 6/6 | 100% | passed |
| 14 | 5/6 | 83% | unsure |
| 24 | 2/2 | 100% | passed |
| 17 | 9/10 | 90% | passed |
| 14 | 5/6 | 83% | unsure |
| 24 | 2/2 | 100% | passed |
| 17 | 7/7 | 100% | passed |
| 14 | 5/6 | 83% | unsure |
| 24 | 2/2 | 100% | passed |
| 17 | 10/10 | 100% | passed |
| 14 | 5/6 | 83% | unsure |
| 24 | 2/2 | 100% | passed |
| 17 | 7/7 | 100% | passed |
| 14 | 5/6 | 83% | unsure |
| 24 | 2/2 | 100% | passed |
| 17 | 7/7 | 100% | passed |
| 14 | 5/6 | 83% | unsure |
| 24 | 2/2 | 100% | passed |
| 17 | 9/9 | 100% | passed |
| 14 | 5/6 | 83% | unsure |
| 24 | 5/5 | 100% | passed |
| 17 | 6/7 | 86% | unsure |
| 14 | 5/6 | 83% | unsure |
| 48 | 2/3 | 67% | unsure |
| 17 | 2/4 | 50% | unsure |
| 17 | 2/2 | 100% | passed |
| 24 | 3/3 | 100% | passed |
| 17 | 5/5 | 100% | passed |
| 17 | 12/12 | 100% | passed |
| 14 | 7/7 | 100% | passed |

## Findings

- **word-unread** (warn): "تخطَّ" did not read back at 17 px. `تخطَّ` at [data-ac-id="0"], line 1, offset 0, 17 px ([crop](block-0-crop-17px-word-1.png))
- **word-unread** (warn): "إلى" did not read back at 17 px. `إلى` at [data-ac-id="0"], line 1, offset 1, 17 px ([crop](block-0-crop-17px-word-2.png))
- **word-unread** (warn): "المحتوى" did not read back at 17 px. `المحتوى` at [data-ac-id="0"], line 1, offset 2, 17 px ([crop](block-0-crop-17px-word-3.png))
- **word-unread** (warn): "45" did not read back at 14 px. `45` at [data-ac-id="11"], line 1, offset 0, 14 px ([crop](block-11-crop-14px-word-1.png))
- **word-unread** (warn): "حتى" did not read back at 17 px. `حتى` at [data-ac-id="13"], line 1, offset 0, 17 px ([crop](block-13-crop-17px-word-1.png))
- **word-unread** (warn): "60" did not read back at 14 px. `60` at [data-ac-id="14"], line 1, offset 0, 14 px ([crop](block-14-crop-14px-word-1.png))
- **word-unread** (warn): "40" did not read back at 14 px. `40` at [data-ac-id="17"], line 1, offset 0, 14 px ([crop](block-17-crop-14px-word-1.png))
- **word-unread** (warn): "90" did not read back at 14 px. `90` at [data-ac-id="20"], line 1, offset 0, 14 px ([crop](block-20-crop-14px-word-1.png))
- **word-unread** (warn): "75" did not read back at 14 px. `75` at [data-ac-id="23"], line 1, offset 0, 14 px ([crop](block-23-crop-14px-word-1.png))
- **word-unread** (warn): "30" did not read back at 14 px. `30` at [data-ac-id="26"], line 1, offset 0, 14 px ([crop](block-26-crop-14px-word-1.png))
- **word-unread** (warn): "90" did not read back at 14 px. `90` at [data-ac-id="29"], line 1, offset 0, 14 px ([crop](block-29-crop-14px-word-1.png))
- **word-unread** (warn): "نفسه." did not read back at 17 px. `نفسه.` at [data-ac-id="31"], line 1, offset 6, 17 px ([crop](block-31-crop-17px-word-7.png))
- **word-unread** (warn): "30" did not read back at 14 px. `30` at [data-ac-id="32"], line 1, offset 0, 14 px ([crop](block-32-crop-14px-word-1.png))
- **word-unread** (warn): "متى" did not read back at 48 px. `متى` at [data-ac-id="33"], line 1, offset 1, 48 px ([crop](block-33-crop-48px-word-2.png))
- **word-unread** (warn): "اختر" did not read back at 17 px. `اختر` at [data-ac-id="34"], line 1, offset 0, 17 px ([crop](block-34-crop-17px-word-1.png))
- **word-unread** (warn): "يوماً" did not read back at 17 px. `يوماً` at [data-ac-id="34"], line 1, offset 1, 17 px ([crop](block-34-crop-17px-word-2.png))

## Limits

- It checks letters and shaping, not meaning; the reader panel judges meaning.
- OCR can misread a clean word, so a low read-back is unsure, not failed, below 32 px.
- Images are scanned only as <img> and <svg>; CSS backgrounds are not.

Checked by automated readers: OCR, HarfBuzz shaping and page inspection.
