# Example: print spec for an invented shop opening (Najma Opticals)

Verified: 2026-12-14

Fictional business, invented figures; no client is named. It shows
[specify the print job](specify-the-print-job.md) end to
end, with the checks run on 13 Dec 2026 using `scripts/print-checks.mjs`.

## Brief

Najma Opticals, a new eyewear shop in Dubai. Opening in five weeks.
800 business cards, 2,000 A5 leaflets, 40 wall boards. Brand gold, matt
look, bilingual. The client pays the printer; the agency specifies.

## The spec, item by item

Cards (use: handed over a counter, kept in a wallet).
- Process: offset, because the gold is a metallic foil and the quote
  at 1,000 favours offset. Not digital: no metallic ink. Not screen:
  fine type.
- Stock: 350 gsm uncoated, cream; no fold, so grain is "n/a".
  Not duplex: the glue line shows on a 90 x 50 edge.
- Finish: gold hot foil on the logo, type 8 pt and over, foil 3 mm
  inside the trim; no spot UV, the matt look is the brief.
- Colour: FOGRA52 named in writing; gold is the foil, swatch approved
  on the stock; wet proof.
- Yield: `fit 320 450 90 50 --bleed 3 --margin 5 --qty 800 --spoil 30`
  gave 3 x 7 = 21 per sheet, 65.6 per cent used, 69 sheets with a
  30-sheet placeholder spoilage. Ask the printer's figure.

Leaflets (use: left on the counter, A5 folded once).
- Process: digital toner; quotes at 500, 1,000 and 2,000 were equal at
  2,000. Not offset: no plate saving at this run.
- Stock: 170 gsm silk, folded once to A6, the fold along the short
  edge. On a long-grain sheet that fold runs across the grain
  (`grain long short` returned parallel false); with the A5 placed
  rotated it runs with the grain (`grain long short --rotated`
  returned parallel true). Ask for the rotated layout or short-grain
  stock, and write which on the spec.
- Yield: A5 `fit 320 450 148 210 --bleed 3 --margin 5 --qty 2000
  --spoil 40` gave 4 per sheet, 86 per cent used, 540 sheets.
- Colour: FOGRA51; black type K 100 only; the dark panel in rich black
  70 / 60 / 60 / 100, which `tac 70 60 60 100` gave as 290, under a 300
  limit [judgment: the printer's own limit decides].

Wall boards (use: shop wall, ten-year life).
- Process: UV flatbed on foam board; an approved sample on the board.
  Not vinyl on board: edges lift in heat.

## Claims and gates

No sustainability claim. Arabic lines `[AU pending]` until the read-back
passes. Opening date in a leaflet line is "to confirm".

## Comparison sheet and choice

Three vendors, one spec, three quantities; the client orders. The note
records why not a commercial press for the leaflets (the run is short)
and why not an online printer for the cards (no foil).

## Choosing

- This example fits: a three-item shop-opening job with a client
  paying the printer. It does not fit a run where the agency buys
  print; the spend belongs to the owner.
- Process by use and quantity: offset for foil at 1,000; digital for
  short runs. Not by habit.
- Stock by handling: card kept in a wallet needs weight. Not a
  leaflet stock.
- Near alternative: the specify-the-print-job playbook for a new job.

## Traps

- Copying the figures: they are invented.
- Skipping the checks the example ran (`scripts/print-checks.mjs`).
