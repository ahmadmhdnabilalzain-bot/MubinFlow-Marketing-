# Packaging and finishing

Verified: 2026-12-10

## When to use

Use it when artwork becomes a pack, box, bag, sleeve, label, rigid
box or any printed object with a shape, and when a printed piece
carries foil, emboss, spot UV or special lamination. For flat printing
rules use `print.md`; for the file hand-off use the print files
playbook. Rules for what must appear on a label (food, halal,
conformity marks, bilingual labels) belong to the `compliance`
pack; this file names what the designer must ask for (see
"Label content").

Printers publish different tolerances. The numbers here are working
values that make the first conversation sharper; the printer's own
sheet always wins, and a result is not a promise until a proof
shows it [judgment].

## The dieline

A dieline is the flat drawing of a pack: cut lines, crease and fold
lines, glue flaps, perforations, windows and tuck tabs.

1. Get the dieline from the printer or the pack maker; do not draw
   your own. The structure decides what is possible: a design for a
   mailer box fails on a tuck box.
2. Put it on its own locked layer, in a named spot colour that is set
   to overprint and never prints. Done when no dieline line prints in
   the proof.
3. Mark each panel: front, back, sides, top, bottom, flap, glue area.
   Done when every panel has a name.
4. Bleed past the cut line and fill the glue flap, so a small shift
   shows no white [judgment]. The amount comes from the printer; 3 mm
   is a common figure for flat print [S18].
5. Keep text and the logo inside a safe margin from every fold and
   cut. Folds take a margin as well as the trim: 3 to 5 mm is a
   common working figure; ask the maker [judgment].
6. Keep the glue area free of varnish, foil and spot UV, or the glue
   fails [judgment].
7. Rotate each panel as the pack is read. A box is read by turning it;
   check the upright panel in both orientations.

## Panels, language and reading order

- Arabic reads right to left. On a front panel with both scripts, put
  the language of the primary buyer first and give both a fair
  share; the Creative Director sets the hierarchy.
- A wrap-around layout reads in the order the object turns. Walk the box face by
  face, with a Claude read-back of each: front, side, back.
- Barcode, batch and expiry fields are fixed by the maker; reserve
  space, never recolour a barcode.
- A bilingual booklet, insert or leaflet binds on the right for an
  Arabic-first read; reverse the page order for imposition [judgment].

## Finishes: what each does and how to prepare it

For each finish, ask the printer for the minimum line weight, minimum
gap, supported stock and the artwork file rules. The values below are
starting points to question [judgment].

- Foil (hot stamping): metallic or coloured film pressed on by heat. Needs
  solid shapes and lines, not halftones or gradients. Prepare one
  spot layer, 100 per cent, named after the foil, never overprinting
  other ink without a decision. A UAE printer asks for separate,
  clearly identified effect artwork and an approved finish sample
  [S74]. Keep foil strokes 0.3 mm or wider (0.1 mm needs the
  finisher to confirm) and gaps about the same [judgment]; Arabic joins, dots
  and thin strokes fill in first.
- Emboss and deboss: a raised or pressed shape made with a die. Shapes
  need space around them; fine joined strokes lose their form. Provide
  a vector shape on its own layer; stock, thickness, motif and tooling
  limit the relief [S74]. Expect a die charge and lead time.
- Spot UV: gloss varnish on selected areas, best on matt laminate to
  give contrast. Prepare a mask layer in 100 per cent black on a
  named spot. Keep the mask just inside the art edge, not exactly on
  it, so a shift does not show [judgment].
- Lamination (matt, gloss, soft touch): a film over the sheet; dark
  solids can show scuffs, especially on matt [judgment]. Foil does
  not stick to some laminates; ask the order of finishing.
- Varnish: a coating inline; mostly protective. Check what it does to
  deep colour.
- Spot colour: a premixed ink for brand colour or metallic. Some
  UAE printers convert spot to CMYK themselves, which moves the
  colour [S18]; if the colour matters, say so before artwork goes in.
- Digital, offset and flexo each hold different limits. Digital is
  right for short runs and variable data; offset for long runs;
  labels often go flexo or digital [judgment]. Ask which one.

Decision rules:

1. If one finish carries the pack idea, limit others to one more.
   Three finishes on one panel compete and cost more [judgment].
2. If the key mark is thin Arabic calligraphy, prefer deboss or foil
   at a heavier cut, or print flat; test before the full run.
3. If the pack is cheap per unit and the run is under about 1,000
   pieces, digital print with a single finish is usually right
   [judgment].

## Proofing ladder

Climb as far as the risk requires.

1. Screen proof: the PDF with the dieline on and off.
2. Digital proof: colour reference for a brand colour; not exact for
   spot or metallic.
3. White mock-up: the pack cut and folded from the dieline in plain
   stock. Shows fit, panel order and fold safety.
