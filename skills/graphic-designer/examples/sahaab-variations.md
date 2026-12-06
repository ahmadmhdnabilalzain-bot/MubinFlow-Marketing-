# Hook test, laser consultation (`design-deliverable`)

- Client: Sahaab Skin Clinic (fictional)
- Version: v1, 2026-12-06
- Author: `graphic-designer`
- Status: in review
- Built from: `creative-brief` v1, `copy-deliverable` v1 (claims log
  v1), `paid-media-plan` v1
- Sign-off: `creative-director`, pending
- Client approval: Dr Reem (medical director), pending; the regulator
  approval reference is filed with the proof

Job: a hook test for a laser hair removal consultation ad. Client:
Sahaab Skin Clinic (regulated healthcare). Placements: feed 4:5 and
story 9:16, in Arabic and English. Goal: consultation bookings at no
more than AED 260 each.

## Constraints from the client and compliance

- Healthcare advertising needs the regulator's approval before it runs;
  before-and-after images and outcome claims are restricted; a doctor
  reviews medical content (Dr Reem signs off). Nothing here is
  approved until `compliance` confirms. No outcome claims, no
  before-and-after, no price comparisons.
- Therefore the test varies the hook, not the claim.

## Hypothesis

Changing the opening line from a service statement (A) to a question
about a common problem (B) will raise consultation bookings because
the audience is seeking solutions but not yet price-comparing. Metric:
cost per booked consultation; read after the minimum impressions
agreed with `measurement`.

## Control A: "Laser hair removal consultations in Jumeirah"

Canvas 1080 x 1350. Background cream #F6EFE8. Photo: clinic reception,
warm light, 1080 x 760 at top, no patient. Scrim none. Headline
Fraunces-style serif Latin 72/80 in deep teal #0F4C4A at y = 820, left
margin 72. Support line Inter 400 40/54 ink #1F2A2A: "Book a consultation
with a licensed doctor." Button: teal pill 560 x 112, text "Book now"
cream, Inter 600 46. Logo top-left 150 px. Legal line (regulator
approval reference supplied by Faisal after approval) Inter 400 26,
bottom, contrast ink on cream 13:1.

## Variant B: "Tired of shaving every week?"

Everything identical except the headline, set the same size and
position: "Tired of shaving every week?" and support line unchanged.
Diff check: one text layer changed (headline); no layout moves.

## Arabic versions

Face: Noto Kufi Arabic 700 for headline, IBM Plex Sans Arabic 400
for support, both under the open licence [S25]. Right aligned,
headline 84/112.
- A: "استشارات إزالة الشعر بالليزر في جميرا" (Laser hair removal
  consultations in Jumeirah).
- B: "تعبتِ من إزالة الشعر كل أسبوع؟" (Tired of removing hair every
  week? Addressed to a woman; the male-audience variant is a separate
  asset with masculine address).
- Support: "احجزي استشارتك مع طبيبة مرخّصة" (Book your consultation
  with a licensed doctor).

## Story versions 1080 x 1920

Same copy; recomposed, not stretched. Keep text and logo clear of the
overlay zones; read the live values in
`platform-specs` before export. Image fills top 55%.

## Contrast table

Teal #0F4C4A on cream #F6EFE8: 8.6:1. Ink on cream: 13.0:1. Cream on
teal button: 8.6:1. All pass [S1].

## Rights and notes

Photo: shot by the clinic, no patients, staff consent not required for
an empty room; client confirms. No AI. Fonts open licence [S25].

## Matrix

- `sah_c0310_img_4x5_en_v1.jpg` (control A, hook service)
- `sah_c0311_img_4x5_en_v1.jpg` (variant B, hook problem)
- the same for `ar`, and `9x16` story files: eight files.

## Open items

| Item | Owner | Due |
|------|-------|-----|
| Doctor review, regulator approval | Dr Reem | before hand-off |
| Minimum impressions agreed with measurement | `measurement` | upload |

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| PPC Specialist | Upload once regulator approval is on file | sign-off |
