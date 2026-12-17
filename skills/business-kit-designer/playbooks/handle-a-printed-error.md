# Playbook: handle an error found in printed work

## Trigger

A printed batch has arrived and the client reports one thing wrong, or a
fact in print differs from the signed data sheet. A print-production
desk runs this as a recall: facts, a full comparison, a new proof, an
hour-by-hour plan, no blame, no hidden fix.

## Inputs

Photographs or scans of the printed items, the signed sheet version, the
job log with every release and its time, the printer's reprint quote and
cut-off, the date and hour the pieces are needed.

## Steps

1. Take the report as one symptom. Do not fix the thing reported. Done
   when the note says "reported: X; full comparison follows".
2. Compare field by field: every field on every item, printed against the
   signed sheet. Table columns: field, printed, sheet, result (differs
   or matches). Include the fields the client did not mention and mark
   the matching ones as controls; they prove the method worked. Done
   when no field of any card, name or code is unread.
3. Compare at character level. Look for transposed digits (0153 against
   0135), a changed title, a long bar (tatweel U+0640 or stretching)
   inside an Arabic name, a changed spelling, and the destination of
   every QR. A code is decoded and read, not judged by its picture.
   The sheet holds clean text; a bar in a printed name is a fault.
4. Read the log for the cause the record shows. Which file went to the
   printer, its version and release time, and which later version
   existed. Separate a change of fact (the sheet moved on) from a
   release error (the wrong file went). Where the record does not say
   who filled a field or why, write "not in the record"; do not guess.
5. QR on a host we or the printer control and that expires: the code
   must be rebuilt to an address the client owns, then scanned on two
   phones, decode equal to payload.
6. Refuse a sticker, and price it in step 8. A title that is still
   readable, or a code that is covered, fails the fact and the scan.
   Governed facts (a medical title, for example) mean those items are
   held back from use.
7. Rebuild from the signed version, not from the printed file. Name the
   new file with its version. Compare every field again; say "checked by
   automated readers", never that a person checked.
8. Cost every remedy, the refused one too. Build a remedy table:
   option, what it fixes, cost, delivery date against the date needed,
   risk. Rows: full reprint; express reprint (reprint price x (1 +
   express uplift), rounded to whole dirhams); partial reprint of the
   affected item only; correction by redirect only, where the code's
   address is ours or can be repointed at no print cost; and a sticker,
   listed and refused with the reason and its cost shown beside it, so
   the client sees why not. Costs are the printer's quote; our own work
   is the owner's fixed price, AED, no discount (4ml). An option that lands
   after the event is not an option. Mark the recommended row; the
   client chooses among costed options. The cut-off hour is part of
   the plan.
9. Write the hour plan backward from the deadline, with the authorised
   person's approval and order placed before the printer's cut-off. We
   do not contact the printer; the client's authorised person orders.
10. Who pays is a money decision for the owner or Director: give the
   record and a recommendation, make no promise to the client and do not
   tell the printer it was their error. The printer printed the file
   it was sent.
11. Archive the wrong version with its number in the file name. Keep the
   incident note free of blame and of a guessed cause.

## Decision points

- Items already in the client's hands: ask them to hold them back; do
  not tell them what is safe to hand out.
- More than one error: a full reprint of every affected item, not the
  reported one alone.
- Cause unknown: say so and give the next place to look.

## Quality gate

Every field compared; controls recorded; cause as the record shows;
remedy table with costs and dates;
plan with hours; sticker refused and priced; payer left to the owner; no person
said to have checked.

## Output

Incident note, corrected-field list, hour plan and the messages to the
client and Director, in `design-deliverable`.

## Failure modes

- Ordering a reprint of only the card that was reported.
- Blaming a person or the printer in the note.
- Letting the printed cards be used "just for the opening".

## Effort

An hour for the comparison and note; the plan runs on the clock.

## Choosing

- Full reprint: more than one error, or items already handed out.
  Misfit: one wrong field on one small item, where a partial reprint of
  that item costs less.
- Express reprint: a hard event date inside the standard lead time.
  Misfit: no date pressure; the uplift buys nothing.
- Redirect only: a wrong QR destination on a host the client controls.
  Misfit: a wrong printed fact, which a redirect cannot fix.
- Sticker: refused and priced so the client sees why; it fails a
  readable wrong title or a covered code.
