# Arabic check

Verdict: **unsure**

- read-back below the line at 18, 15, 15, 15, 15 px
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
| 25 | 6/6 | 100% | passed |
| 16 | 2/2 | 100% | passed |
| 38 | 2/2 | 100% | passed |
| 15 | 0/1 | 0% | unsure |
| 15 | 0/1 | 0% | unsure |
| 15 | 0/1 | 0% | unsure |
| 15 | 0/1 | 0% | unsure |
| 25 | 1/1 | 100% | passed |
| 12 | 1/1 | 100% | passed |
| 15 | 5/5 | 100% | passed |
| 25 | 2/2 | 100% | passed |
| 12 | 1/1 | 100% | passed |
| 15 | 4/4 | 100% | passed |
| 25 | 1/1 | 100% | passed |
| 12 | 1/1 | 100% | passed |
| 15 | 5/5 | 100% | passed |
| 25 | 2/2 | 100% | passed |
| 12 | 1/1 | 100% | passed |
| 15 | 6/6 | 100% | passed |
| 25 | 2/2 | 100% | passed |
| 12 | 1/1 | 100% | passed |
| 15 | 6/6 | 100% | passed |
| 25 | 2/2 | 100% | passed |
| 12 | 1/1 | 100% | passed |
| 15 | 7/7 | 100% | passed |
| 25 | 2/2 | 100% | passed |
| 12 | 1/1 | 100% | passed |
| 15 | 4/4 | 100% | passed |
| 38 | 4/4 | 100% | passed |
| 21 | 2/2 | 100% | passed |
| 18 | 2/2 | 100% | passed |
| 18 | 5/5 | 100% | passed |
| 14 | 1/1 | 100% | passed |

## Findings

- **word-unread** (warn): "انتقل" did not read back at 18 px. `انتقل` at [data-ac-id="0"], line 1, offset 0, 18 px ([crop](block-0-crop-18px-word-1.png))
- **word-unread** (warn): "إلى" did not read back at 18 px. `إلى` at [data-ac-id="0"], line 1, offset 1, 18 px ([crop](block-0-crop-18px-word-2.png))
- **word-unread** (warn): "المحتوى" did not read back at 18 px. `المحتوى` at [data-ac-id="0"], line 1, offset 2, 18 px ([crop](block-0-crop-18px-word-3.png))
- **word-unread** (warn): "الكل" did not read back at 15 px. `الكل` at [data-ac-id="10"], line 1, offset 0, 15 px ([crop](block-10-crop-15px-word-1.png))
- **word-unread** (warn): "إسبريسو" did not read back at 15 px. `إسبريسو` at [data-ac-id="11"], line 1, offset 0, 15 px ([crop](block-11-crop-15px-word-1.png))
- **word-unread** (warn): "مفلترة" did not read back at 15 px. `مفلترة` at [data-ac-id="12"], line 1, offset 0, 15 px ([crop](block-12-crop-15px-word-1.png))
- **word-unread** (warn): "باردة" did not read back at 15 px. `باردة` at [data-ac-id="13"], line 1, offset 0, 15 px ([crop](block-13-crop-15px-word-1.png))

## Limits

- It checks letters and shaping, not meaning; the reader panel judges meaning.
- OCR can misread a clean word, so a low read-back is unsure, not failed, below 32 px.
- Images are scanned only as <img> and <svg>; CSS backgrounds are not.

Checked by automated readers: OCR, HarfBuzz shaping and page inspection.
