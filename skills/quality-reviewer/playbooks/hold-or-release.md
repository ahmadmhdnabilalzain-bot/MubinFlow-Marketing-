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
  it, and no money is spent.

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
- **Live test of a phone, URL or QR**: the link is opened and the QR
  decoded in Chromium on the throttled phone profile (390 by 844,
  touch), with the date and result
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

## Decision points
- A hold that outlasts the piece's slot goes to the operations manager
  with the cost of waiting.
- An answer from an automated check overrules an unsure viewer, never
  a found problem the check has not seen.
- A hold lifted without its evidence is a rubber stamp: do not.

## Quality gate
Every held item has an input, an owner and a block.

## Output
A hold list in the review; the host's record shows `held`, not
`accepted`.

## Failure modes
- Holding everything and releasing nothing: the maker learns the
  reviewer is a queue.
- Holding clean assets for a blank log cell: a false hold.
- "Pass pending" with no hold: a pass is a pass.

## Effort
Ten minutes to write the hold list.
