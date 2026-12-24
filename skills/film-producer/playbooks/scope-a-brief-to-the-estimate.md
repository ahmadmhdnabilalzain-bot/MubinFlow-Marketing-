# Playbook: scope a many-piece brief against the estimate

Verified: 2026-12-14

## Trigger

A client asks for several lengths, languages and shapes at once ("one
hero, two cut-downs, six bumpers, Arabic and English, three screens")
and the estimate was written for the hero. Also when a client says the
rest "is just editing".

## Inputs

The estimate in units from the host; the storyboard's shot count; the
deliverables rows from [plan the deliverables](plan-the-deliverables.md);
the step rules in
[takes and attempt budget](../frameworks/takes-and-attempt-budget.md);
the voice rule in `media-generation` (`voice.md`: one script, one step).

## Steps

1. Count files, then stop: files = pieces x languages x shapes. A
   hero, two cut-downs and six bumpers in two languages and three
   shapes is 9 x 2 x 3 = 54 files. Files cost editor time. They do
   not, by themselves, cost generation units. Done when the number is
   written and labelled "files, not units".
2. Count steps, which is what the estimate pays for: every shot, plate, voice
   track or repair that makes new media. Ask of each piece, in this order: does
   it need a picture that no master shot gives? does it need a line nobody has
   voiced? does it need a shape the master crop cannot give? Done when each
   piece has three yes or no answers.
3. Price the yeses. A cut-down built from master shots and master
   lines is an edit: 0 steps. A line nobody has voiced is a voice step,
   but all new lines of one language read in one script are one step
   (`voice.md`), so six bumper lines are 2 steps (one a language), not
   12. A shape whose action falls outside the crop is a second
   composition: each new shot is a declared step.
4. Sum: shots + voice + music + second compositions. Compare with the estimate.
   Worked case, Mirsaal Dates (fictional), estimate 24 units at one unit a
   step: 14 hero shots + 2 voice reads (hero, ar and en) = 16 (the bed is a
   licensed track, no step). Six bumper lines, two languages: +2 = 18. Left: 6
   units. Done when the sum and the remainder are written.
5. Test the shapes before promising them: lay the 9:16 and 4:5 crops over every
   storyboard frame. A frame where the product or the face leaves the crop is a
   second composition. If 3 of 14 fail, that is 3 units: 18 + 3 = 21, still
   inside 24, with 3 left. If 7 fail, 25: over. Done when each frame is marked
   "crop holds" or "recompose".
6. Set the figures of the plan beside the sum: plan figure = sum x 1.1;
   ceiling = estimate x 2 (the product's rule). Never "use the
   ceiling to fit". Done when both are written.

7. When the client names a budget and unit rates (a rate per edit
   minute, per shot, per voice read), price the scope at the client's
   rates. Do not decline to put a rate on it. (a) Price every row:
   quantity x the client's rate. (b) Sum the rows that are editing and
   the rows that make new media; give each as a share of the budget.
   (c) Show which rows the client's "just editing" covers and which it
   does not, and what remains after the new media. (d) Label every
   figure "at the client's rates"; the agency price is the catalogue's
   fixed price, never worked from these rates, and no quote is sent. Done when
   every row has a price, both shares and the remainder are written, and each
   is labelled. Worked case, Hayat Family Clinic, Abu Dhabi (fictional): budget
   AED 30,000; the client's rates are 1,500 per edit minute, 2,400 per new
   shot, 800 per voice read. Rows: hero film 60 s cut from supplied footage, 1
   min = 1,500; 30 s cut-down, 0.5 min = 750; two 15 s cut-downs, 0.5 min =
   750; six new waiting-room shots = 14,400; four new voice reads (two lines,
   two languages) = 3,200. Editing is 3,000 (10.0% of the budget); new media is
   17,600 (58.7%); together 20,600 (68.7%), at the client's rates. Left: 9,400
   (31.3%). "Just editing" covers the 3,000 only; the 17,600 is new pictures
   and voices. The sector document held from intake stands, and the reply
   claims nothing is cleared.

## Decision points

- Sum inside the estimate with at least 10 per cent spare [judgment]:
  accept; reply with the table below; lock the list.
- Sum inside but spare under 10 per cent: accept only if the three
  riskiest steps already have a fallback that costs no paid call.
- Sum over: do not trim attempts. Offer in this order: (1) fewer bumpers
  reading existing hero lines; (2) one shape recomposed in the edit with a
  tighter crop of the same shot; (3) a new order for the extra pieces, paid
  first. Say which the client chooses and by when.
- The client's "just editing" is right for cut-downs and wrong for
  new lines and new compositions. Say so with the counts.

## Output

A reply with one table (piece, new picture, new line, new shape,
steps), the sum against the estimate, the one decision the client must
make, and the date the deliverables lock. After lock, a new piece is a
new order, paid before work (see
[plan the deliverables](plan-the-deliverables.md)).

## Quality gate

Files and steps are never mixed in one number; every "0 steps" row names
the master shots and lines it reuses; the remainder is written.

## Failure modes

- Quoting 54 files as 54 units, or 14 shots as the whole estimate.
- Counting each bumper's voice as a step per file.
- Promising a shape before the crop test.
- Letting a third hook in because "it is only a cut".

## Effort

Thirty minutes with the storyboard open.

## Traps

- Calling a new line "editing": a cut-down reads an existing line, a new
  line is new work with its own count.
- Counting pieces, not new pictures, lines and shapes.
- Spare of 10 per cent that is all in the cheapest class.
- Promising the extra piece before the host's priced estimate.

## Choosing

- **Accept and lock** fits a sum inside the estimate with 10 per cent
  spare [judgment]; **accept with fallbacks** fits a thinner spare only
  when the three riskiest steps have a free fallback.
- **Fewer bumpers on existing hero lines** is the first offer when the sum is
  over; **one shape recomposed with a tighter crop** is second; **a new paid
  order** is third. Trimming attempts is never offered.
- **"Just editing"** is right for cut-downs and wrong for new lines and
  new compositions; say so with the counts.
- **A change after lock** is a new order, paid before any work.
