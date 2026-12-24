# Print basics

Map: set-up below; inks and PDF flavours in [print
depth](../library/d13/print-inks-and-pdfx.md); one brand colour from
"One spot colour on three processes" and "One brand colour for vinyl";
Ramadan from "Capacity in Ramadan and Eid"; dates from "Critical path".

Verified: 2026-12-06

## When to use

Use for flyers, brochures, posters, roll-ups, signage and outdoor
artwork. Digital-only jobs skip it. Always get the printer's own spec
sheet; the numbers below are common working values, not the printer's
requirements.

## Standard set-up

1. Document at trim size plus bleed on all sides.
2. Bleed: 3 mm past trim at a UAE flyer printer [S17] [S18];
   large-format printers ask for more [S15] [S16]. Default 3 mm
   for small print and 6 mm for large format unless the printer
   says otherwise [judgment].
3. Safe margin: keep text and logos at least 5 mm inside trim [S17]
   [S18] (6 mm on a business card); much more on banners with hems [S15] [S16].
4. Colour: CMYK. UAE printers convert RGB and spot colours to CMYK
   themselves, so colours shift [S18]. Convert yourself with the
   printer's profile and check.
5. Images: 300 dpi at final size for flyers and brochures [S14]
   [S17] [S18].
6. Fonts: embed or outline all fonts [S18].
7. Export a PDF; ask which flavour. PDF/X-1a is CMYK only, no
   transparency; PDF/X-4 allows transparency and colour-managed
   data [S13]. Rule: supply the flavour the printer names [judgment].
   Decision rule: ask the printer first; when the printer is silent
   by the deadline, send CMYK PDF/X-3 from our kit, fonts embedded,
   with the printer's profile and the values on this page, and say
   so in the cover note. Send X-4 or X-1a only when the printer asks.
   Failure sign: muddy or fuzzy small text, which points to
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

- Coated offset: FOGRA39 and ISO Coated v2 are standard ISO 12647
  profiles [S6] [S7]; UAE printers state their own, so ask;
  newer jobs may use PSO Coated v3 on FOGRA51 [S7].
- Digital presses: use the printer's own profile.
- Total ink limit: keep below the profile's total area coverage (300%
  is a common ceiling for coated stock [S8]); rich black as
  60/40/40/100 is a common working value [judgment].
Ask the printer which profile before converting. If no answer comes,
use PSO Coated v3 (FOGRA51) for coated stock and PSO Uncoated v3
(FOGRA52) for uncoated, a laminated job takes the matching set, and
an unknown stock gets no conversion; total ink on unknown paper is
240 per cent. Note it.

## Worked mini-example

Sahaab A5 clinic flyer (fictional). Trim 148 x 210 mm; document 154 x
216 mm (3 mm bleed). Safe zone 5 mm: live area 138 x 200 mm. Photo 300
dpi at size = 1,748 x 2,480 px. Text black K100 for body, avoid 4-colour
black for text under 12 pt. Exported CMYK PDF/X-3 from our kit, fonts
embedded, CMYK profile as per printer. Licence number and
regulator approval line inside the safe area, 8 pt minimum.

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

## Signatures and binding

A sheet folded to 16 pages is a signature; a book is whole signatures
(8, 16 or 32 pages), so 48 pages is three 16-page signatures and 50
is a problem, because the extra pages become a loose 2-page leaf
[judgment]. Ask the printer which fold it runs.
- Binding side follows the script. Arabic books bind on the right: the
  spine sits on the right of the front cover, pages turn right to
  left, page 1 is where an English reader expects the last page. A
  bilingual book with Arabic first is bound this way and the English
  section reads from the other end, or sits in its own order, stated
  in the spec. Test on a blank dummy cut from the stock: fold it, then
  turn the pages and read the folios aloud before any file is built.
- Inner margin: add 5 to 8 mm to the inner side for a glued spine so
  text is not lost in the gutter [judgment]; sewn books need less. Add
  it on the spine edge of every page, which for Arabic is the right.
- Spread loss: an image crossing the centre of a bound spread loses a
  strip at the binding. Ask the printer for the loss; when it is not
  given, hold about 3 mm each side of the fold [judgment]. Keep faces,
  letters and prices out of that strip and extend the picture across
  it, so nothing that matters falls in the loss. Worked example:
  `../examples/brochure-24-page.md`.
- Spine width: leaves times thickness, from the printer's sample, not a
  formula. 24 leaves of 150 gsm uncoated at about 0.18 mm give about
  4.3 mm before the cover [judgment]; the printer confirms.

