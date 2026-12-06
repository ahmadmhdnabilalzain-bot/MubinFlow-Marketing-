# Summer banner set (`design-deliverable`)

- Client: Daleel Home Care (fictional)
- Version: v1, 2026-12-06
- Author: `graphic-designer`
- Status: in review
- Built from: `creative-brief` v1, `paid-media-plan` v1, `copy-deliverable` v1
- Sign-off: `creative-director`, pending

Job: remarketing display banners for air-conditioning servicing in
Abu Dhabi and Al Ain; static and animated; Arabic and English. Goal:
booked jobs at no more than AED 45 each. Demand peaks April to
September; capacity limited, so the offer is "book this week".

## Sizes (confirm against the live network spec before export)

300 x 250, 728 x 90, 160 x 600, 320 x 50, 300 x 600, plus responsive
assets 1200 x 628, 1200 x 1200 and logos 1200 x 300 and 1200 x 1200
[S62]. Weight target per image ad: 150 KB or less; animated GIF up to
30 s, slower than 5 FPS [S61]. Targets for this set: GIF at most 15 s,
under 150 KB.

## Tokens

colour.navy.900 #0B3C5D; colour.sky.100 #E6F3FA; colour.amber.500
#F5A623; colour.ink #14202B; Inter 700 and 400; Arabic Cairo 700 and
400 (open licence) [S25]. Borders 1 px #C9D6DF.

## Master 300 x 250 (English)

- Frame 1 (0 to 2.5 s): navy background. Headline Inter 700 26/30 in
  white at x = 16, y = 24, width 268: "Is your AC ready for 45 C?" Image:
  technician 148 x 148 at bottom right, background removed, edge
  checked on navy.
- Frame 2 (2.5 to 5 s): "AC service from AED 190" headline 30/34 white
  with "AED 190" in amber; sub 14 px: "Same-week booking in Abu Dhabi and
  Al Ain".
- Frame 3 (5 to 8 s, hold): end card. Logo 96 px wide top-left. Button
  amber 268 x 44, text "Book on WhatsApp" Inter 700 18 in ink on
  amber (contrast 8.2:1 [S1]). Phone number below at 16 px.
- Loop: play once and stop on frame 3. Total 8 s, well under the 15 s
  target [S61].
- Static fallback: frame 3.

## 728 x 90

Single row: logo 72 px, headline "AC service from AED 190" Inter 700 24
white, button amber 150 x 40 "Book now". Animation: headline and
button swap once; hold. Only one line of text; no image.

## 160 x 600

Stacked: logo, headline in three lines at 26/30, technician 140 x 200
crop, price in amber at 36, button at bottom 136 x 44.

## 320 x 50

Logo 48 px, text "AC service AED 190" 16 bold, button 88 x 32 "Book".
Text height checked at 100%.

## Arabic set

- Face Cairo 700. Right aligned. Headline: "هل مكيّفك جاهز لدرجة 45؟"
  (Is your AC ready for 45 degrees?). Price: "صيانة المكيّف من 190 د.إ"
  (AC service from 190 AED). Button: "احجز عبر واتساب" (Book via
  WhatsApp). Arabic type set 12% larger; each banner re-composed. The
  technician image faces left in Arabic banners, a different
  photograph, not a flip, because the van carries Latin text.
- Phone number remains a left-to-right run with country code.

## Export and weight

- GIFs encoded with gifski, `--quality 80`, then size-checked against
  150 KB [S57] [S61]. If over, reduce frames or colours.
- End card also exported as PNG under 100 KB.
- Names: `dal_c0420_img_300x250_en_v1.gif` (Arabic: `..._ar_v1.gif`).

## Quality gate results

All sizes read at actual pixels; flash count zero; motion ends at 8 s;
alt text not applicable in the ad tool but supplied in the manifest.

## Open items

| Item | Owner | Due |
|------|-------|-----|
| Offer and same-week promise fit capacity | Mariam | before upload |
| Re-read the network spec; log URL, date | `graphic-designer` | upload |

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| PPC Specialist | Upload set; stop under its own rule at capacity | sign-off |