4. Printed sample with finishing: the only proof of foil, emboss and
   spot UV. For a first run of a new pack, ask for one.
5. Press check: the client or the printer checks the first sheets. Needed when
   colour or finish is the point of the pack.

Gate: the white mock-up gets a Claude read-back before the printed sample is
paid for [judgment].

## Label content

The designer does not decide what must appear. Before artwork:

1. Ask the client and the account team for the final label text, from
   `compliance`, signed.
2. Ask `compliance` for the rules that apply to this product: halal,
   conformity marks, bilingual labelling and any sector rule. Done
   when the answer is in the file and the space is reserved.
3. If the rule changes during the job, re-open the panel layout.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## The data panel on a small label

Reserve the panel before the art, from the signed label text. Floors
are design working values [judgment]; `compliance` and the printer set
the real minimum, and a rule's own limit outranks these.
- Arabic text 8 pt or more, Latin 6.5 pt or more, on a label up to
  about 100 mm wide; never below the rule's limit. Arabic has marks
  above and below the line, so it needs the larger size and leading of
  1.4 times the point size at least.
- Small-print x-height: 1.2 mm or more for Latin, the Arabic at the
  ratio in `arabic-type.md` (match, then up to 10 per cent).
- Dark on light for all panel text; reversed text 1 pt larger and one
  or two colours behind it.
- One row per mandatory item (net weight, origin, dates, barcode, the
  maker's details), each in both scripts, Arabic first and on the
  right of the pair.
- Method: count the lines and characters in the real strings, set them
  at the floor in the live area, and see whether they fit; if not,
  enlarge the panel or cut the art, never the type below its floor.

## Barcodes and curved labels

Steps, in order [judgment]:
1. Validate the supplied number's check digit: apply by reading
   `skills/graphic-designer/scripts/gtin-check.mjs <number>`. The
   weights are 3 and 1 from the right of the data digits, and the
   check digit is the one that completes a multiple of ten. Done when
   the result is on the record, pass or fail.
2. If it fails, hold the number. Never print a corrected number, in the
   art or in the human-readable line under the bars: a number the
   client did not supply could point at another product. Reserve the
   box at full size, label it "NUMBER HELD", and ask the client for
   the right number. Done when the box is reserved and the question
   is sent.
3. Curved face (a tin, a bottle label, a tube). Set the bars as a
   ladder, with the bars across the curve's axis, so the curve
   shortens the bar height and not the width of the bars. Print at
   full size (no scaling to fit), keep it off the front panel, and
   keep it clear of seams and the quiet zone's edge. Done when the
   code sits on the straightest part of the face.
4. Ask what the pack goes through after printing (heat, pressure,
   shrink sleeve, filling). It can change the surface the code sits
   on. Ask for a scan test on a processed pack, not on the flat proof.
   Done when the test result, or the reason it was refused, is filed.
5. Hold volume and claim conflicts as in
   `../playbooks/release-unsigned-work.md` (conflict register):
   the net volume on the label against the brief, and a claim
   stronger in one language than in the other.
Worked example: `../examples/tea-tin-barcode.md`.

## Worked mini-example

Rimal Roastery (fictional): a gift box for whole beans. Dieline: a
rigid two-piece box from the box maker. Idea: the Arabic wordmark رمل
in gold foil on a deep brown matt lid, a spot UV pattern on the lid
sides, text in Arabic and English on the back. Checks: the wordmark's
thinnest stroke is 0.3 mm at final size, so use the heavier cut; the
glue strip stays plain; the barcode sits on a white panel; the lid
text is read upright and from the long edge. Proofs: white mock-up,
then a printed sample with foil. The label wording comes from the
signed label text.

## Failure modes

- Artwork made on a guessed dieline.
- Fine Arabic joined strokes in foil or emboss filling in.
- Foil or UV on the glue area.
- A spot colour converted by the printer without notice [S18].
- A panel upside down against the fold.
- Finishing added at the end, so artwork cannot carry it.

## If results are bad, check first

The dieline version, the panel orientation, whether the finishing
layers are spot and separate, the minimum stroke, and the stock the
finish was run on.

## Choosing

- A short run: digital print and a simple finish. Not foil and
  emboss, whose tooling costs do not pay back.
- A premium gift pack: one special finish placed where the hand
  lands. Not several finishes competing.
- A food label: the required content from `compliance` first, then
  the design. Not the design first.
- A curved bottle or tin: the barcode and text placed on the flat
  area with the printer's tolerances. Near alternative: a sleeve; it
  costs a second component.
- Needs a dieline: from the packaging maker. Not drawn by guess.

## Traps

- Foil or emboss through a QR or a barcode.
- Bleed and fold tolerances taken from a general table rather than
  the maker's sheet.
- A colour that shifts across stocks and finishes; proof on the real
  material.
