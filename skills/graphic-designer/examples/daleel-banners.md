# Design deliverable (`design-deliverable`)

- Client: Daleel Home Care (fictional)
- Version: v1, 2026-12-06
- Author: `graphic-designer`
- Status: in review
- Built from: `creative-brief` v1, `creative-direction` v1,
  `brand-guidelines` v1, `copy-deliverable` v1, `paid-media-plan` v1
- Sign-off: `creative-director`, Not known: due 2026-12-08

## Summary

- Job: remarketing display banners for air-conditioning servicing in
  Abu Dhabi and Al Ain, static and animated, Arabic and English. Goal:
  booked jobs at no more than AED 45 each.
- Message and action: AC service from AED 190, same-week booking; book
  on WhatsApp.
- Register: polished; the thumb-stop device is a number (45 C, then the
  price) because the audience is price-aware home owners.

## Assets

| Asset id | File name | Media type | Ratio, size |
|----------|-----------|------------|-------------|
| D1 | dal_c0420_img_300x250_en_v1.gif | image | 300x250 |
| D1 | dal_c0420_img_728x90_en_v1.gif | image | 728x90 |
| D1 | dal_c0420_img_160x600_en_v1.gif | image | 160x600 |
| D1 | dal_c0420_img_320x50_en_v1.gif | image | 320x50 |

The same four exist with `_ar_`. An end-card PNG per size is the static
fallback.
- Format and weight: GIF, 8 seconds, played once; each under the
  network image cap in `platform-specs` (display banners) with a margin
  of about a third [judgment]; encoded with gifski.
- Languages: English and Arabic.
- Alt text: not applicable in the ad tool; the English line is "Daleel
  Home Care: AC service from AED 190, book on WhatsApp", the Arabic line
  "دليل للصيانة المنزلية: صيانة المكيّف من 190 درهماً، احجز عبر واتساب".

## Variation matrix

Not applicable: one concept across sizes; no test in this set.

## Design specification

- Canvas and grid: 300 x 250 master, 16 px margin; each aspect group has
  its own master.
- Type, English: Inter 700 26/30 headline, 14 px support, 18 px button
  label. Arabic: Cairo 700, set 12% larger.
- Colour: navy #0B3C5D, sky #E6F3FA, amber #F5A623, ink #14202B, white.
  Pairs: white on navy = 11.5:1; amber on navy = 5.7:1; ink on amber
  button = 8.2:1.
- Imagery: technician photo 148 x 148, background removed, edges checked
  on navy; the Arabic banners use a different photograph facing left
  because the van carries Latin text.
- Spacing and motion: frame 1, 0 to 2.5 s, "Is your AC ready for 45 C?";
  frame 2, 2.5 to 5 s, "AC service from AED 190"; frame 3, 5 to 8 s,
  end card with logo, amber button 268 x 44, phone number 16 px; no flash.
- Arabic: headline "هل مكيّفك جاهز لدرجة 45؟" (Is your AC ready for 45
  degrees?); price line "صيانة المكيّف من 190 د.إ"; button "احجز عبر
  واتساب" (Book via WhatsApp); phone number a left-to-right run.
- 728 x 90 is one line with logo and button; 160 x 600 stacks logo,
  headline, photo, price, button; 320 x 50 shows logo, price, button.

## Rights

- Technician photo: client shoot, consent form for the technician on
  file. Fonts: open licence [S25]. No stock, no AI output.

## Checks

- Pre-handoff checklist: passed; all sizes read at actual pixels, no
  flash, motion ends at 8 s.
- Claims cleared: claims log v1 of the `copy-deliverable` covers "from
  AED 190" and "same-week booking"; the design adds none.
- Spec pages read: network display specs read 2026-12-06 from the
  `platform-specs` display banners file; its source page URL and date
  are recorded there.

## Changelog

- v1, 2026-12-06: first version, requested by the Creative Director.

## Open items

| Item | Owner | Due |
|------|-------|-----|
| Offer and same-week promise fit capacity | Mariam, dispatch | 2026-12-08 |
| Re-read the network spec at upload | `ppc-specialist` | 2026-12-10 |

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| `ppc-specialist` | Upload; stop under its own rule at capacity | 2026-12-10 |