## Effective resolution, worked per image

Effective ppi = pixels across / inches placed across (inches = mm / 25.4).
- 1,200 px placed 105 mm wide: 105 / 25.4 = 4.13 in; 1,200 / 4.13 = 290
  ppi. Fine for uncoated.
- The same file at full bleed, 216 mm (210 trim + 6 bleed): 8.50 in;
  1,200 / 8.50 = 141 ppi. Too low: it softens, and upscaling does not
  add detail. Keep it at or under about 105 mm, or ask for the original.
- Rule: aim 300 ppi, accept 250 on uncoated stock, list any image
  under 200 ppi in the hand-off with its placed size [judgment].
Never resample up to pass preflight; preflight reads the number, the
eye reads the picture. A table of image, pixels, placed mm and ppi goes
to the job folder.

## Black and ink limits

- Body text under 12 pt is 100K only. A four-colour black needs four
  plates to sit in register, and a hairline with 0.1 mm of drift looks
  fringed. Large solids may use a rich black the printer names.
- Total ink is C+M+Y+K added up. A coated profile commonly allows
  300% [S8][S112]. Uncoated takes less ink: 280% for PSO Uncoated v3
  [S113], 300% the profile ceiling [S33600]; see print-review.md. Ask
  the printer for the figure for the stock in writing. A printer may
  cut anything above its limit, which shifts the approved colour
  [S112].
- Coated cover and uncoated inside pages need different profiles. One
  conversion for both is the common mistake.

## Foil

Foil is a separate stage after ink [S111].
- Supply the foil as its own layer, a named spot, 100% black on white
  with nothing else in the file; the print file carries no foil
  elements. Print continues beneath, because the foil is opaque.
- Limits vary by house, so ask the foil house for minimum line, minimum
  gap and minimum type size, in writing. Published figures to read
  alongside: about 0.3 mm for a line at one house, 8 pt minimum type,
  10 pt reversed, thin reverses fill in, art looks bolder on thick
  stock [S111][S116]. Arabic joins and dots are finer than Latin
  serifs, so ask for an Arabic figure; plan on about 0.3 mm and about
  10 pt or more.
- A 0.2 pt line is 0.07 mm: refuse it. Thicken the lettering to the
  house's minimum, move it to blind deboss, or print it as ink.
- Keep foil 3 mm or more clear of folds and scores; edge foil needs a
  foil-free margin, ask. Test a foil sample of the actual lettering on
  the actual stock before the run; cloth-look stock takes foil
  differently from paper.

## Spot versus CMYK

A named spot (a metallic or a premixed ink) is a separate plate and
the same recipe each time. Converting it to CMYK changes the colour
and cannot make metallic. On two papers the same ink looks different.
- Decide per paper: print the spot, or tune a CMYK recipe for that
  stock, and call neither "matched" until measured.
- Agree a tolerance in writing before the run: for example delta E
  2000 of 3 or under, measured against the approved proof on the job
  stock, or the printer's own tolerance. A screen cannot show it.
- A phone photo of a proof proves nothing: the screen is not
  calibrated, the light is not controlled, the paper is not the stock.

## One spot colour on three processes

Brand teal is a spot ink; the job also runs digital and the screen.
Do not promise one match across all three [judgment].
1. Name the master: the spot on the stock where it is printed as spot.
   Everything else is matched to a physical sample of that, not to the
   book number or to a hex.
2. Ask each printer for the spot's CMYK build on that press and stock,
   and for its gamut warning: a spot outside the CMYK gamut cannot be
   matched whatever the build. No share of Pantone colours is quoted
   here; any such ratio needs a source read that day [unverified].
3. Proof the digital run against the offset sample under the same light
   and write the measured delta E 2000 and the tolerance agreed (see
   above). Done when the proof is signed on that line.
4. Screen: give the hex as the nearest screen reference, labelled so.
5. If the spot falls outside the digital press gamut, the client picks
   in writing: shift the digital colour (one step toward the sample),
   or print the spot on all runs.

## One brand colour for vinyl

Vinyl is a coloured film, not a printed ink, and a hex does not
specify it [judgment].
1. Choose the film from the maker's range, by maker, series and colour
   number (for example a named series and a number from its chart),
   not by Pantone or hex.
2. Order a physical swatch of that film and put it beside the
   offset or screen master, in daylight and under shop light.
3. If the colour must be printed on a wrap film instead (a van wrap),
   print the spot on that film and get a printed swatch from the wrap
   printer; cut vinyl and printed wrap film will not match by number.
