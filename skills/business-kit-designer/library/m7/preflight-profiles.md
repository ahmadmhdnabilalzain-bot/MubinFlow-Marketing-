# PDF preflight with Ghostscript and qpdf

Verified: 2026-12-14 (Ghostscript 10.02.1 and qpdf installed and run
here; Ghostscript documentation read).

Use when: a press-ready PDF must be checked or fixed before it goes to
a printer who asks for CMYK, embedded fonts and boxes. Not for: the
print files playbook (see [hand off to print](
../../playbooks/hand-off-to-print.md)); proofs (see [colour and
proofs](../f2/colour-and-proofs.md)); the `print-checks.mjs` script
for arithmetic.

Map: what to check from "The checks"; how from "Commands"; what ran
from "Ran here"; the choice from "Choosing".

## The checks

A preflight profile is a written list the printer's file must meet.
Ask the printer for theirs; if none, use this one [judgment]:
1. Page count and page size right (trim plus bleed).
2. TrimBox and BleedBox set, not equal to MediaBox by accident.
3. All fonts embedded.
4. Colour spaces: CMYK (and named spots) only, unless the printer
   converts.
5. Total ink under the printer's limit.
6. Images at 300 dpi at final size for small print.
7. No transparency left unflattened if the printer's flavour forbids.
8. No security or encryption.

## Commands

- Fonts: `pdffonts file.pdf`; the column "emb" must read yes.
- Boxes: `pdfinfo -box file.pdf`.
- Pages and structure: `qpdf --show-npages file.pdf`, `qpdf --check
  file.pdf`.
- Colour operators: `qpdf --qdf --object-streams=disable in.pdf
  out.pdf`, then search the text for `rg` (RGB) and `k` (CMYK) fill
  operators [judgment on method].
- Ink coverage per page: `gs -q -o - -sDEVICE=inkcov file.pdf` prints
  the cyan, magenta, yellow and black coverage fractions; `ink_cov`
  is a second device with a different report [S10654].
- Convert to CMYK: `gs -sDEVICE=pdfwrite -sColorConversionStrategy=CMYK
  -dPDFSETTINGS=/prepress -sOutputFile=out.pdf in.pdf`. The
  conversion has no effect unless the strategy is set [S10655].
- PDF/X: `-dPDFX=3` asks pdfwrite for a PDF/X-3 style file; the
  documentation says the pdfx_def.ps example file is needed for a
  valid one [S10655]; treat the result as unproven until the printer's
  tool accepts it.

PDF/X switches, colour strategies, transparency and the box
parameters: see [Ghostscript PDF/X switches](ghostscript-pdfx-switches.md).

## Traps

- A conversion without `-dPDFSETTINGS=/prepress` left the base font
  unembedded in a test (see below); embed on every pass.
- A conversion with no profile uses Ghostscript's default
  rendering, so a vivid blue shifts; give the printer's profile or
  let the printer convert after a proof [judgment].
- inkcov of an RGB file and of its CMYK copy gave the same numbers in
  the test, since the device reports in CMYK; it cannot tell you the
  file is still RGB. Use the colour operator search for that.
- A page box set in PostScript (`/TrimBox` through pdfmark) survived;
  a box set only in `setpagedevice` was lost.

## Ran here

A one-page business-card PDF (255.1 by 164.7 pt) was made with
Ghostscript, RGB, with TrimBox 8.5 pt in. `pdffonts` showed the font
embedded after a `/prepress` pass. inkcov printed `0.99602 0.99602
0.00000 0.00000 CMYK OK` for both the RGB and the CMYK copy. After
conversion the fill operator in the page text changed from RGB to
`0.835 0.62 0 0 k`; so the naive conversion of RGB 0.1, 0.4, 0.8 gave
about C83 M62 Y0 K0 with no profile. A second pass without
`/prepress` showed the font as not embedded; `qpdf --check` reported
no syntax or stream errors. `-dPDFX=3` produced a PDF 1.3 file with
the font embedded; no PDF/X marker was found by a text search, so it
was not proven valid. Not run: Acrobat preflight, Enfocus and any
printer's profile (needs the owner).

## Choosing

- This command set: free, scriptable, a quick pass on every file.
  Misfit: a printer who demands a certified PDF/X report; ask for
  their tool or the owner's licence.
- The printer's own online checker: the final word for that printer.
  Misfit: files with confidential content; check here first.
- Fix in the source (the DTP file): colour, boxes, fonts. Misfit: a
  vendor file with no source; convert and flag it.

## Quality gate

Report saved; fonts embedded; boxes set; colour operators checked; ink
under the printer's limit; the printer's own check passed or booked.
