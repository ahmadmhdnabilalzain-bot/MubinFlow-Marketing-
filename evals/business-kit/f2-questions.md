# Questions: business kit, unit F2 (print production and kit items)

Technical questions only (4gs). Keys give the file and source. Level tags:
(expert) is interviewer depth; (selection) asks which approach and why
not the others.

### F2 A fold meets a sheet's grain. Which way should the fold run?
Parallel to the grain. A fold across it resists, folds harder and may
crack. `library/f2/paper-stocks.md` [S5200][S5201].

### F3 A mill lists a sheet as 18 x 20 with 18 underlined. Which grain?
Short grain: the underlined side is the grain side, the shorter one.
`library/f2/paper-stocks.md` [S5201].

### F4 A printer names no profile. Coated and uncoated defaults?
FOGRA51 (PSO Coated v3) for coated, FOGRA52 (PSO Uncoated v3) for
uncoated; if the printer's page names ISO Coated v2, FOGRA39. The
printer's written profile always wins.
`library/f2/colour-and-proofs.md` [S5205][S5204].

### F7 Smallest positive foil line and foil type size?
0.1 mm (0.28 pt) line; foil type 8 pt recommended, 7 pt the floor.
`library/f2/finishes-reference.md` [S5211].

### F8 How near the trim may foil stop?
Keep it 3 mm inside the trim or bleed it 3 mm past; never stop between 0
and 3 mm, because the cut wanders and the margin varies card to card.
`library/f2/finishes-reference.md` [S5211].

### F9 Order of passes for print, foil, emboss, die cut, spot UV?
Print, hot foil, emboss or deboss, die cut, edge paint last; spot UV is
a coating pass after print and before cutting.
`library/f2/finishes-reference.md` [S5211].

### F17 Offset against digital crossover figures, and why they differ?
Digital is cost-effective to about 500; newer presses 1,000 to 1,500;
for letter colour pages toner against offset near 5,000 to 8,000. Size,
coverage, stock, finish and the shop's machines move it; read it from
quotes at three quantities. `library/f2/print-processes.md`
[S5218][S5219].

### F18 Who may place an FSC label on a printed piece?
Only FSC certified companies; the client prints it only with the
printer's certificate and code. `library/f2/sustainable-print.md` [S5213].

### E1 (expert) Items on a 320 x 450 sheet: 90 x 50 trim, 3 mm bleed,
5 mm margin, no gutter?
Gap = max(0, 6) = 6. Width 310: floor((310 - 6 + 6) / 96) = 3; height
440: floor((440 - 6 + 6) / 56) = 7; 21 cards (rotated gives 20). Script
returns 21, 65.6 per cent used. `library/f2/imposition.md`.

### E2 (expert) Why does a ganged sheet need a gap of 2 x bleed?
The gap between two trims holds both neighbours' bleeds; a smaller gap
makes the bleeds overlap and the cutter shows the other job's colour.
`library/f2/imposition.md`.

### E3 (selection) Ghostscript ink_cov reports 81.3 71.8 71.8 90.8. Is TAC
315? What do you do?
No. They are page averages; peak TAC is the highest sum at any point.
Render a CMYK raster (`-sDEVICE=tiff32nc`), take the largest channel
sum (400 for a 100/100/100/100 square) and compare with the printer's
limit. `library/f2/colour-and-proofs.md`.

### E5 (expert) `pdfinfo -box` shows five identical boxes. What does that
mean and what do you do?
No TrimBox or BleedBox is set, so the printer's software cannot find
the bleed. Set the boxes at export and check BleedBox is larger than
TrimBox. `library/f2/imposition.md`.

### E6 (expert) Why does a spot UV outline traced exactly round a print
show a gap?
Registration of the UV pass drifts by about 0.5 mm; design with an
overlap, not a tight match. `library/f2/finishes-reference.md`.

### E7 (expert) Why can soft-touch card not be embossed cleanly?
The film springs back, so the impression softens and the film can lift
at the wall of the die. `library/f2/finishes-reference.md` [S5211].

### E8 (expert) Rich black: build, TAC and where not to use it?
For example 60/40/40/100 gives 240 per cent; large black areas only.
Type and thin Arabic strokes in K 100 only, because four-colour type
misregisters and blurs. 400 per cent will set off.
`library/f2/colour-and-proofs.md`.

### E10 (expert) Why is a colour-critical job risky on a ganged sheet?
One plate set prints all jobs; heavy ink from a neighbour pulls the
colour of the next job in its ink zone, and there is no press check or
colour proof. Use a dedicated run or a digital proof.
`library/f2/imposition.md`.

### E13 (selection) Contract proof on gloss for an uncoated job: what is
wrong?
A proof must simulate the paper; gloss shows colour the uncoated sheet
will never reach (dot gain, duller white). Ask for paper simulation or
a proof on the real stock. `library/f2/colour-and-proofs.md`.

### E14 (selection) A PMS orange is out of CMYK gamut and the job is digital.
What now?
Digital simulates spot colours by a CMYK mix: ask the printer to print a
swatch and approve the swatch, not the number; for exactness move to
offset with a spot ink. `library/f2/colour-and-proofs.md`.

### S1 (selection) 150 business cards, each with a different person's
name and mobile. Process?
Digital toner (or Indigo): no plates, a per-copy name. Not offset: every
copy is the same, so names need a second run. Not screen: no variable
data. `library/f2/print-processes.md`.

### S2 (selection) 5,000 cards in a bright brand orange outside gamut.
Colour approach and proof?
Offset with a spot orange and a wet proof or press check. Not a CMYK
build (dull); not a soft proof or digital proof alone; not digital
(no spot ink). `library/f2/colour-and-proofs.md`.

### S6 (selection) A tender scores sustainability. Which print choice?
FSC stock from a certified printer with the certificate in the bid,
aqueous coat, no film lamination. Not a bare "eco" line; not
soft-touch film. `library/f2/sustainable-print.md`.

### E15 (expert) A card is one flat piece with no fold. Does grain decide
the stock?
No: grain matters against a fold, so write "no fold" on the spec and
choose by writing, weight and finish. `library/f2/paper-stocks.md`.

### E16 (expert) A digital run of 300 letterheads carries a different name
on each. Which process and why?
Digital at any quantity, since the piece varies per copy; offset plates
cannot vary per copy. `library/f2/print-processes.md`.

### E17 (expert) 1,000 cards, 90 x 50 mm, on SRA3 with 3 mm bleed and a
5 mm margin. How many per sheet, and how many sheets with 30 spoils?
21 per sheet, so 48 sheets plus 30, 78 sheets; run `print-checks.mjs
fit` and quote the printer's own gripper margin. Not a guess from the
area of the sheet. `library/f2/imposition.md`.

### E18 (expert) A CMYK build of 80 70 70 90 goes to a printer whose
limit is 300 per cent. What now?
The total is 310, 10 over: lower the build before the file leaves
(`print-checks.mjs tac`), and proof the new colour. Not send it and
leave the printer to convert. `library/f2/colour-and-proofs.md`.

### S7 (selection) A folded card opens along its short side. Which
grain?
The grain runs along the fold: check with `print-checks.mjs grain` and
ask the printer which way the sheet's grain runs. Not rotate the card
on the sheet without checking again. `library/f2/paper-stocks.md`.

### S8 (selection) A stamp in dark green must match the card. Which
proof?
A physical stamp impression beside a physical swatch: stamp ink spreads
and darkens. Not an on-screen preview. `library/f2/colour-and-proofs.md`.
