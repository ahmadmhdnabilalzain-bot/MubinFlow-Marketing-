# Arabic check

Verdict: **passed**

## Read-back

| Size px | Words read | Ratio | Status |
| --- | --- | --- | --- |
| 56 | 4/4 | 100% | passed |
| 17 | 7/7 | 100% | passed |
| 17 | 4/4 | 100% | passed |

## Findings

None.

## Limits

- It checks letters and shaping, not meaning; the reader panel judges meaning.
- OCR can misread a clean word, so a low read-back is unsure, not failed, below 32 px.
- Images are scanned only as <img> and <svg>; CSS backgrounds are not.

Checked by automated readers: OCR, HarfBuzz shaping and page inspection.
