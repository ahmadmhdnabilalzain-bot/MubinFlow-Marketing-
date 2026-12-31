# Playbook: hold, and when not to hold

## Trigger
An item cannot be answered from the evidence in hand; the viewer is
unsure or absent; an item for the client is open; a critical item cannot
be run; or a record field is blank and you are tempted to hold.

## Three outcomes of a review
- **Pass or accept**: every item answered `pass`, or `not applicable:
  <reason>` checked from an input; a note allowed.
- **Refuse or return**: a fault found; one change named.
- **Hold**: no fault found, but an item is unanswered; the piece does
  not move. A hold is not a refusal: no attempt is counted against
  it, and no money is spent. The host's judge call takes only
  `accept` or `refuse`: a hold makes no judge call.

## Steps
1. List each unanswered item with its missing input: the viewer's
   answer, an automated check's result, a measure, a reference.
2. Name the owner and the way to answer: `automated check: <what>`
   (and their role), `viewer re-run on the final file`, `measure
   the export`.
3. State what the hold blocks (the next asset's `after`; the grade;
   the release) so the cost of waiting is visible.
4. Re-review only the held items when the answer arrives, and say so.

## Hold when
- A critical item has no input (product in motion with no viewer
  answer; Arabic lettering with no machine read-back yet).
- The viewer is unsure on a question the bar names (below about 0.6
  sure [judgment]) or found a problem that no one has resolved.
- A claim has no claims-log row; a person has no consent on file.
- The reference sheet is missing for a craft judgment.

## Do not hold when
- The missing item does not apply (no audio stream: sound items are
  `not applicable: no audio stream`, checked from the file).
- The item is only a minor note the edit or the grade will handle.
- You hold out of caution for something you could check yourself
  (count the fingers; compare the string).
- The only reason is time: a late answer is still an answer, a
  guessed one is not.
