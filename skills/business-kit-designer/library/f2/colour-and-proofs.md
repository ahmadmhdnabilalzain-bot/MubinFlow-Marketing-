# Framework: colour matching, spot inks and proofing

Verified: 2026-12-13

## When to use

Use it when a brand colour must match across card, letterhead, folder,
sign, uniform and screen; when a printer asks "which profile, which
proof"; and when a client says "the red looks different". It extends
the colour step of [hand off to print](../../playbooks/hand-off-to-print.md).

## The profile rule

A print condition is a measured thing: FOGRA39, FOGRA51 and FOGRA52 are
characterisations; ISO Coated v2, PSO Coated v3 and PSO Uncoated v3 are
the profiles built on them [S5205]. FOGRA51 is sheet-fed offset on
paper type PS 1 (premium coated); FOGRA52 is uncoated with brighteners
[S5204]; FOGRA51 is the first printing condition of ISO 12647-2:2013
[S5203]. The standard itself is paid and was not opened [unverified].
Rule: use the profile the printer names, in writing.
Starting point when none is named: FOGRA51 (PSO Coated v3) for coated,
FOGRA52 (PSO Uncoated v3) for uncoated; if the printer's own page names
ISO Coated v2, use FOGRA39 [S5205].
When to depart: a digital press or a laminate changes the condition;
FOGRA49 and FOGRA50 (FOGRA39 base) and FOGRA56 and FOGRA57 (PSO
Coated v3 base) describe sheet-fed offset with matt or gloss laminate
[S5204][S40603]. A web or newsprint job has its own profile.
Trap: converting twice. Convert once, in one place, with the named
profile, and keep the brand values beside the converted ones.
Laminated, uncoated, unknown stock and the FOGRA rows: see [print
condition data sets](print-condition-data-sets.md).

## Total ink (TAC) and rich black

Total area coverage is the sum of C, M, Y and K at one point. Printers
set a limit; ask for it. ISO Coated v2 allows 330 per cent, newspaper
profiles go down to 220 [S5205], and ECI offers a coated profile limited
to 300 per cent for its flexibility across sheet-fed and web presses
[S5203]. The printer's figure wins. Without one: 300 per cent coated,
280 uncoated (PSO Uncoated v3), 240 when the paper is unknown
[judgment]. Rich black for big black
areas (a background, a large panel) mixes the colours under K: for
example 60 / 40 / 40 / 100 gives 240 per cent [judgment]. Trap: type
and thin Arabic strokes in four-colour black misregister and look
blurred; set them in K 100 only. Never leave 100 / 100 / 100 / 100: 400
per cent will set off (smear) on the press.
Run here (13 Dec 2026, Ghostscript 10.02): a test PDF with a CMYK
panel of 80 / 70 / 70 / 90 and a 100 / 100 / 100 / 100 square gave,
through `gs -q -o - -sDEVICE=ink_cov file.pdf`, average coverage
81.3, 71.8, 71.8 and 90.8 per cent of the page; the average hides the
peak. The peak came from a raster: `gs -q -o t.tif -r72
-sDEVICE=tiff32nc file.pdf`, then the largest sum of the four channels
of any pixel (Python with Pillow), which returned 400.0. Check the
peak against the printer's limit: `print-checks.mjs tac 80 70 70 90`
gives 310, over 300 by 10. See [the script](../../scripts/print-checks.mjs).

## Spot colours

A spot ink is a premixed ink on its own plate (Pantone Matching
System, PMS). Rule: use a spot when one brand colour must be exact on a
long offset run, or the colour is outside CMYK gamut (a bright orange,
a fluorescent, a metallic). Starting point: the logo's brand colour is
a spot on offset stationery; the picture and secondary colours stay
CMYK. Cost: a plate and ink per spot, and a second wash-up.
When to depart: a job on a digital press has no spot ink: the press
simulates it by a CMYK mix; ask the printer to print a swatch of the
spot and approve the swatch, not the number. A small run over several
pieces: CMYK for all so the pieces match each other, even if all are
a little off the Pantone.
Trap: a Pantone number shown on screen is a simulation. A PMS colour
converted to CMYK may leave its gamut and go dull; the brand guide
should list the CMYK build, the spot, and the screen value separately.
Spot on uncoated stock prints duller than the "C" (coated) swatch;
name the swatch book (coated, uncoated) in the spec.

## Measuring a match

A match is a number: the colour difference, delta E, between the
printed colour and a reference, read with a spectrophotometer. ISO
12647-7 and the Fogra Media Wedge CMYK V3.0 define proof checks; the
wedge goes on every contract proof (see [data sets](
print-condition-data-sets.md), "Proof control strip") [S40605]; the
standard was not opened here [unverified]. Starting point for a brand
colour: delta E 2000 of 3 or less against the swatch is a close match
to most eyes; 5 or more reads as a different colour [judgment]. A
printer reads it; the client asks for the reading and we compare it.
Light matters: judge under a standard daylight (5000 K, D50) booth, not
a window or an office tube [judgment: ISO 3664, not opened].
Paid items: a spectrophotometer, a Pantone swatch book, the ISO
standards and a D50 booth are paid; each is marked "needs the owner" and
nothing is bought; the printer's readings and swatches stand in.
Trap: a colour looks right on one monitor, wrong on another. Never
approve colour from a screen; approve a print.

## Proof types, cheapest to dearest

1. Soft proof (screen with profile): checks layout and separations. Not
   contractual; a screen cannot show paper white or dot gain.
2. Digital contract proof: inkjet on proofing paper, with the profile,
   a colour bar and the file name. Starting point for a normal run: the
   printer supplies it; the client signs it. It shows the profile's
   colour, not the press's day-to-day drift.
3. Wet proof or press proof: made on the press, on the real stock. Needed
   when a spot colour, a laminate or an uncoated sheet makes the
   digital proof unreliable; the cost is a set of plates and press time.
4. Press check ("press pass"): a person attends the press for the first
   sheet and signs it. Needed for a large run or a brand-critical
   colour; in the UAE the client or an authorised person attends; the
   agency sends none (see hand-off, item 9).
5. First-sheet digital print as a proof of an offset job: a quick
   check of layout and fold; not a colour proof.
Rule: one proof for layout, one for colour, and the colour proof on the
real stock or the profile for it.
Trap: a contract proof on glossy paper approved for an uncoated job.
The proof must simulate the paper; ask for paper simulation on.

## Across processes

The same orange on a card (offset), a polo (embroidery thread), a van (vinyl)
and a screen will differ. Starting point: name one master (a Pantone number),
have the client buy a physical swatch, ask each maker for the nearest thread,
vinyl or ink to the swatch, have the client approve each maker's sample against
the swatch under D50, and write the accepted difference in the brief. A brand
with a bold colour accepts a near match across materials; one
with a narrow tolerance needs the offset card as the reference.

## Choosing

- A first-time client with a bright brand orange, 5,000 offset cards:
  a spot orange, a wet proof or press check. Not a CMYK build: the
  orange is outside the gamut; not a soft proof alone.
- A 300-copy company brochure with photographs: CMYK, digital contract
  proof. Not spot inks: no brand-critical flat colour.
- Sixty embroidered polos in dark green: a physical thread swatch
  against the Pantone chip. Not an on-screen thread preview.
- A van with a gradient: print on the wrap's own vinyl; approve a
  sample. Not a paper proof; the vinyl changes colour.
The agent writes why this proof fits and why not the nearest one.
