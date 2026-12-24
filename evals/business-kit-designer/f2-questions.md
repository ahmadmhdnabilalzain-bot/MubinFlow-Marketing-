# Questions: business-kit-designer, unit F2 (print production and kit items)

Technical questions only (4gs). Keys give the file and source. Level tags:
(expert) is interviewer depth; (selection) asks which approach and why
not the others.

### F1 How many microns is a 4 mil caliper, and why does the unit matter?
101.6 microns (mil x 25.4). Calipers are quoted in mils, points or
microns, per leaf or per page; a wrong unit gives a wrong spine.
`library/f2/paper-stocks.md` [S5228].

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

### F5 Size and thickness of a CR80 badge card?
85.60 x 53.98 mm (ISO/IEC 7810 ID-1), usually 30 mil, about 0.76 mm.
`library/f2/make-id-and-passes.md` [S5207][S5208].

### F6 Where is a standard slot punch and what is kept clear?
About 14.7 x 3.2 mm, 5 mm below the edge; text, photo and codes out
of a 24.9 x 13.3 mm zone centred on that edge; makers differ, so use the
supplier's figure. `library/f2/make-id-and-passes.md` [S5206][S5207].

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

### F10 Page count rule for a stitched booklet, and the usual limit?
A multiple of 4, cover included; about 64 pages at most.
`library/f2/imposition.md` [S5224][S5226].

### F11 Spine of a 96-page perfect-bound book, leaf caliper 110 microns?
Pages / 2 x leaf caliper = 48 x 0.11 = 5.28 mm, plus any cover
allowance. `library/f2/imposition.md`, `scripts/print-checks.mjs`
[S5224][S5225].

### F12 The federal UAE weekend, and Sharjah's?
Saturday and Sunday for the federal government; Friday to Sunday in
Sharjah. `library/f2/make-diaries.md` [S5220].

### F13 Why does a diary carry a moon-sighting line beside Hijri holidays?
Islamic holidays are fixed by moon sighting, so a printed date may move by
a day. `library/f2/make-diaries.md` [S5221].

### F14 The UAE bag ban: date, rule, and who confirms?
From 1 January 2024 single-use bags under 50 microns of any material,
paper included, are banned; the client confirms the emirate's current
rule. `library/f2/make-labels-and-bags.md` [S5209][S5210].

### F15 File size for an 800 x 2000 mm roll-up?
806 x 2006 mm, 3 mm extra all round; keep key content out of the base and
head zones. `library/f2/make-exhibition-graphics.md` [S5230].

### F16 Smallest safe embroidered capital letters, and below that?
6 mm (0.25 in); 4 to 5 mm only with 60 wt thread, small needle, stable
fabric, block letters; under 4 mm is texture.
`library/f2/make-uniform-marks.md` [S5215].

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

### E3 (expert) Ghostscript ink_cov reports 81.3 71.8 71.8 90.8. Is TAC
315? What do you do?
No. They are page averages; peak TAC is the highest sum at any point.
Render a CMYK raster (`-sDEVICE=tiff32nc`), take the largest channel
sum (400 for a 100/100/100/100 square) and compare with the printer's
limit. `library/f2/colour-and-proofs.md`.

### E4 (expert) Why odd weights in a voucher code check character?
An odd weight is invertible mod 32, so a changed character always
changes the sum; weights 1, 2, 3 let some changes pass (1,915 of 2,000
caught in the run). It does not catch every swap of two characters.
`library/f2/make-certificates-and-vouchers.md`.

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

### E9 (expert) Same weight, different thickness: give the example.
At 80 lb cover, gloss coated is 0.0075 in (190 microns) and uncoated
0.0115 in (292 microns): about 1.5 times thicker. Spine and creep use
caliper, not gsm. `library/f2/paper-stocks.md` [S5227].

### E10 (expert) Why is a colour-critical job risky on a ganged sheet?
One plate set prints all jobs; heavy ink from a neighbour pulls the
colour of the next job in its ink zone, and there is no press check or
colour proof. Use a dedicated run or a digital proof.
`library/f2/imposition.md`.

### E11 (expert) Why can an embroidery file not be scaled much?
Stitch formats such as DST store stitches, not objects, so a resize
keeps the same stitch count in a different area; keep it within 10 to 20
per cent or re-digitise at the final size.
`library/f2/make-uniform-marks.md` [S5215].

### E12 (expert) A card has a contactless chip. Can you punch a slot?
Only on cards made for it: the antenna can be damaged or disturbed;
use the supplier's slot-ready stock or a clear holder.
`library/f2/make-id-and-passes.md` [S5206][S5207].

### E13 (expert) Contract proof on gloss for an uncoated job: what is
wrong?
A proof must simulate the paper; gloss shows colour the uncoated sheet
will never reach (dot gain, duller white). Ask for paper simulation or
a proof on the real stock. `library/f2/colour-and-proofs.md`.

### E14 (expert) A PMS orange is out of CMYK gamut and the job is digital.
What now?
Digital simulates spot colours by a CMYK mix: have the client ask the printer to
print a
swatch and approve the swatch, not the number; for exactness move to
offset with a spot ink. `library/f2/colour-and-proofs.md`.

### E15 (expert) Why print a card's QR code by the real module size test?
A module under about 0.4 mm may not scan on the real stock; test on two
phones and shorten the payload before enlarging the code.
`library/f2/make-id-and-passes.md`, `frameworks/print-arithmetic.md`.

### S1 (selection) 150 invitations, each with a guest name and table
number. Process?
Digital toner (or Indigo): no plates, a per-copy name. Not offset: every
copy is the same, so names need a second run. Not screen: no variable
data. `library/f2/print-processes.md`.

### S2 (selection) 5,000 cards in a bright brand orange outside gamut.
Colour approach and proof?
Offset with a spot orange and a wet proof or press check. Not a CMYK
build (dull); not a soft proof or digital proof alone; not digital
(no spot ink). `library/f2/colour-and-proofs.md`.

### S3 (selection) 60 cotton polos, two-colour crest, a 3 mm tagline.
Method?
Left-chest embroidery about 90 mm wide, tagline dropped (under 4 mm is
texture). Not screen: 60 pieces; not sublimation: cotton; not transfer
for a premium look in heat. `library/f2/make-uniform-marks.md`.

### S4 (selection) 2,000 glass honey jar labels kept in a fridge.
Face stock?
PP film or a varnished paper with a permanent or fridge adhesive,
digital by the quantity point. Not uncoated paper: moisture and oil
stain. `library/f2/make-labels-and-bags.md`.

### S5 (selection) 400 teacher planners of 112 pages, used flat.
Binding?
Wire-o: flat opening, any count. Not stitched (above about 64 pages);
not sewn (needs sections of 16 and does not open flat on a desk).
`library/f2/make-diaries.md`.

### S6 (selection) A tender scores sustainability. Which print choice?
FSC stock from a certified printer with the certificate in the bid,
aqueous coat, no film lamination. Not a bare "eco" line; not
soft-touch film. `library/f2/sustainable-print.md`.

### S7 (selection) 5,000 identical event tickets, each with a number.
Production?
Offset with numbering by the printer, or digital with a code per
ticket; random codes if copying is a risk. Not hand-typed numbers.
`library/f2/make-certificates-and-vouchers.md`.

### S8 (selection) A 3 x 3 m shell-scheme stand for one show.
Graphics?
Two roll-ups, a counter wrap and the organiser's fascia. Not a custom
backwall or hanging banners the venue may not allow.
`library/f2/make-exhibition-graphics.md`.
