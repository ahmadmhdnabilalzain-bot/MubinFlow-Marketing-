# Playbook: specify the print job

## Trigger

Any printed item whose stock, process, finish or vendor is not yet
decided: a card, a brochure, a certificate, a bag, a banner. It sits
between the direction and the [print
hand-off](../../playbooks/hand-off-to-print.md):
the hand-off sends files, this playbook decides what the files are
for. The client orders and pays the printer; the agency specifies.

## Inputs

The signed direction and kit spec table, the item list, the budget and
date from the job note, the client's quantity range, the data sheet.

## Steps

1. Write the brief in one line per item: what it does, who holds it,
   where it is used (wallet, desk, van, hall, hot site). Done when each
   item has a use. Nothing downstream is chosen from a catalogue before
   this line exists (4gx).
2. Choose the process with
   [print processes](print-processes.md): ask for the
   three quantity points; write the crossover as the quotes show it.
   Done when the process is named with the reason and the nearest
   alternative is named with why not.
3. Choose stock with [paper stocks](paper-stocks.md):
   weight, coated or not, grain against each fold, opacity, the UAE
   humidity note. Done when the spec says "grain parallel to the fold"
   or "no fold".
4. Choose finishes with
   [finishes](finishes-reference.md): pass order, the
   smallest line, the clearance, the die. Done when each finish has a
   cost driver and a line size that passes.
5. Fix colour with [colour and proofs](colour-and-proofs.md):
   the profile in writing, spot or CMYK, the proof type. Done when
   one master colour and one swatch book are named.
6. Size to the sheet with [imposition](imposition.md); apply by reading
   `scripts/print-checks.mjs fit` for each size under consideration, and
   `stitch` or `spine` for a booklet. Done when the yield and the sheets
   for the quantity are on the spec, with the printer's spoilage left as
   "to ask".
7. Run the [sustainable print](sustainable-print.md)
   lines: any claim traced to a certificate or left off. Done when no
   claim is unproven.
8. Quote with [vendor map](uae-print-vendors.md): one
   spec, three quantities, one comparison sheet. The client picks.
   Done when the choice and the why not are in the job note.
9. Hand over to [hand off to print](../../playbooks/hand-off-to-print.md) with
   the
   spec attached. Done when the cover note lists process, stock, grain,
   finishes, profile, proof, yield and sustainability lines.

## Decision points

- Budget below the quote: [small
  budget](../../playbooks/triage-a-small-budget.md);
  do not drop the proof first.
- Brand colour critical on a ganged job: dedicated run or digital proof
  (see imposition).
- A finish the stock refuses (emboss on a laminated sheet): change the
  stock or the finish; say which and why.
- A printer who will not state grain or profile: another printer.
- A fact the client has not confirmed: [confirm
  gate](../../playbooks/run-the-confirm-gate.md).

## Quality gate

Every item has: use, process with a why-not, stock with a grain
statement, finish with a pass order, profile in writing, proof type,
yield from the script, no unproven claim, a quote at three quantities.
Fail one and it does not go to the hand-off.

## Output

A one-page print spec per item in `design-deliverable`, the comparison
sheet, and the choice note.

## Failure modes

- A spec copied from last year's job. Each line must trace to this
  brief.
- A finish promised before the line size is checked.
- A "same as before" stock from a different mill: ask for a sample.

## Worked example (invented): Najma Opticals, Dubai

Brief: 800 cards, 2,000 leaflets, 40 wall boards for a new shop; brand
gold; opening in five weeks.
- Process: cards offset, because the gold is a metallic and the
  quote at 1,000 favours offset; leaflets digital at 2,000 (quotes
  equal); boards UV flatbed. Not digital for cards: no metallic ink.
- Stock: cards 350 gsm uncoated, no fold, so grain is "n/a"; leaflets
  170 gsm silk with one fold, grain parallel to the fold.
- Finish: gold hot foil on cards at 8 pt and above, 3 mm inside trim;
  no spot UV (the matt look is the brief).
- Colour: FOGRA51 for leaflets, FOGRA52 named for the uncoated cards;
  gold as a metallic foil, swatch approved on stock; press proof for
  the cards.
- Yield: `fit 320 450 90 50 --bleed 3 --margin 5` gave 21; 800 cards
  need 39 sheets plus spoilage.
- Claims: none.
- Quote: three vendors at 500, 1,000, 2,000. Client orders.
Result: the write-up states why not a CMYK gold (looks mustard).

## Effort

Three hours, plus the vendors' quote time.

## Choosing

- Full spec by item (use, process, stock, finish, profile, proof,
  yield): any item over a few hundred copies or with a finish. Misfit:
  a one-off office print from the client's own printer.
- Three-quantity quote: a job whose run is still open. Misfit: a
  fixed reprint, where one quote at the known quantity is enough.
- Dedicated run: a brand colour that must match. Misfit: a ganged job
  with a digital proof, which suits loose colour.
- Start from last year's spec: never; each line traces to this brief.
