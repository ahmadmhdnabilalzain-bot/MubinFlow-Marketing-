# Print basics

Verified: 2026-12-06

## When to use

Use for flyers, brochures, posters, roll-ups, signage and outdoor
artwork. Digital-only jobs skip it. Always get the printer's own spec
sheet; the numbers below are common working values, not the printer's
requirements.

## Standard set-up

1. Document at trim size plus bleed on all sides.
2. Bleed: 3 mm past trim at a UAE flyer printer and a UK printer [S17]
   [S18]; US printers commonly use 0.125 in (about 3.2 mm) [S14];
   large-format printers ask for more, up to 0.25 in [S15] [S16]. Default 3 mm
   for small print and 6 mm for large format unless the printer
   says otherwise [judgment].
3. Safe margin: keep text and logos at least 5 mm inside trim [S17]
   [S18]; 0.25 in in a US guide [S14]; much more on banners with hems [S15]
   [S16].
4. Colour: CMYK. UAE printers convert RGB and spot colours to CMYK
   themselves, so colours shift [S18]. Convert yourself with the
   printer's profile and check.
5. Images: 300 dpi at final size for flyers and brochures [S14]
   [S17] [S18].
6. Fonts: embed or outline all fonts [S18].
7. Export a PDF; ask which flavour. PDF/X-1a is CMYK only, no
   transparency; PDF/X-4 allows transparency and colour-managed
   data [S13]. Choose X-4 only if the printer's RIP accepts it,
   otherwise X-1a [judgment]. Decision rule: ask the printer first;
   if no answer arrives before the deadline, send PDF/X-4 with the
   printer's profile and the values on this page, and say so in the
   cover note. Failure sign: muddy or fuzzy small text, which points to
   RGB-to-CMYK conversion or transparency flattening done by the RIP.
8. Proof: ask for a digital proof for any colour-critical brand job.

## Resolution for large format

Resolution depends on viewing distance. Practical bands from printers:
- 1 to 3 ft: 150 to 300 dpi [S15].
- 3 to 10 ft: 100 to 150 dpi [S15].
- Over 10 ft: 30 to 100 dpi [S15];
  another printer uses 75 dpi above 20 ft and 100 dpi from 5 to
  20 ft [S16]; one lists billboards at 50 to 72 [S14].
Resolution is at final size, so a 2 m wide banner at 100 dpi is 7,874 px
wide. Design at 1:10 scale at 1,000 dpi equivalent where the tool
allows, or at the printer's recommended scale.

For outdoor boards, screens and facades see the out-of-home pack
(`../out-of-home/SKILL.md`). Road-site rules (no video visible to
drivers, content guidelines, Arabic above English on shopfronts) are in
uae-media-buying `public-space-rules.md`.

## CMYK profiles

- Coated offset in Europe and the Gulf: FOGRA39 and ISO Coated v2
  [S6] [S7]; newer jobs may use PSO Coated v3 on FOGRA51 [S7].
- US web offset: SWOP2006 Coated3 v2, total ink 300% [S8].
- Digital presses: use the printer's own profile.
- Total ink limit: keep below the profile's total area coverage (300%
  for SWOP2006 [S8]); rich black as 60/40/40/100 is a common working
  value [judgment].
Ask the printer which profile before converting. If no answer comes,
use the profile for the paper type (coated or uncoated) and note it.

## Worked mini-example

Sahaab A5 clinic flyer (fictional). Trim 148 x 210 mm; document 154 x
216 mm (3 mm bleed). Safe zone 5 mm: live area 138 x 200 mm. Photo 300
dpi at size = 1,748 x 2,480 px. Text black K100 for body, avoid 4-colour
black for text under 12 pt. Exported PDF/X-4 with embedded fonts, CMYK
profile as per printer. Licence number and regulator approval line
inside the safe area, 8 pt minimum.

## Failure modes

- RGB artwork sent to the printer: dull, unpredictable colour.
- Text inside the safe margin missing on the trim; check marks and a
  physical template.
- Thin reversed text on a four-colour dark: misregistration. Use one
  or two colours behind thin reversed type.
- Bleed images not extended, leaving white slivers: extend the artwork,
  never stretch.

## If results are bad, check first

Ask what was sent: RGB or CMYK, profile, flatten, fonts embedded, bleed
present. Most print failures are file prep, not design.
