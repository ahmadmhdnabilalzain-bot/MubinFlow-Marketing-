# Framework: paper stocks, weight, caliper and grain

Verified: 2026-12-13

## When to use

Use it before any stock is written on a spec: card, letterhead,
brochure, certificate, diary, label face, bag. A stock is chosen by
what the piece must do (fold, take a pen, stand up, hide show-through,
survive heat), then by cost. The printer's own stock sheet and a sample
sheet override every figure here; the figures are the questions to ask.

## The five numbers on a stock sheet

1. Weight, gsm (grams per square metre). It is mass, not thickness.
2. Caliper, in microns. Sheets quote mils or points too: 1 mil is
   25.4 microns, so 4 mils is 101.6 microns [S5228].
3. Bulk = caliper / gsm. Same weight, different thickness: a cover
   stock of 80 lb is 0.0075 in (190 microns) gloss coated and 0.0115 in
   (292 microns) uncoated [S5227]. The uncoated sheet is about 1.5
   times thicker at the same weight. Check the unit; sums in
   [print arithmetic](../../frameworks/print-arithmetic.md) say which caliper
   is quoted.
4. Grain: the direction the fibres lie, long or short, set by the
   paper machine, so every machine-made sheet has it [S5201].
5. Surface and shade: coated (gloss, silk, matt), uncoated, textured,
   and white point, with or without optical brighteners (OBA). FOGRA52
   is the uncoated condition with brighteners [S5204]; a sheet without
   them prints a different white and a yellower colour.

## Weight classes (starting points, then the printer's sheet)

- Light text, 70 to 100 gsm: letterhead 90 to 120, forms 80, inside of
  a notebook 80 to 100 [judgment].
- Heavy text, 115 to 170 gsm coated: brochure insides, catalogue
  pages. Above 170 a stitched booklet gets stiff at the fold.
- Cover and light board, 200 to 270 gsm: brochure covers, flyers that
  stand up, certificates (uncoated) [judgment].
- Card, 300 to 400 gsm (350 is a common start): business cards, tags,
  vouchers. Under 300 a card feels thin; over 400 will not feed on many digital
  presses [judgment]; ask the press maximum before specifying.
- Board and duplex: two layers glued, 600 gsm and up, for thick cards;
  the glue line shows on an edge unless edge-painted.

## Grain: the rule, the test, the trap

Rule: fold parallel to the grain. A fold across the grain meets more
resistance, folds harder and risks cracking [S5200] [unverified]; with the
grain it folds easier [S5201]. Starting point: for a fold running along the
long edge of the item, cut the item with its long edge parallel to the grain,
long grain sheet, long edge of the item along the long edge of the sheet. A
brochure that folds in half along its short dimension wants short grain unless
it is rotated on the sheet. Ask the printer to test a sample: fold test (one
direction folds
easier with less push-back) and water-curl test (the sheet curls with the
grain) [S5201]. Makers underline the grain side in the sheet size, so 18 x 20
is short grain [S5201]. When to depart: a score before folding on board above
about 200 gsm lets you fold across the grain with less cracking [judgment];
ask the printer to score and, for coated board with heavy ink, to laminate
after folding. A digital toner press often runs best on long grain [S5202]; a
job built short grain may need another press. Trap: the grain is chosen when
the sheet is cut, not when the artwork is built. The artwork rotated 90
degrees on the sheet changes the grain against every fold. Ask the printer
"which way does the grain run against the fold", and write it on the spec. A
book spine wants the grain parallel to the spine, or the pages fan and ripple.
Run here (13 Dec 2026): `print-checks.mjs grain long long` returned parallel
true; with `--rotated` it returned parallel false. See [the
script](../../scripts/print-checks.mjs).

## Coated or uncoated

- Coated gloss: sharp colour, high density, fingermarks, not writable.
  Silk (satin): low glare, the common brochure choice. Matt: reads
  well, scuffs black without lamination.
- Uncoated: takes ink in, so colour is duller and dot gain is higher
  (colour and proofs: [colour and proofs](colour-and-proofs.md));
  writable, warm, good for letterheads, certificates, diaries.
- Textured and laid: a surface that breaks fine type and thin foil;
  keep type 9 pt and over and test a proof on the real sheet.
- Synthetic (PP, PVC, tear-proof): for menus in humid rooms, tags,
  hang tags, labels; print by digital or UV only; ask for the ink
  system.

## Opacity and show-through

A double-sided piece with heavy solids needs a heavier or more opaque
sheet. Starting point: 100 gsm uncoated for a letterhead printed on
both sides, 120 gsm for a diary insert with dark section tabs
[judgment]. Trap: a sheet that looks right on one side shows the
other side's black in a light window; test with a real printed sample
held against light.

## Sizes

Stock sheets come in sizes the printer cuts to. A and B series are
ISO 216, and press sheets SRA3 (320 x 450 mm) and SRA2 (450 x 640 mm)
are ISO 217 sizes; the paper sizes here come from memory and the
standards were not opened [unverified]. B1 is 707 x 1000 mm and B2 is
500 x 707 mm [unverified]. Many UAE offset sheets are cut from
700 x 1000 mm [judgment]; ask which size the printer's press uses and
size the item to yield well from it (see
[imposition](imposition.md)).

## UAE heat and humidity

Sheets take on moisture and curl in humid or cooled rooms. Heavy sheets
laminated on one side curl towards the other side. Starting point: ask
the printer to keep stock sealed until the press, to laminate both
sides or choose a balanced finish for a thin sheet, and to deliver
flat in sealed packs [judgment]. Depart when: a job goes to a
non-air-conditioned site or a vehicle; use synthetic stock.

## Choosing

- 300 to 400 gsm matt or silk coated, laminated: fits card carried in a
  wallet, hang tag. Not writable card or voucher: the film repels pen.
- 300 gsm uncoated, white or cream: fits card to write on, certificate,
  invitation. Not photo-rich piece: ink sinks, colour dulls.
- 100 to 120 gsm uncoated: fits letterhead, form, diary insert. Not brochure:
  floppy and shows through.
- 130 to 170 gsm silk: fits brochure insides, catalogue. Not printing on a
  laser office printer: coating may smear.
- 250 to 300 gsm silk with grain along fold: fits folder, brochure cover. Not
  fold across the grain without a score.
- Kraft or recycled board: fits bag, label, tag with an earthy brief. Not
  bright process colour: brown base mutes it.
- Synthetic, PP: fits menu, tag, wet or humid use. Not foil and emboss: ask;
  most do not take them.
The agent writes, for the brief at hand, why the chosen stock fits and
why the nearest alternative does not (4gx). No row is a default.

## Worked example (invented)

Brief: a Dubai jewellery maker, 500 cards, wants a heavy, writable
card with gold foil.
1. Writable rules out silk or soft-touch lamination.
2. 350 gsm uncoated, cream, fits; caliper about 0.45 mm [judgment]; ask
   the printer's real figure.
3. Foil on uncoated: ask for a test; the sheet is rough and foil may
   break at 7 pt or under [S5211].
4. Grain: card is cut as one flat piece, no fold, so grain does not
   decide it; say "no fold" on the spec.
5. Reject: duplex (glue line shows at a 90 x 50 edge, no brief reason),
   matt laminated (not writable).