4. The spec carries: film maker, series, colour number, finish
   (gloss or matt), the swatch signed by the client, the hex as screen
   reference only. Done when one signed swatch governs both jobs.
5. Cast and calendered films age and shrink differently; ask the
   maker which suits the surface, and let the sign maker confirm
   [unverified].

## Capacity in Ramadan and Eid

Count capacity, not days [judgment]. A printer on shortened hours
delivers fewer press hours per working day.
1. Ask the printer in writing for Ramadan operating hours and the
   Eid closure dates. Hours that month are set by employers within
   the labour rules; read the printer's own notice [unverified].
2. Capacity per day = hours open that day divided by a normal day.
   A 6-hour day against an 8-hour day is 0.75 of a day.
3. Add up the days the job needs in normal days (press, finish, bind),
   then spread them over the real calendar at each day's capacity.
4. Eid dates are fixed by an announcement near the day; add two days
   of float after the last known date and never plan delivery to land
   in the Eid week.
5. Proof approval slows too; allow the client two working days, not one.
Worked: 7 normal days of print and bind, on days of 0.75: 7 / 0.75
is 9.3 days, so 10 working days, plus two floating. A 5-day quote
becomes about 7 by the same count.

## QR codes

Size the symbol from how far the viewer stands, not from the print
spec [S120] [S121].
1. Symbol width = viewing distance / 10 [judgment]. The divisor is a
   rule of thumb for a phone camera; no primary source gives it, so
   state it as a rule. Use a smaller factor (distance / 8) when the
   light is poor or the surface curved. Standard: ISO/IEC 18004.
2. Modules across = 17 + 4 x version (version 1 is 21, version 2 is
   25, version 7 is 45) [S121]. Module size = symbol width / modules
   across. Check it against print: at least 4 printer dots per module
   [S120] (at 300 dpi a dot is 0.085 mm, so 0.34 mm).
3. Short beats long. More characters mean a higher version, more
   modules and smaller modules at the same width. Replace a long link
   with a short redirect you control (a page path of about 20
   characters); keep the tracking in the redirect, not in the code.
4. Quiet zone: keep a clear margin on all four sides, 4 modules
   wide [unverified; the margin is required by the standard, its
   width is from ISO/IEC 18004, not read here] [S121].
5. Dark modules on a light ground, no logo, no rounded or recoloured
   modules, no distortion; error correction M by default.
6. Test: decode the file at final size and at reduced size (about
   half, as it may be seen on a screen proof). If no decoder is
   available, write "decode NOT VERIFIED" and name the tool needed
   (a decoder library or a phone scan); never claim a scan.
Worked case 1 (fictional): a Wadi Bakery poster seen from 2 m. Width
= 2000 mm / 10 = 200 mm. A 120-character link with tracking is
version 7 (45 modules): module 200 / 45 = 4.4 mm. The short redirect
of 21 characters is version 2 (25 modules): 200 / 25 = 8.0 mm, nearly
double and far safer. Ship the short one, 200 mm wide plus 4 modules
(32 mm) of quiet zone on each side.
Worked case 2 (fictional): a flyer read in the hand at 30 cm. Width
= 300 mm / 10 = 30 mm; with 25 modules that is 1.2 mm a module, well
over 4 dots at 300 dpi (0.34 mm). The long link would be 0.67 mm a
module and still print, but is a worse scan for no gain.

## Critical path by working day

Count working days, not calendar days. 16 days from a Monday on a
five-day week is 12 working days (two full weeks plus Monday and
Tuesday). If print and foil need 7 working days from an approved
proof, the proof must be approved by day 5 for delivery on day 12.

| Day | Step | Owner |
|---|---|---|
| 1-2 | Printer spec in writing; dummy; foil sample asked | Designer |
| 3 | Final files, foil layer, preflight report | Designer |
| 4 | Contract proof made and sent | Printer |
| 5 | Proof checked, signed by authorised user | Client |
| 6-12 | Print, foil, bind, deliver (7 days) | Printer |

If a step slips, cut scope before checks: drop foil to blind deboss
(shorter), print the cover foil only, or reduce pages by whole
signatures. Never cut the proof.

## Choosing

- Offset, coated, long run: printer's profile, X-1a or X-4 as named.
  Misfit: a run of 50, which goes digital.
- Digital press: the printer's profile, proof on the job stock.
  Misfit: a spot colour held to a tolerance.
- Large format: size by viewing distance. Misfit: a poster in the hand.
