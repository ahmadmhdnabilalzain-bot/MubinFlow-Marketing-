# Arabic check

Verdict: **failed**

- read-back failed at 39 px

## Read-back

| Size px | Words read | Ratio | Status |
| --- | --- | --- | --- |
| 20 | 0/3 | 0% | unsure |
| 25 | 3/3 | 100% | passed |
| 16 | 2/2 | 100% | passed |
| 16 | 1/1 | 100% | passed |
| 16 | 2/2 | 100% | passed |
| 20 | 4/4 | 100% | passed |
| 76 | 7/7 | 100% | passed |
| 25 | 19/19 | 100% | passed |
| 16 | 2/3 | 67% | unsure |
| 16 | 1/1 | 100% | passed |
| 16 | 2/3 | 67% | unsure |
| 16 | 2/2 | 100% | passed |
| 16 | 2/2 | 100% | passed |
| 16 | 1/1 | 100% | passed |
| 16 | 3/3 | 100% | passed |
| 16 | 6/6 | 100% | passed |
| 16 | 5/5 | 100% | passed |
| 16 | 5/5 | 100% | passed |
| 16 | 5/5 | 100% | passed |
| 16 | 7/7 | 100% | passed |
| 31 | 6/6 | 100% | passed |
| 20 | 23/23 | 100% | passed |
| 20 | 17/17 | 100% | passed |
| 31 | 5/5 | 100% | passed |
| 20 | 19/19 | 100% | passed |
| 31 | 5/5 | 100% | passed |
| 20 | 15/15 | 100% | passed |
| 39 | 0/10 | 0% | failed |
| 31 | 5/5 | 100% | passed |
| 20 | 19/19 | 100% | passed |
| 31 | 7/7 | 100% | passed |
| 20 | 21/21 | 100% | passed |
| 20 | 3/4 | 75% | unsure |
| 16 | 1/1 | 100% | passed |
| 16 | 2/2 | 100% | passed |
| 16 | 2/2 | 100% | passed |
| 16 | 2/2 | 100% | passed |
| 16 | 3/3 | 100% | passed |
| 16 | 1/1 | 100% | passed |
| 16 | 3/3 | 100% | passed |

## Findings

- **word-unread** (warn): "تخطَّ" did not read back at 20 px. `تخطَّ` at [data-ac-id="0"], line 1, offset 0, 20 px ([crop](block-0-crop-20px-word-1.png))
- **word-unread** (warn): "إلى" did not read back at 20 px. `إلى` at [data-ac-id="0"], line 1, offset 1, 20 px ([crop](block-0-crop-20px-word-2.png))
- **word-unread** (warn): "المحتوى" did not read back at 20 px. `المحتوى` at [data-ac-id="0"], line 1, offset 2, 20 px ([crop](block-0-crop-20px-word-3.png))
- **word-unread** (warn): "التجارية" did not read back at 16 px. `التجارية` at [data-ac-id="8"], line 1, offset 2, 16 px ([crop](block-8-crop-16px-word-3.png))
- **word-unread** (warn): "11" did not read back at 16 px. `11` at [data-ac-id="10"], line 1, offset 0, 16 px ([crop](block-10-crop-16px-word-1.png))
- **word-unread** (warn): "البند" did not read back at 39 px. `البند` at [data-ac-id="27"], line 1, offset 0, 39 px ([crop](block-27-crop-39px-word-1.png))
- **word-unread** (warn): "الذي" did not read back at 39 px. `الذي` at [data-ac-id="27"], line 1, offset 1, 39 px ([crop](block-27-crop-39px-word-2.png))
- **word-unread** (warn): "لم" did not read back at 39 px. `لم` at [data-ac-id="27"], line 1, offset 2, 39 px ([crop](block-27-crop-39px-word-3.png))
- **word-unread** (warn): "يناقشه" did not read back at 39 px. `يناقشه` at [data-ac-id="27"], line 1, offset 3, 39 px ([crop](block-27-crop-39px-word-4.png))
- **word-unread** (warn): "أحد" did not read back at 39 px. `أحد` at [data-ac-id="27"], line 1, offset 4, 39 px ([crop](block-27-crop-39px-word-5.png))
- **word-unread** (warn): "هو" did not read back at 39 px. `هو` at [data-ac-id="27"], line 1, offset 5, 39 px ([crop](block-27-crop-39px-word-6.png))
- **word-unread** (warn): "البند" did not read back at 39 px. `البند` at [data-ac-id="27"], line 1, offset 6, 39 px ([crop](block-27-crop-39px-word-7.png))
- **word-unread** (warn): "الذي" did not read back at 39 px. `الذي` at [data-ac-id="27"], line 1, offset 7, 39 px ([crop](block-27-crop-39px-word-8.png))
- **word-unread** (warn): "سيُتنازع" did not read back at 39 px. `سيُتنازع` at [data-ac-id="27"], line 1, offset 8, 39 px ([crop](block-27-crop-39px-word-9.png))
- **word-unread** (warn): "عليه." did not read back at 39 px. `عليه.` at [data-ac-id="27"], line 1, offset 9, 39 px ([crop](block-27-crop-39px-word-10.png))
- **word-unread** (warn): "الخمسة" did not read back at 20 px. `الخمسة` at [data-ac-id="32"], line 1, offset 1, 20 px ([crop](block-32-crop-20px-word-2.png))

## Limits

- It checks letters and shaping, not meaning; the reader panel judges meaning.
- OCR can misread a clean word, so a low read-back is unsure, not failed, below 32 px.
- Images are scanned only as <img> and <svg>; CSS backgrounds are not.

Checked by automated readers: OCR, HarfBuzz shaping and page inspection.
