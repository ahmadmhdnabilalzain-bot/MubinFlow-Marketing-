# Design deliverable (`design-deliverable`)

- Client: Daleel Home Care (fictional)
- Version: v1, 2026-12-06
- Author: `graphic-designer`
- Status: signed off
- Built from: `creative-brief` v1, `creative-direction` v1,
  `brand-guidelines` v1, `copy-deliverable` v1, `paid-media-plan` v1
- Sign-off: `creative-director`, 2026-12-08
- Client approval: Not known: Khalid, owner, expected 2026-12-09
- Release: Not known: the client, after their approval,
  level 1, expected 2026-12-11

## Summary

- Job: remarketing display banners for air-conditioning servicing in
  Abu Dhabi and Al Ain, animated, Arabic and English; goal at most
  AED 45 per booked job.
- Message and action: AC service from AED 190, same-week booking; book
  on WhatsApp.
- Limits: price and same-week promise only as in the copy deliverable's
  claims log; no photo of a customer's home.
- Register: polished, because a remarketing audience already knows the
  brand and needs the offer and a clear button.
- Thumb-stop device: a number (45 C, then the price), because the
  audience is price-aware home owners.

### Choice note

- Idea: the heat is the problem and the price is the relief, so 45 C
  arrives first and the offer second.
- Routes considered: a thermometer figure with the price (built), a
  product shot of a technician at work (built), a family at home (not
  built; no photo of a customer's home).
- Pick and runner-up: the figure then the price; the technician shot
  was the runner-up, held for the larger sizes. Studied files opened:
  studied social.
- Default left: the smiling technician with a unit, struck because it
  could be any servicing firm with the logo changed.

## Attention case

The case is in the `creative-brief`; this document adds its own part.

- Case of: `creative-brief` v1.
- Copy asset whose hook is shown: `dal_c0420_ban_en_v1`.
- First frame (first two seconds): the figure 45 C fills the banner; the price
  follows at 2.5 seconds.


## Assets

| Asset id | File name | Media type | Ratio, size |
|----------|-----------|------------|-------------|
| D1 | dal_c0420_img_300x250_en_v1.mp4 | video | 300x250 |
| D1 | dal_c0420_img_728x90_en_v1.mp4 | video | 728x90 |
| D1 | dal_c0420_img_160x600_en_v1.mp4 | video | 160x600 |
| D1 | dal_c0420_img_320x50_en_v1.mp4 | video | 320x50 |
| D1 | dal_c0420_img_300x250_ar_v1.mp4 | video | 300x250 |
| D1 | dal_c0420_img_728x90_ar_v1.mp4 | video | 728x90 |
| D1 | dal_c0420_img_160x600_ar_v1.mp4 | video | 160x600 |
| D1 | dal_c0420_img_320x50_ar_v1.mp4 | video | 320x50 |

- Format and weight: MP4 at 30 fps, sRGB, 8 seconds played once; each file
  about a third under the network image cap in `platform-specs` [judgment];
  encoded with ffmpeg, frame 3 is the static fallback.
- Languages: English and Arabic.
- Alt text: Not applicable: the ad tool has no alt field; the manifest
  carries "Daleel Home Care: AC service from AED 190, book on WhatsApp"
  and "دليل للصيانة المنزلية: صيانة المكيّف من 190 درهماً، احجز عبر
  واتساب".

## Variation matrix

Not applicable: one concept across sizes; no test in this set.

## Design specification

- Canvas and grid: 300 x 250 master, 16 px margin; each aspect group has
  its own master (728 x 90, 160 x 600, 320 x 50).
- Type: English Inter 700 26/30 headline, 14 px support, 18 px button
  label. Arabic Cairo 700 (the client's brand face), sized for the pair by the
  method of the Arabic typography framework.
- Colour: navy #0B3C5D, sky #E6F3FA, amber #F5A623, ink #14202B, white.
  White on navy = 11.5:1; amber on navy = 5.7:1; ink on amber button =
  8.2:1.
- Imagery: technician photo 148 x 148, background removed, edges
  checked on navy; the Arabic banners use a different photograph facing
  left because the van carries Latin text. Edit log: background removal
  and crop.
- Spacing and motion: frame 1, 0 to 2.5 s, "Is your AC ready for 45 C?";
  frame 2, 2.5 to 5 s, "AC service from AED 190"; frame 3, 5 to 8 s,
  end card with logo, amber button 268 x 44 and phone number at 16 px;
  no flash. 728 x 90 is one line, 160 x 600 stacks, 320 x 50 is logo,
  price and button.
- Arabic: headline "هل مكيّفك جاهز لدرجة 45؟" (Is your AC ready for
  45 degrees?); price line "صيانة المكيّف من 190 د.إ"; button "احجز عبر
  واتساب" (Book via WhatsApp); the phone number is a left-to-right run;
  Western digits.

## Rights

- Photos, data and own material: technician photos for the English and the
  Arabic banners, source client shoot; licence client-owned; holder
  Daleel Home Care; limits own and paid use; date 2026-11-22; proof
  technician consent form in 01-brief.
- Stock images: Not applicable: none used.
- Fonts: Inter and Cairo, source Google Fonts; licence open licence;
  holder open to all users; limits none for commercial use [S25]; date
  2026-12-06; proof the Google Fonts licence page.
- Icons and illustrations: Not applicable: the logo is the only mark,
  supplied by the client.
- Music and footage: Not applicable: no sound, MP4 only.
- Templates: Not applicable: no template used.
- Smart-tool output: Not applicable: no AI imagery is used.

## Checks

- Pre-handoff checklist: passed; all sizes read at actual pixels, no
  flash, motion ends at 8 s.
- Claims cleared: claims log v1 of the `copy-deliverable` covers "from
  AED 190" and "same-week booking"; the design adds none.
- Spec pages read: `platform-specs` display banners file, 2026-12-06;
  live page https://support.google.com/google-ads/answer/1722096,
  2026-12-06.

## Changelog

| Version | Date | Change | Asked by |
|---------|------|--------|----------|
| v1 | 2026-12-06 | First version | `creative-director` |

## Open items

| Item | Owner | Due |
|------|-------|-----|
| Offer and same-week promise fit capacity | Mariam, dispatcher | 2026-12-08 |
| Re-read the network spec at upload | `ppc-specialist` | 2026-12-10 |

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| `ppc-specialist` | Upload to the ad account | 2026-12-10 |
