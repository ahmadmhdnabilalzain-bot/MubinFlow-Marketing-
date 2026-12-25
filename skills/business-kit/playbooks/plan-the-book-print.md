# Playbook: plan the printed book

Verified: 2026-12-14 (two printers' binding pages read today).

## Trigger

A profile, report or gift book is printed as a sewn, case-bound object
with a fixed event date and a budget. You plan pages, spine, dates and
spend before any layout is built. Prices, dates and tolerances are the
printer's written ones; the figures below are method.

## Inputs

The printer's written sheet (trim, stock, leaf thickness, signature
size, lead time, working days, proof step), the quote lines, the budget
and the basis it is stated on (the printer's), the event date, the
language editions.

## Steps

1. Signatures. Pages in a signature come from the printer's sheet; 16 is
   common. Total pages must divide by that number with no remainder,
   or the book gets blank pages the client did not ask for. Signatures =
   pages / pages per signature. Leaves = pages / 2. Done when the sum
   is whole and written on the page plan.
2. Two-way book (English from the front, Arabic from the back). Each
   direction is its own run of signatures, so divide each direction
   by the signature size, not only the total. Each direction has its
   own cover, grid and page numbers counted in its own reading
   direction. The Arabic edition's spine is on the right edge of its
   front cover. Done when each direction's count is whole.
2b. Stitched booklet: creep and the margin it needs come from the
   sum in [print arithmetic](../frameworks/print-arithmetic.md); never
   shift artwork for it. Catalogue pages: the same file holds the grid
   count.
3. Block thickness = leaves x leaf thickness (the printer's figure per
   leaf, for example 0.11 mm). The spine of the case is the block plus
   board and joint; the printer states the case and joint allowance,
   so ask for it and never invent it. Spine text stays minimal:
   a mark and no more (and only what the printer confirms; with no
   figure, a spine of about 5 mm or more), because a rounded spine and two
   reading directions make long text unreadable. Done when the block figure is
   on the plan and the case figure is "printer to state".
4. Back-time. Working days are the printer's (Monday to Friday unless
   its sheet says otherwise); check the calendar for public holidays
   in the production window and ask the printer which it closes for.
   Delivery day = approved-proof day + N working days, the approval
   day itself not counted. To find the approval date, count N working
   days back from the day the book must be in hand. Slack = needed
   date - delivery date, in working days. Zero slack is allowed to
   exist but must be named as zero: any late proof, courier delay or
   reprint fails the date. Aim for one working day or more. Done when
   three dates sit side by side: safe, zero slack, and what the client
   asked for if it is earlier than both.
5. Files-due date comes before the proof: files due by the printer's
   cut (for example noon), proof arrives the next working day, the
   client's authorised user approves. Work back from approval to files.
6. If the date cannot be met, say so plainly. Do not skip the gate or
   the proof. Offer the client choices and let them decide: a smaller
   run for the event with the full run after, the printer's written
   express or shortened-proof terms, a later event handout. Done when
   the choices are in the message and none is taken for them.
7. Budget arithmetic. Read the printer's prices and the client's budget
   on one basis, as the printer's sheet states it; ask the client once
   which basis the budget is on and write it down. Add no tax line of
   our own: nothing here is a price of ours.
   Line cost = per-copy price x copies; add one-off items such as a die
   once. Room = budget - base book. Test each finish alone, then
   every pair, then all. Show every total. A finish list that passes
   alone but fails as a pair is a choice, not a plan. Done when the
   table shows pass or fail for each combination tried.
8. Reprint reserve. Hold back a part of the room for one reprint or a
   correction, for example 4 per cent of the budget
   [judgment]; ask the printer in writing for its overs and unders
   tolerance, because the delivered count can differ from the ordered.
   Done when the reserve is a line in the table.
9. Spend in one place. A book carries its price in one finish (the
   case, the cover, a single foil on the mark), not four thin ones.
   Write why in one sentence. Money choices above the room are the
   client's or the owner's: set them out, do not decide.
10. Contract proof. Ask which characterisation data the printer prints
   to for this stock, and whether it prints to ISO 12647-2 [S75]. Ask
   for a colour-binding proof with the Fogra Media Wedge CMYK V3.0 on
   it (required on every contract proof [S40605]) and the measured
   report, tied to that data set. A plain inkjet print without strip
   and report is a layout proof, not a contract proof [S76][S77]. Supply
   files with the output intent the printer names. Say "marked" or
   "supplied to the printer's named data set"; never claim the print
   is certified. Done when the proof type is on the cover note.
11. Foil on Arabic: refuse type under 8 pt in foil or blind deboss; thin
   joins and dots close up. Foil goes to the mark or a large line; the
   printer builds the layer from a named spot, we do not.

## Decision points

- Pages do not divide: add or cut a whole signature; never pad.
- Printer quotes a spine with no figure: ask; leave the spine art
  unsized until the number is written.
- Client wants the date and every finish: show the arithmetic of each
  and let the client choose.

## Quality gate

Page plan whole per direction; block figure shown; three dates and
slack; budget table with every combination, reserve;
proof type named; nothing sent to the printer by us.

## Output

Page and signature plan, date plan, spend table, in `design-deliverable`.

## Failure modes

- Counting the approval day as production day one; the book is a day late.
- Adding charges to a budget stated on the printer's basis.
- A foil quote for a two-script spine that closes the Arabic joins.

## Effort

Half a day to plan, plus the printer's answers.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

- Add or cut a whole signature: a page count that does not divide.
  Misfit: padding with blank leaves, which wastes the stock.
- Spine art left unsized until the printer writes a figure: always.
  Misfit: a guessed spine from a formula.
- Date against finish arithmetic: a client who wants both. Misfit: a
  fixed budget with no float; the client chooses one.

## Sourced figures and traps

- Saddle stitch: our default is up to 48 pages in multiples of four
  (a printer may stitch more). Total pages a multiple of four;
  works best at 64 pages or fewer, and the limit moves with the
  paper, so ask the printer to check the stock [S17203].
- A second printer recommends 8 to 60 pages, with 100 as the
  maximum on the thinnest paper and a very rounded spine [S17204].
- Each folded sheet gives four page places; the file holds one page
  per page of the book, blanks and covers included [S17204].
- Trap: a 68-page job on saddle stitch because the client "only
  added four pages"; quote perfect binding beside it.
- Trap: spine width from a calculator is an estimate; the printer's
  caliper for the chosen stock wins [S17205].
