# Arabic check

Verdict: **unsure**

- read-back below the line at 20, 20, 20, 20, 20, 20, 20, 25 px
- 13 word(s) did not read back

## Read-back

| Size px | Words read | Ratio | Status |
| --- | --- | --- | --- |
| 20 | 0/3 | 0% | unsure |
| 25 | 3/3 | 100% | passed |
| 16 | 2/2 | 100% | passed |
| 16 | 1/1 | 100% | passed |
| 16 | 2/2 | 100% | passed |
| 20 | 2/2 | 100% | passed |
| 76 | 5/5 | 100% | passed |
| 25 | 9/9 | 100% | passed |
| 20 | 2/3 | 67% | unsure |
| 20 | 2/3 | 67% | unsure |
| 20 | 2/3 | 67% | unsure |
| 20 | 2/2 | 100% | passed |
| 20 | 1/2 | 50% | unsure |
| 20 | 1/2 | 50% | unsure |
| 46 | 2/2 | 100% | passed |
| 25 | 13/13 | 100% | passed |
| 16 | 2/2 | 100% | passed |
| 20 | 3/3 | 100% | passed |
| 20 | 3/3 | 100% | passed |
| 20 | 4/4 | 100% | passed |
| 20 | 4/4 | 100% | passed |
| 46 | 2/2 | 100% | passed |
| 25 | 15/15 | 100% | passed |
| 16 | 2/2 | 100% | passed |
| 20 | 4/4 | 100% | passed |
| 20 | 2/3 | 67% | unsure |
| 20 | 4/4 | 100% | passed |
| 20 | 4/4 | 100% | passed |
| 46 | 2/2 | 100% | passed |
| 25 | 12/12 | 100% | passed |
| 16 | 2/2 | 100% | passed |
| 20 | 6/6 | 100% | passed |
| 20 | 2/2 | 100% | passed |
| 20 | 3/3 | 100% | passed |
| 20 | 4/4 | 100% | passed |
| 46 | 1/1 | 100% | passed |
| 25 | 6/10 | 60% | unsure |
| 16 | 2/2 | 100% | passed |
| 20 | 2/2 | 100% | passed |
| 20 | 2/2 | 100% | passed |

## Findings

- **word-unread** (warn): "تخطَّ" did not read back at 20 px. `تخطَّ` at [data-ac-id="0"], line 1, offset 0, 20 px ([crop](block-0-crop-20px-word-1.png))
- **word-unread** (warn): "إلى" did not read back at 20 px. `إلى` at [data-ac-id="0"], line 1, offset 1, 20 px ([crop](block-0-crop-20px-word-2.png))
- **word-unread** (warn): "المحتوى" did not read back at 20 px. `المحتوى` at [data-ac-id="0"], line 1, offset 2, 20 px ([crop](block-0-crop-20px-word-3.png))
- **word-unread** (warn): "01" did not read back at 20 px. `01` at [data-ac-id="8"], line 1, offset 0, 20 px ([crop](block-8-crop-20px-word-1.png))
- **word-unread** (warn): "02" did not read back at 20 px. `02` at [data-ac-id="9"], line 1, offset 0, 20 px ([crop](block-9-crop-20px-word-1.png))
- **word-unread** (warn): "03" did not read back at 20 px. `03` at [data-ac-id="10"], line 1, offset 0, 20 px ([crop](block-10-crop-20px-word-1.png))
- **word-unread** (warn): "05" did not read back at 20 px. `05` at [data-ac-id="12"], line 1, offset 0, 20 px ([crop](block-12-crop-20px-word-1.png))
- **word-unread** (warn): "06" did not read back at 20 px. `06` at [data-ac-id="13"], line 1, offset 0, 20 px ([crop](block-13-crop-20px-word-1.png))
- **word-unread** (warn): "التحكيم" did not read back at 20 px. `التحكيم` at [data-ac-id="25"], line 1, offset 0, 20 px ([crop](block-25-crop-20px-word-1.png))
- **word-unread** (warn): "نقود" did not read back at 25 px. `نقود` at [data-ac-id="36"], line 1, offset 0, 25 px ([crop](block-36-crop-25px-word-1.png))
- **word-unread** (warn): "التدقيق" did not read back at 25 px. `التدقيق` at [data-ac-id="36"], line 1, offset 1, 25 px ([crop](block-36-crop-25px-word-2.png))
- **word-unread** (warn): "والصياغة" did not read back at 25 px. `والصياغة` at [data-ac-id="36"], line 1, offset 2, 25 px ([crop](block-36-crop-25px-word-3.png))
- **word-unread** (warn): "فيُسعَّر" did not read back at 25 px. `فيُسعَّر` at [data-ac-id="36"], line 1, offset 4, 25 px ([crop](block-36-crop-25px-word-5.png))

## Limits

- It checks letters and shaping, not meaning; the reader panel judges meaning.
- OCR can misread a clean word, so a low read-back is unsure, not failed, below 32 px.
- Images are scanned only as <img> and <svg>; CSS backgrounds are not.

Checked by automated readers: OCR, HarfBuzz shaping and page inspection.
