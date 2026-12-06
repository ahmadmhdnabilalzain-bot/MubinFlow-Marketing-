# Design deliverable (`design-deliverable`)

- Client: Tharwa Advisory (fictional)
- Version: v1, 2026-12-06
- Author: `graphic-designer`
- Status: in review
- Built from: `creative-brief` v1, `creative-direction` v1,
  `brand-guidelines` v1, `copy-deliverable` v1
- Sign-off: `creative-director`, Not known: due 2026-12-08

## Summary

- Job: LinkedIn data graphic and a reusable stat-card template for the
  managing partner's monthly post, English with an Arabic version.
- Message and action: 3 in 5 new clients had not yet registered for
  corporate tax at first contact; read the post and book a call.
- Register: polished; the thumb-stop device is one big figure, "24 of
  40", because the audience of founders and finance managers reads
  numbers first.

## Assets

| Asset id | File name | Media type | Ratio, size |
|----------|-----------|------------|-------------|
| D1 | thw_c0530_img_4x5_en_v1.png | image | 4x5, 1080x1350 |
| D1 | thw_c0530_img_4x5_ar_v1.png | image | 4x5, 1080x1350 |
| D2 | thw_c0531_doc_a4_en_v1.pdf | document | a4, template guide |

- Format and weight: PNG, sRGB embedded, each under 500 KB; the guide
  is a PDF.
- Languages: English and Arabic.
- Alt text, English: "Bar showing 24 of 40 new clients, 60 percent, had
  not registered for corporate tax at first contact. Source: Tharwa
  intake notes."
- Alt text, Arabic: "شريط يبين أن 24 من 40 عميلاً جديداً، أي 60 في المئة،
  لم يسجلوا في ضريبة الشركات عند أول تواصل. المصدر: ملاحظات استقبال ثروة."

## Variation matrix

Not applicable: no test.

## Design specification

- Canvas and grid: 1080 x 1350, margin 80, 6 columns of 160, gutters 20.
- Type: Inter 600 eyebrow 28; headline Inter 700 72/80 white; figure
  Inter 700 240; explanation Inter 400 40/56; source line 26 px.
  Arabic: Noto Kufi Arabic, figure "24 من 40" kept as one unit.
- Colour: navy #0B2545, amber #E8A33D, white, bar remainder #5B7DB1.
  Pairs: amber on navy = 7.1:1; white on navy = 15.4:1; #5B7DB1 on navy
  = 3.7:1, above the 3:1 needed for a graphic [S1].
- Imagery: none; a bar 960 x 56 at y = 760, filled 576 px amber (60%),
  starting at zero; the bar fills from the right in Arabic.
- Spacing and motion: eyebrow y = 80, headline y = 150, figure y = 420,
  explanation below the bar, source line at y = 1240. No motion.
- Arabic: headline "3 من كل 5 عملاء جدد لم يسجلوا بعد" (3 of every 5
  new clients had not registered yet); Western digits; source line
  "المصدر: ملاحظات استقبال ثروة، يناير إلى نوفمبر 2026، العدد 40".
- Template fields: eyebrow 24 characters, headline 60 over 2 lines,
  figure 9 characters, bar value 0 to 100, labels 24 each, explanation
  90, source 80; locked grid, logo, colours, scale, bar position;
  tokens `colour.brand.navy-900`, `colour.brand.amber-500`.

## Rights

- No stock imagery. Fonts: open licence [S25]. No AI output.
- Figure: Tharwa intake notes, January to November 2026, n = 40
  (fictional); confirmed by the managing partner.

## Checks

- Pre-handoff checklist: passed; the template was tested with the
  longest Arabic strings.
- Claims cleared: claims log v1 of the `copy-deliverable` covers the
  figure and its source line; the tax-rule statement in the caption is
  dated and checked by the firm's tax lead.
- Spec pages read: LinkedIn portrait photo size read from
  `platform-specs` (organic LinkedIn), 2026-12-06.

## Changelog

- v1, 2026-12-06: first version, requested by the Creative Director.

## Open items

| Item | Owner | Due |
|------|-------|-----|
| Confirm the figure | Hessa, managing partner | 2026-12-08 |
| Dated tax-rule line for the caption | firm tax lead | 2026-12-09 |

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| `social-media-manager` | Schedule with caption and disclaimers | 2026-12-10 |
