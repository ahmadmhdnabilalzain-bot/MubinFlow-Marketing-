# Playbook: make notebooks, diaries and calendars

## Trigger

A client wants a branded notebook, a dated diary, a desk or wall
calendar, usually for staff, customers or the year-end gift. These are
long-life pieces: the brand sits on someone's desk for a year.

## Inputs

Format and quantity, the year, the calendar content wanted (Gregorian,
Hijri, public holidays, company dates), languages, the brand kit, the
budget, the date it must arrive (diaries are late if after the year
starts).

## Steps

1. Decide notebook, undated planner, dated diary or calendar. A dated
   diary dies on 31 December; an undated planner and a notebook do not.
   Done when the choice states the shelf life.
2. Size: A5 (148 x 210 mm) is the common desk size, A6 (105 x 148) a
   pocket size, B5 (176 x 250) a meeting size [judgment: ISO sizes from
   memory]. Done when the size is drawn on the sheet yield
   (`print-checks.mjs fit`; A5 at 3 mm bleed gave 4-up on 320 x 450).
3. Binding, with the book fixed by page count:
   - Stitched (saddle): up to 48 pages, above that as the printer
     confirms [judgment] (machine limit about 64 [S5224]); a multiple of
     4 pages [S5226]; flat opening poor; fits a slim planner.
   - Perfect bound (glued spine): even page count; spine = pages / 2 x
     leaf caliper plus cover [S5224] [S5225]; a hard-use book can
     crack: ask for PUR glue [judgment].
   - Sewn (thread-sewn sections): the diary standard, opens flat, lasts;
     sections usually 16 pages, so the count is a multiple of 16
     [judgment].
   - Wire-o or spiral: opens flat 360 degrees, any page count, wire
     colours; the holes eat the margin by 8 to 10 mm [judgment]. Fits
     a desk diary or a bilingual book used flat.
   Done when the binding and the count agree. Run here: `print-checks.mjs
   spine 192 100 --cover 1.5` returned 11.1 mm and "text on the spine
   possible"; `stitch 12` returned 12 pages, 3 sheets, none blank.
4. Cover: board 300 to 400 gsm wrapped in a paper or PU material, or a
   printed soft cover; foil or deboss on a PU cover (see
   [finishes](finishes-reference.md)); a ribbon, an
   elastic band, a pen loop. Done when each extra has a cost line.
5. Inside: paper 80 to 100 gsm uncoated for pen and fountain pen
   (check show-through, see [paper stocks](paper-stocks.md));
   ruling at 6 to 8 mm pitch in a light grey, 30 to 40 per cent [judgment].
   Page header: the year, the month, the week. Done when a sample
   page was written on with the client's pen.
6. The calendar. In the UAE the federal government weekend is Saturday
   and Sunday, with a four and a half day working week, and Sharjah's
   weekend is Friday to Sunday [S5220]. Starting point: week starts
   Monday for a business diary; the Friday-Sunday weekend varies; ask
   the client. Done when the weekend shading and week start match the
   client's own week.
7. Hijri dates: Islamic holidays are fixed by moon sighting [S5221], so
   a printed date may move by a day. Starting point: print the Hijri
   date small beside the Gregorian date when the client asks; print the
   holiday names with a footer line "Islamic holidays follow the moon
   sighting; the date may move by a day". Never claim the dates are
   official. Done when the footer is on every page that shows them.
   Gregorian dates come first (see [UAE angle](../../uae.md)).
8. Arabic or bilingual: an Arabic diary opens from the right; a
   bilingual one is two books back to back, or one book with
   mirrored pages. Choose by
   [bilingual options](../../frameworks/bilingual-options.md). Day names
   and numbers shape and order correctly in the setting check (see
   [Arabic setting](../../frameworks/arabic-setting-and-kashida.md)).
9. Company dates (anniversary, launch): confirm with the client and
   mark "to confirm" until signed.
10. Proof a physical dummy: a white dummy with the real stock and
    binding before the run, 3 to 5 days, or a digital proof and a
    printer's sample of the stock. Done when the client has held it.
11. Ship dates: a diary for 2027 needs delivery by early December
    (judgment; with Eid, plan earlier).

## Decision points

- A client wants a diary with every UAE public holiday: print the names
  with the moon-sighting line; do not state dates as final.
- A diary sold to the public: the client confirms registration or
  distribution rules; we state none.
- Heavy foil on a PU cover in summer: ask the maker about heat curl.

## Quality gate

Binding fits the count; page count a multiple of 4, or 16 for sewn;
weekend and week start match the client's week; Hijri shown only with
the moon-sighting line; Arabic setting passed; a dummy held; ship date
before the year starts; no claim of official dates.

## Choosing

- 500 staff gift notebooks, A5, no dates: sewn or PUR, 96 pages, 100
  gsm, debossed logo. Not a dated diary: it expires.
- 150 executive diaries, bilingual: sewn, flat-opening, ribbon, foil
  title. Not wire-o if the cover is premium PU and the binding hides.
- 3,000 branded wall calendars: offset, one sheet per month on a
  wire-o. Not a sewn book: too heavy to hang.
- A 40-page meeting pad: stitched or glued pad. Not sewn.

## Worked example (invented): Qamar Tutors, Dubai

Brief: 400 teacher planners, A5, week per spread, Gregorian with small
Hijri, school terms, bilingual.
Binding: wire-o, because the planner is used flat. 112 pages inside,
100 gsm uncoated, ruled 7 mm. A short school calendar page is left as
"to confirm" until the client sends term dates. A Hijri line shows on
each Monday with the moon-sighting footer. Why not stitched: 112
pages is above the stitch limit. Why not sewn: no flat open on a desk
with a book.

## Effort

Five hours, plus the dummy turnaround.