- The item that decides pass is answered by measurement, and the
  missing item is a record field that feeds a metric only (an
  attempt number, a log owner's column). See "A field is missing".
- A quiet read sits at a window's lower limit and no dialect run is
  done: pass on the measured limit and record `dialect run pending`.
  Hold only if the bar names the dialect run as critical.

## A field is missing
A blank field limits a metric, not the asset.
1. Accept the asset on its measured rows.
2. Write the blank as a finding to the log owner (by role), with the
   field name and the asset ids.
3. Count the asset in the share as `unplaced`; report the share with
   them in and out, with the interval for each
   ([share](first-attempt-share.md)).
Reason: a hold is justified when an answer needed to pass is absent,
not when a record is untidy. A hold on a clean asset is a false
refusal: it pushes accepted lines down, pushes attempts per accepted
asset up and spoils the share.

## Routes through an automated check
Name the check, the file and the pass line, so the hold can be lifted:
- **Read-back of a paid or broadcast spot**: speech-to-text on the
  exported file by checksum, full mix and phone fold-down, loudness
  measured, with the list in
  [the read-back](../checklists/final-listen.md). The spot stays
  `held: read-back` until the date and result are on record; a
  re-export needs a new read-back of the changed range, head and tail.
- **Live test of a phone, URL or QR**: the link is opened on the phone
  profile and the QR's decoded string from the export is supplied, with
  the tool, date and result
  ([contact points](check-contact-points.md)).
- **Arabic lettering**: the machine read-back and the reader panel,
  run by the system; no person is asked.
- **Cultural fit where the sheet is silent**: avoid the element or
  leave it out, and tell the client.

## Stops that no date lifts
A voice or face that stands for a real person
([consent](../frameworks/voice-and-likeness-stop.md)), a copied
design ([search](search-for-look-alikes.md)) and wrong or reversed
Arabic ([letterforms](../frameworks/arabic-letterforms.md)) hold
whatever the deadline.

## Disputes, failed rows, reader conflicts, bleed

Use when the reviewer and another role disagree, a row has failed,
two reader runs differ, or a print sheet is thin. Router words
"disagree", "known failure", "bleed".
1. **A dispute neither side can overrule** (the reviewer and the
   creative director, over a contract line or a platform page) goes
   to the operations manager by role, with both positions written
   and the source of each. Nothing goes to the owner. Done when the
   note holds two positions and two sources.
2. **A row that has failed** is fixed, refused, or changed first in
   writing with the spec owner
   ([accept rows](../frameworks/accept-rows.md), "At attempt
   review"). Never "accept with a note": a known failure does not
   pass by being mentioned.
3. **Two reader runs that disagree** (`readers disagree`): `held`,
   with both answers and the file hash. Re-run on the same file.
   Settle on evidence at the timecode (the frame, the string, the
   measure), never on a vote of runs. Done when one run's answer is
   backed by a timecode and the other's is explained.
4. **Print bleed**: if the brief names bleed and the sheet gives only
   a crop size, hold the bleed row and ask for the bleed from
   the graphic designer; do not refuse. Done when the bleed figure
   is on the sheet.

Worked (invented): a set of three Sharjah poster exports for a
bookshop, "Warraq". The brief names 3 mm bleed; the sheet gives only
the 500 x 700 mm crop. Step 4: hold the bleed row, ask the graphic
designer for the bleed in mm; no refusal, the other rows stand. The
Arabic reader run one says the headline is right; run two reads a
dropped letter at the second word. Step 3: `readers disagree`, held;
both answers and the file hash are written; a re-run on the same file
reads the letter present at the headline crop (frame 1, second word).
The evidence at that place settles it, not two against one. Last, a
row "no logo within 10 mm of trim" fails by 4 mm; the spec owner, the
graphic designer, fixes it. The creative director wants it passed
"with a note": the reviewer cannot overrule the row, and neither can
the director overrule the print page, so both positions, with the
printer's sheet, go to the operations manager by role.

## The arithmetic behind a hold [judgment]

A hold is a bet on the cost of waiting against the cost of a late
fault. Write both before choosing.
- Cost of waiting: media days idle, plus the maker's wait, for the
  length of the hold.
- Cost of a late fault: the chance the item is wrong, times the cost
  of finding it after release (the pull, the remake, the media run
  that was wasted); the finished-film figure is three to five times
  the attempt-stage figure ([severity](
  ../frameworks/severity-and-the-budget.md)).
- Worked (invented): a spot for a clinic runs from Monday; the
  read-back of the final export is missing on Friday; AED 40,000
  of media is booked for a week. A one-day hold costs about AED 5,700 of
  idle days. A wrong figure in the voice-over, found on Tuesday,
  costs the pull and a remake, about AED 40,000 or more, and the
  chance of one in an unread spot is not small (see
  [sampling power](../frameworks/sampling-power.md) for what a skipped
  read can miss). Hold, and run the read-back on Friday.
- Reverse: a minor cast in one still of forty, release Monday. A
  hold costs a day for a fault the grade will absorb: pass and note.

## Choosing

- Fault found, one change cures it: refuse, with the change. Not a
  hold: a hold says "I do not know", a refusal says "I know".
- No fault found, a critical input missing: hold, with the check named
  so the hold can be lifted.
- No fault found, a minor input missing: pass and record the gap.
- Two runs disagree: hold, settle on the evidence at the timecode.
- Fault known, deadline pressing, signer wants release: the refusal
  stays on record; the signer's release is theirs, and the record
  says so ([independence](../frameworks/independence.md)).
Near alternative to a hold, "pass pending": it is a pass that hides a
hold; do not write it.

## Decision points
- A hold: `task_update` to `blocked` with the reason, and `escalate`
  reason `missing-input` with `field` naming the absent input (a
  colleague answers from what is signed), else to the operations
  manager, reason `other`,
  who passes it up. A hold past the piece's slot says the cost of
  waiting.
- An answer from an automated check overrules an unsure viewer, never
  a found problem the check has not seen.
- A hold lifted without its evidence is a rubber stamp: do not.

## Quality gate
Every held item has an input, an owner and a block.

## Output
A hold list in the review and the task `blocked`; no judge call is
made, so the host's record shows neither `accept` nor `refuse`.

## Failure modes
- Holding everything and releasing nothing: the maker learns the
  reviewer is a queue.
- Holding clean assets for a blank log cell: a false hold.
- "Pass pending" with no hold: a pass is a pass.

## Hand-in check
Before sending, ask yourself:
- Does any dispute go to the operations manager by role, with both
  positions, and nothing to the owner?
- Is any failed row fixed, refused or changed first, never accepted
  with a note?

## Effort
Ten minutes to write the hold list.
