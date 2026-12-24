# Playbook: a fault on live or queued assets

Verified: 2026-12-11

## Trigger

Someone reports a fault in work that is live, scheduled or already at
a printer: broken Arabic letters, a wrong price, a wrong logo, a
missing legal line. The report names one fault. Assume there are more
until the audit says otherwise.

## Inputs

The export log, the signed copy deck and price list, the list of every
asset out in the world (channel, placement, state), the native files,
and the name of the client's authorised user (LEDGER 4a).

## Rules that do not bend

- The designer does not publish, schedule, push, pause or replace
  anything live. Fixed files are prepared and handed over; the client's
  authorised user releases them, and the role that runs each channel
  (Social Media, PPC, the screen operator) puts them out. On a client's
  website the client swaps the file; we supply it.
- Fix from the signed source. Copy and prices are relinked from the
  signed deck by token, never retyped.
- Scope comes from the signed deck, not from the report. The report is
  where you start looking, not where you stop.

## Steps

1. Freeze and stop the spread (10 minutes). Tell each channel's owner
   at once: `escalate`, reason `stop-rule`, `urgent: true`, with the
   facts and a request to hold anything queued that is not yet live.
   You do not touch the scheduler. Done when each owner is told.
2. Open the cause before the fix (15 minutes). Read the export log for
   the font used, the template version and the machine. One cause often
   explains many files; a second cause often hides behind it. Done when
   you can say "every file made on that machine after that date".
3. Audit all assets against the signed deck (40 minutes), in a table:
   asset, channel, placement, language, state (live, queued, printed),
   Arabic shaped or not, price shown, signed price, other copy matches.
   Done when every row is filled; a row not looked at says Not known.
   Then a scope table keyed by the signed deck, one row per signed
   token (price, legal or licence line, name, date, contact):

   | Token | Signed | Carry | Right | Wrong | Not known |
   |---|---|---|---|---|---|

   Method: for each token, count the files that should carry it, those
   that show it right, those that show another value, and those not
   looked at. The
   scope is every file in a wrong or Not known cell, not the file in
   the report. Done when right + wrong + not known equals the
   files that should carry it.
4. Rank by risk, then by reach (decision, not taste):
   1. A wrong price, claim, licence number or legal line: a price claim
      error. Tell `compliance` and the account lead at once, in
      writing, before you fix the lettering.
   2. Broken Arabic or a wrong name on the placements with most reach.
   3. Everything else, by reach.
5. Fix in that order. Relink copy and price from the signed deck;
   embed the licensed face and check its licence covers the use
   (`licensing.md`). Save as new version numbers; the superseded files
   stay, marked SUPERSEDED, never overwritten. Done when the new set is
   in its own folder with the old set beside it.
6. Prove each fix, per file, never by sample:
   - Arabic: OCR read-back matches the signed text; shaping check shows
     joined letters; no tracking or isolated forms.
   - Price and numbers: extracted text equals the signed token.
   - Look at each file at placement size (a story at 360 px wide).
   Done when the table shows pass for every row and Not looked at for
   none.
7. Hand over: files, the table, the list of what each channel role
   must swap, and the client note for the `account-manager`. Time to
   swap on screens, networks and printers is Not known until the
   operator or printer confirms.
8. The `account-manager` tells the client once (note below). Then
   update the table as channel roles confirm each swap. Done when
   every row is confirmed out or marked Not known with who holds it.
9. Write cause and prevention, no blame (below).

## The client note

Short, factual, in the client's language first. Four parts: what is
wrong (one sentence each fault), what is done (files ready, proved),
what needs their release and by when, and what is not known. No
blame, no guess at how many people saw it, no promise of a time you do
not control. A fault found by the lawyer gets the same note, not a
longer one. Never say the files are approved or compliant.

## Cause and prevention

State the cause as a mechanism ("the Arabic face fell back to a system
font on the export machine"), then three guards:
1. A font preflight on every export that fails when any face is not the
   embedded brand face.
2. Prices and legal lines pulled from the copy deck by a token, so no
   template carries last year's number.
3. An automated read of every exported file against the deck before
   hand-off: OCR for Arabic, text extraction for numbers.

## Quality gate

Table complete; price error raised before lettering; no retyped copy;
proof per file; superseded files kept; nothing published by the
designer; unknowns listed; client note handed to the `account-manager`.

## Worked example

`examples/incident-qahwa.md`.

## Failure modes

- Fixing the reported fault and stopping.
- Re-exporting and pushing through the scheduler to save time.
- Retyping the price by hand from memory.
- Proving one file and assuming the rest.
- Hiding the second error so the first looks smaller.
- Overwriting the bad files, so the record is lost.

## Effort

Audit and fix of about 40 files: two to three hours with the export
log, signed deck and native files to hand. Waiting for release and
swaps is longer and is not yours to estimate.

## Choosing

- A live asset with a wrong price or claim: ask its channel owner to
  take it down or pause, then fix, and report. Not an edit in place
  with no record.
- A fault at the printer: stop the run if it is not started; report
  cost if it is. Not a quiet reprint.
- Several faults suspected: audit the whole set. Not only the one
  reported.
- An external publication: the owner of the channel acts; the designer
  supplies the corrected file.
- Near alternative: a visible correction; it costs trust but is
  sometimes the only way for a published claim.

## Traps

- Fixing the file without finding why the fault passed the check.
- A client note written before the facts are checked.
