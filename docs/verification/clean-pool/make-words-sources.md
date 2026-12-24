# Words pages: where each thing comes from

Written 2026-12-24. No model made a picture, film or sound; no paid call.

| Page | Sources opened |
|---|---|
| one-thing, sections | copywriter `website-copy-kit`, `how-to-think` |
| first-screen, length | `headlines-hooks-ctas`, `website-copy-kit`, R19 |
| product-pages | `website-copy-kit` (cards), blacklist |
| buttons-forms, small-print | `website-system-copy`, `how-to-build` H9-H10 |
| beside-pictures | `website-system-copy` (alt text), how-to-think T5 |
| voice | `website-copy-kit` (tone by page) |
| arabic | `arabic-craft`, `web-ui-and-insurance-terms`, |
| | `machine-and-translated-arabic` |
| machine-marks | `taste/ai-tells`, `taste/slop-english`, |
| | `machine-text-marks` |
| machine-marks-arabic | `machine-made-phrasing`, `ai-tells` |
| case-words | the case files named in its table |

Packs are under `skills/copywriter`, `skills/arabic-editor`,
`skills/taste`. Title and description figures: house limits in
`docs/standards/seo-geo-bans.md` item 87.

## What was tried

- `node tools/arabic-check.mjs clean-pool/websites/words/*.md` with
  `hunspell`: first run 30 findings (quotes, one brand in Arabic letters,
  one place name); after the mends, 0.
- Not tried: the Arabic gate (4me), a second Arabic reader, any client.
  The before-and-after pieces are our own writing, not a live test.

## The fresh reader

A Sonnet 5.6 sub-agent given only the `words/` folder and one invented
business: a family date shop in Madinat Zayed (own farm, date syrup,
three box sizes, WhatsApp orders, 9 to 9, sends across the UAE). It
wrote a first screen, a product page and an order form in English and
Arabic without asking anything, marked missing facts [CLIENT] and
invented none. Its first screen:

- "Our farm's dates" / "Date boxes and date syrup from our family shop in
  Madinat Zayed; we send boxes anywhere in the UAE." / "Order on
  WhatsApp" / "Open 9 am to 9 pm".
- «تمر من مزرعتنا» / «الطلب عبر WhatsApp» / «ساعات العمل من 9 صباحًا إلى
  9 مساءً».

It reported five gaps: headline length against two examples; a masculine
Arabic button against the address rule; no "sent" wording for a WhatsApp
hand-off; [CLIENT] "never shown" against the worked pieces; no Arabic
title limits. All five mended; the reader was not run again. Its Arabic
was not run through the checker.
