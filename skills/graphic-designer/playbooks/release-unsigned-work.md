# Playbook: release unsigned work

Verified: 2026-12-14

## Trigger

Someone asks for files that have not been signed off: "just send the
drafts", "the lead likes it on WhatsApp", "the Director is away". Also
when a supplier or a scheduler is waiting on a piece.

## Inputs

The `design-deliverable` or its draft, the named approvers on the job
record (client side and ours), the access rules in
[compliance](../../compliance/SKILL.md) (media access: Level 2 holds
unreleased work), the deadline and who is waiting.

## Two rules that decide everything [judgment]

1. A signature is the named approver's own written words, on a channel
   that shows who wrote them. A colleague's "looks great", a relative's
   voice note or an assistant's "boss is happy" is a comment. A voice
   note counts only when the approver confirms its words in writing.
2. Refusing is not the procedure. Unsigned work can leave the studio
   as a controlled draft, never as final files. Final files, anything
   public, paid or scheduled to publish wait for the signature.

## Steps

1. Name the two signatures and check each. Ours: the Creative
   Director signs the `design-deliverable`. The client's: the person
   the record names. Done when both names and the state of each
   (signed, not signed, who last wrote) sit in one line.
2. Find who may sign for an absent signer. Only a delegate named in
   writing before the absence counts; none named means the work waits
   and the Account Manager tells the client's authorised user that day.
   Done when a name and the written delegation are on the record, or
   the gap is reported to the Account Manager.
3. Decide the kind of release the recipient needs:
   - to look at it: a named review link, Level 2, an expiry;
   - to test a schedule or a layout: a controlled draft;
   - to publish, print, pay or send: not available unsigned.
   Done when the need is written in a sentence.
4. Make the controlled draft. Every frame carries "DRAFT, NOT
   APPROVED" across it at 30 per cent or more of the frame width; the
   file name ends `-draft`; size is the proxy, not the master; no
   source files, no fonts, no licensed pictures beyond the proof use.
   Done when no frame can be mistaken for a final.
5. Send it only to a named person under a written confidentiality
   term, by a named link with an expiry two days after the date the
   decision is due. Done when the access list shows name, term, expiry.
6. Prepare, do not release: the Creative Director or the client's
   approver releases the draft in writing. Done when the release is
   on the record; until then the draft stays internal.
7. Tell the recipient in three lines: what they have, what it may be
   used for, what the final needs. Done when they have replied "seen".
8. On signature: replace the draft with the final, switch the draft
   link off, and log who signed, when and in which words. Done when
   no draft is still reachable.

## Conflicts, season and claims [judgment]

Work these steps before building and again before the notes go out.

1. Write the conflict register before you build: every place two
   values differ (language against language, brief against copy, two
   prices, offer terms, size or volume, a claim stronger in one
   language). Done when each row shows both values, where each came
   from, and the file and language it touches.
2. Hold both values. The layout slot carries a visible placeholder
   "CONFLICT: A or B" in every file and in both languages. Never
   overwrite one language to match the other and never pick: the copy
   is the client's. Done when no file shows a single value for a row
   in the register.
3. Check claim strength. A claim worded more strongly in one language
   than its twin ("free of" against "no added") is a conflict, not a
   translation choice; the stronger wording needs the client's
   evidence, and `compliance` reads it for what to ask. Done when
   each claim pair is marked equal or entered in the register.
4. Season check. Read the offer window and each hand-off date, then
   the ranges from `../../uae-market/calendar-moving.md`,
   `calendar-fixed.md` and `working-week.md`, and apply by reading
   `skills/graphic-designer/scripts/window-clash.mjs <start> <end>
   <name:start:end>...`. A range sharing one day counts. For every
   overlap list the consequences with the dates: the opening-hours
   line, daytime eating or drinking pictures in the fasting month, a
   sale ending inside a closure, delivery cut-offs. Moving dates are
   estimates until announced; say so. Done when each overlap has its
   dates and its consequences in the notes.
5. State the carousel order and the swipe direction in the notes (see
   the social playbook, Direction). Done when both are written.
6. List each unavailable brand font and the stand-in used.
7. A client change to an approved claim. Hold the files. Question the
   supplied figure against the client's own document. Offer the
   unchanged signed claim. The change uses the free round if unused,
   else is a new order, paid first (4qr); state no figure. Ask the client's
   authorised user for written confirmation that the client holds whatever
   approval the claim needs. The agency neither holds nor judges that approval;
   compliance is read for what to ask. A matter the protocol sends
   upward is settled by the managing director, never sent to the
   owner (4gi). Done when the held files, the offer, the request-routing
   price and the request for confirmation sit in one note.

Worked example: `examples/mazaya-sale-conflicts.md`.

## Decision points

- The deadline cannot move and no signature will come: offer the
  fallback in writing (a later slot, a smaller piece, last year's
  signed template) and record who chose it. Never post to meet it.
- The client's lead pushes: the answer is the same, with the next step
  and a time. Pressure is logged, not obeyed.
- A third party (cousin, agency, printer) asks: they get what Level 2
  allows and no more.

## Quality gate

No unsigned final exists outside the studio. Every draft is marked,
named, expiring and on the access list. Two signatures or a recorded
delegation back every final.

## Output

The draft or link, the access line, the three-line note, the log entry.

## Failure modes

- A watermark small enough to crop.
- A draft link with no expiry.
- "Signed" taken from a chat reaction.
- A scheduler set up with the final master "just in case".

## Effort

Twenty minutes; the wait is for the signature.

## Choosing

- Someone wants to look: a named review link at Level 2 with an
  expiry. Not an attachment that travels beyond the named person.
- A scheduler or supplier needs to test a layout: a controlled draft
  marked as unsigned. Not a final-named file.
- Anything to publish, print, pay or send: not available unsigned.
  Near alternative: a written delegation from the client, if the
  signer is away and named a delegate beforehand.
- A voice note says "approved": it is a comment until the approver
  confirms in writing.
- A deadline: say what the signature gap costs and who can close it.
  Not a late file renamed "final".

## More traps

- Draft watermark cropped out of a screenshot and posted; label the
  file name and the page, not only an overlay.
- A WhatsApp "looks good" from a colleague of the signer; that is not
  the signer.
