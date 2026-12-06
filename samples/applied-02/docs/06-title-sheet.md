# 06 Title sheet

```
Title sheet  Rimal Roastery  canvas 1080 x 1920, 30 fps, 450 frames
safe zone: x 65-1015, y 269-1248 (14 per cent top, 35 bottom, 6 sides)
numerals: Western in both files
fonts: IBM Plex Sans (Latin) 700/400; IBM Plex Sans Arabic 700/400
arabic size ratio: 1.10 measured (04); Arabic display pitch 1.3,
  Latin 1.1; small lines 1.32 (Arabic and Latin)
motion in: translate 40 px from the reading start (left for en, right for
  ar) plus a mask rise of one line, 9 frames, cubic-bezier(0, 0, 0.2, 1),
  opacity 0>1 over 6 frames linear; stagger 6 frames; out only for the
  numeral swap: y 0>-14 px, 6 frames, cubic-bezier(0.4, 0, 1, 1)
```

Boxes are the ink boxes measured on the lossless render (`out/measurements.json`,
`text`); x y w h from the top left. Colour on its ground, ratio measured.

| Id | Text (en) | Text (ar) | dir | In-out (frames) | Size px en/ar | Weight | Colour | Box en (x y w h) |
|---|---|---|---|---|---|---|---|---|
| T01a | Roasted | محمّصة | ltr/rtl | 0-75 | 134/147 | 700 | 1B1613 on cream | 293 430 495 102 |
| T01b | this week. | هذا الأسبوع | ltr/rtl | 0-75 | 134/147 | 700 | 9C4A1E on cream | 218 576 638 103 |
| T02 | Day | اليوم | ltr/rtl | 78-225 | 96/106 | 700 | F5EEE3 (S2), 1B1613 (S3) | 461 550 164 84 |
| T03 | 1 | 1 | ltr | 78-150 | 268 | 700 | F5EEE3 on brown | 469 700 146 187 |
| T03 | 2, 3, 4, 5 | 2, 3, 4, 5 | ltr | 150-225 | 268 | 700 | 1B1613 on orange | about 469 700 146 190 |
| T04 | Roasted in Al Quoz. | محمّصة في القوز. | ltr/rtl | 93-150 | 65/72 | 400 | F5EEE3 on brown | 263 1122 555 59 |
| T05a | At your door | على بابك | ltr/rtl | 231-300 | 110/121 | 700 | 1B1613 on cream | see measurements |
| T05b | in five days. | خلال خمسة أيام. | ltr/rtl | 237-300 | 110/121 | 700 | 1B1613 on cream | see measurements |
| T06a | رمال | رمال | rtl | 300-450 | 187 | 700 | F5EEE3 | 380 546 320 180 |
| T06b | RIMAL ROASTERY | RIMAL ROASTERY | ltr | 300-450 | 72, tracking 9 px | 700 | F5EEE3 | 177 761 722 52 |
| T07 | rimalroastery.example | same | ltr | 306-450 | 56 | 700 | 1B1613 on C8682F | pill 140 960 800 128 |
| T08a | Five days counted from roasting. | خمسة أيام من التحميص. | ltr/rtl | 312-450 | 44/48 | 400 | F5EEE3 on brown | 223 1130 635 40 |
| T08b | UAE-wide. | التوصيل لكل الإمارات. | ltr/rtl | 315-450 | 44/48 | 400 | F5EEE3 on brown | see measurements |

Arabic rows: `direction: rtl`, align centre (single centred lines on the
centre-line anchor), no letter-spacing, no italic, no faux bold, whole-line
motion. The address is a left-to-right isolate inside either file. Each row
is `person to confirm` for lettering (see 11).

Hold for all text: the text is pixel-still from its rest frame to its exit
or the cut. All boxes inside the safe zone (measured).
