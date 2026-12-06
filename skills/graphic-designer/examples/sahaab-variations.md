# Design deliverable (`design-deliverable`)

- Client: Sahaab Skin Clinic (fictional)
- Version: v1, 2026-12-06
- Author: `graphic-designer`
- Status: in review
- Built from: `creative-brief` v1, `creative-direction` v1,
  `brand-guidelines` v1, `copy-deliverable` v1, `paid-media-plan` v1
- Sign-off: `creative-director`, Not known: due 2026-12-08
- Client approval: Dr Reem, medical director, Not known: due 2026-12-10,
  filed with the regulator approval reference

## Summary

- Job: hook test for a laser hair removal consultation ad, feed 4:5 and
  story 9:16, Arabic and English. Goal: consultation bookings at no more
  than AED 260 each.
- Message and action: laser hair removal consultations in Jumeirah with
  a licensed doctor; book a consultation. No outcome claims, no
  before-and-after imagery, no price comparison.
- Register: polished, because the clinic is a regulated healthcare
  facility; the thumb-stop device is a question in the first line
  (variant B) against a service statement (control A).

## Assets

| Asset id | File name | Media type | Ratio, size |
|----------|-----------|------------|-------------|
| D1 | sah_c0310_img_4x5_en_v1.jpg | image | 4x5, 1080x1350 |
| D1 | sah_c0311_img_4x5_en_v1.jpg | image | 4x5, 1080x1350 |
| D2 | sah_c0310_img_9x16_en_v1.jpg | image | 9x16, 1080x1920 |
| D2 | sah_c0311_img_9x16_en_v1.jpg | image | 9x16, 1080x1920 |

The same four files exist with `_ar_`: eight files in all.
- Format and weight: JPEG quality 88, sRGB embedded, each under 700 KB.
- Languages: English and Arabic.
- Alt text, English: "Bright clinic reception with a desk and
  seating; text asks about laser hair removal consultations."
- Alt text, Arabic: "استقبال عيادة مضيء مع مكتب ومقاعد، ونص عن
  استشارات إزالة الشعر بالليزر."

## Variation matrix

- Hypothesis: changing the opening line from a service statement (A) to
  a question about a common problem (B) will raise consultation bookings
  because the audience seeks solutions and is not yet comparing prices.
- Variants:

| Creative id | Variable | Value |
|-------------|----------|-------|
| c0310 | headline hook | service statement (control) |
| c0311 | headline hook | question about the problem |

- Metric: cost per booked consultation, read by `ppc-specialist` after
  the minimum impressions set with `measurement`.

## Design specification

- Canvas and grid: 1080 x 1350, margin 72; story 1080 x 1920 recomposed,
  text and logo clear of the platform overlay zones.
- Type, English: serif headline 72/80 teal; Inter 400 40/54 for support;
  button Inter 600 46. Arabic: Noto Kufi Arabic 700 headline 84/112 and
  IBM Plex Sans Arabic 400 support.
- Colour: cream #F6EFE8, teal #0F4C4A, ink #1F2A2A. Pairs: teal on cream
  = 8.6:1; ink on cream = 13.0:1; cream on teal button = 8.6:1.
- Imagery: clinic reception, warm light, 1080 x 760 at the top; no
  patient; story image fills the top 55%. No retouching beyond exposure.
- Spacing and motion: headline at y = 820; button 560 x 112 pill; legal
  line Inter 400 26 in the bottom zone. No motion.
- Arabic: A "استشارات إزالة الشعر بالليزر في جميرا" (Laser hair removal
  consultations in Jumeirah); B "تعبتِ من إزالة الشعر كل أسبوع؟" (Tired
  of removing hair every week? addressed to a woman; a male variant is a
  separate asset); support "احجزي استشارتك مع طبيبة مرخّصة" (Book your
  consultation with a licensed doctor).

## Rights

- Photo: shot by the clinic, empty room, no consent issue; client to
  confirm.
- Fonts: open licence [S25]. No stock, no AI output.

## Checks

- Pre-handoff checklist: passed on contrast, safe zones and diff rule
  (one text layer differs between A and B).
- Claims cleared: claims log v1 of the `copy-deliverable` has no outcome
  claim; the design adds none. The regulator approval line is added once
  the reference exists.
- Spec pages read: story and feed zones read from `platform-specs`,
  2026-12-06.

## Changelog

- v1, 2026-12-06: first version, requested by the Creative Director.

## Open items

| Item | Owner | Due |
|------|-------|-----|
| Doctor review, regulator approval | Dr Reem | 2026-12-10 |
| Minimum impressions agreed | `measurement` | 2026-12-09 |

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| `ppc-specialist` | Upload once regulator approval is on file | 2026-12-11 |
