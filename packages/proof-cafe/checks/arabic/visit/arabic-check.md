# Arabic check

Verdict: **unsure**

- read-back below the line at 18, 18, 18, 14 px
- 7 word(s) did not read back

## Read-back

| Size px | Words read | Ratio | Status |
| --- | --- | --- | --- |
| 18 | 0/3 | 0% | unsure |
| 22 | 2/2 | 100% | passed |
| 18 | 1/1 | 100% | passed |
| 18 | 1/1 | 100% | passed |
| 18 | 1/1 | 100% | passed |
| 15 | 2/2 | 100% | passed |
| 78 | 2/2 | 100% | passed |
| 25 | 5/5 | 100% | passed |
| 16 | 3/3 | 100% | passed |
| 25 | 1/1 | 100% | passed |
| 18 | 11/11 | 100% | passed |
| 25 | 2/2 | 100% | passed |
| 18 | 4/4 | 100% | passed |
| 18 | 2/3 | 67% | unsure |
| 18 | 1/1 | 100% | passed |
| 18 | 2/3 | 67% | unsure |
| 25 | 2/2 | 100% | passed |
| 18 | 4/4 | 100% | passed |
| 18 | 5/5 | 100% | passed |
| 18 | 5/5 | 100% | passed |
| 14 | 6/8 | 75% | unsure |

## Findings

- **word-unread** (warn): "انتقل" did not read back at 18 px. `انتقل` at [data-ac-id="0"], line 1, offset 0, 18 px ([crop](block-0-crop-18px-word-1.png))
- **word-unread** (warn): "إلى" did not read back at 18 px. `إلى` at [data-ac-id="0"], line 1, offset 1, 18 px ([crop](block-0-crop-18px-word-2.png))
- **word-unread** (warn): "المحتوى" did not read back at 18 px. `المحتوى` at [data-ac-id="0"], line 1, offset 2, 18 px ([crop](block-0-crop-18px-word-3.png))
- **word-unread** (warn): "7:00" did not read back at 18 px. `7:00` at [data-ac-id="13"], line 1, offset 0, 18 px ([crop](block-13-crop-18px-word-1.png))
- **word-unread** (warn): "13:00" did not read back at 18 px. `13:00` at [data-ac-id="15"], line 1, offset 0, 18 px ([crop](block-15-crop-18px-word-1.png))
- **word-unread** (warn): "إمبر" did not read back at 14 px. `إمبر` at [data-ac-id="20"], line 1, offset 0, 14 px ([crop](block-20-crop-14px-word-1.png))
- **word-unread** (warn): "وغاف" did not read back at 14 px. `وغاف` at [data-ac-id="20"], line 1, offset 1, 14 px ([crop](block-20-crop-14px-word-2.png))

## Limits

- It checks letters and shaping, not meaning; the reader panel judges meaning.
- OCR can misread a clean word, so a low read-back is unsure, not failed, below 32 px.
- Images are scanned only as <img> and <svg>; CSS backgrounds are not.

Checked by automated readers: OCR, HarfBuzz shaping and page inspection.
