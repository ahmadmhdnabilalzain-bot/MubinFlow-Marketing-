# Worked example: a sale film made from a sheet

Client: Wahat Furniture (invented), a weekend sale. One locked hero
template, 432 frames (18 s at 24 fps); the price card is frames 336 to
431, 96 frames. The sheet has 30 rows, each in Arabic and English and in
9:16, 1:1 and 4:5. Method:
[batch from a template](../playbooks/batch-from-a-template.md).

## 1. Count

30 x 2 x 3 = 180 files; at 2.5 minutes a file that is 450 minutes, 7.5
hours on one suite seat. If two seats run, 3.75 hours; the seats are
asked for, not assumed.

## 2. Fields and names

Fields: sku, name_ar, name_en, price, was_price, saving (computed),
packshot_id (real), hold, ratio, language, version. Names:
`sku_lang_ratio_v01.mp4`, for example `W0412_ar_9x16_v01.mp4`.

## 3. The hold rule

Reading time = 0.3 s plus 0.3 s a word (Arabic) or 0.25 (English), plus
12 frames for a number. It is the end card, so it holds that plus 1 s (24
frames); the card is 96 frames.

- Arabic, name 4 words plus "من ٤٩٩ د.إ" (3 words) = 7 words: 0.3 + 2.1
  = 2.4 s = 58 frames, + 12 + 24 = 94. Fits, 2 frames to spare.
- Arabic, 5-word name plus 3 = 8 words: 2.7 s = 65, + 36 = 101. Over by 5.
  Not shortened to fit: the name goes to the `copywriter` for four
  words, or the template card is lengthened in a new version.
- English, 8 words: 0.3 + 2.0 = 2.3 s = 56, + 36 = 92. Fits.

## 4. Rows with faults

| Row | Fact | What happens |
|---|---|---|
| 5 | Arabic hold 101 over 96 | held; copy shortened |
| 11 | price 880, was-price 640 | data error; held |
| 19 | price 450, was 600, sheet says 40% | computed 25%; held |
| 27 | packshot is a generated image, handle bends | real packshot asked |
| 8 | price equals was-price | no saving badge |

Saving = 1 - 450 / 600 = 25 per cent, not the sheet's 40; the computed
figure is used and the reference-price evidence is asked for from the
client through `compliance`. The hero shot is for mood only; the product
is never generated.

## 5. Build and order

26 rows pass now: 26 x 6 = 156 files, 390 minutes. 4 rows held: 24 files,
60 minutes when released. Order: the rows the sale leads with, in 9:16
first (the largest audience), then 1:1 and 4:5.

## 6. Checks on every file

None sampled. Frame count 432 and rate 24 fps; size 1080 x 1920, 1080 x
1080 or 1080 x 1350; the price read back from the picture against the
sheet; the safe zone per ratio; no flash; loudness against the
platform's delivery spec; a SHA-256 manifest
and a report per file. A failed file is not shipped. Arabic lines are
`automated check`, then the `arabic-editor` and the Arabic gate (4me).

## 7. To the Director

Automating is right. Checking one in ten by eye is not a check this pack
makes: every file is read by machine, the report says what was measured
and what was not, and no person has looked at a tenth. The generated hero
is mood only. The release is the client's authorised user's.

## Choosing: why code or the suite

- **Count first**: 180 files at 2.5 minutes is 7.5 hours on one seat; two
  seats are asked for, not assumed.
- **A fixed layout with 30 rows and three shapes** is the case where a
  sheet-driven render beats hand work; a handful of rows with new footage
  would be cut in the timeline (see [code-rendered
  video](../frameworks/code-rendered-video.md)).
- **Hold a bad row, build the rest**: a price error never reaches a file.
