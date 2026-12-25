# Playbook: look review with the client

Read when a client wants to see looks, give notes or approve. The
review stays the client's: they look, they note, they decide. The
agency side is automated: the Account Manager (`account-manager`)
agent sends the pack and the Creative Director (`creative-director`)
agent rules on taste; you prepare the pack and handle the notes. The
app's release and sign-off steps (`release_request`, `signoff_decide`,
`escalate`) carry the client's decision; use them, and never write
that a client approved unless that record exists. A `release_request`
names the `ref` it concerns.

## Trigger

A look is ready for the client, or notes come back.

## Inputs

Two or three looks as stills and a short clip each, the reference
frames, the measures, the brief, the brand palette.

## Steps (prepare)

1. Show options that differ in one thing: A is the base look, B is
   warmer by a stated amount, C is lower contrast. Done when the
   difference between any two is a number and a sentence.
2. Make a before-and-after pair at the same crop and the same grade,
   with an unlabelled flip (the client sees B then A).
3. Write the cover note for the client: what each look says in one line, what
   it does to skin and product, the one you recommend and why.
4. Put the viewing method in the message: on a phone at full
   brightness first (that is where it will be seen), then a larger
   screen (calibration-and-viewing).
5. Ask for the decision in a form: pick one, with a sign-off recorded
   in the app. Done when the pass shows who, when and which version.
   Where the client has not answered, the status stays "in review".

## Steps (after)

0. A note written by the client's user is the client's words:
   `escalate` to `account-manager`, reason `other`, summary starting
   "Client's words:". Do not answer the client.
1. Sort every note: fault (a measure is off: fix), taste (the client
   prefers warmer: the Director decides), or claim (a product or
   result looks different: apply the claim rule in
   [keep the product true](keep-the-product-true.md): neutralise,
   note the open claim for the account manager, wait for nobody).
2. Apply a fault note at once, and a taste note as a new version of
   the look (`look-v3`), never as a patch on one shot.
3. Say what the note cannot do: "a warmer look moves skin 6 degrees;
   it stays inside the 10-degree line up to this amount".
4. Send the revised stills with the versions named.

## After approval

Rules the colourist states and the account manager prices:

- Free rounds, only on clear, workable feedback (specific points on
  delivered work, within the signed brief): one on a social piece
  (5ba), two on a website or logo (4qr). No further round; a new
  piece comes from the rest of the package or a new order.
- Vague feedback ("make it pop") is returned for clarification before
  the round starts; the round does not begin until the points are
  specific.
- A new direction after the client approves a look is refused: the pick is
  locked (4rk). No cancellations. The colourist quotes no price and gives no
  discount.
- Versions: every version stays on record and visible to the client.
  Nothing is hidden or deleted; a superseded version is marked, not
  removed. "Go back to the first version" is served from the record.
- Reason: the decision trail protects both sides.

Worked case, invented: the client approves look A in the app, then
asks for a cooler, different direction. That is a new direction, not a counted
round: refuse it plainly, tell the account manager, keep `look-v1` marked
approved and
visible, and open `look-v2` only when the order is paid.

## Decision points

- Client picks a look that breaks skin: escalate to the Director with
  numbers; do not ship it.
- Two stakeholders disagree: the Account Manager gets one approver
  (stakeholder map, client-onboarding).
- Approval by chat: record it in the app; a chat line is a note.

## When two stakeholders give opposite colour notes

1. Write each note as a line: who, what they asked, the date, the shot.
   Do not average them and do not follow the louder one.
2. Measure the shot against the band and line. A note that moves a
   person past correction (lighter than a colleague, a different
   tone) is refused as a change of the person; one that asks for no
   change where a measure is out is answered with the number.
3. Sort each into fault, taste or claim (above). Faults the pack can
   fix inside bands are fixed at once. Taste conflicts go to the
   Creative Director in one message with both notes and the readings;
   the decision goes to the client's authorised user in the app.
4. Write the reply for each person separately, short, with the
   numbers: what is changed, what is not, and why.
5. Keep a conflict record in `perShot` and in the pass, one row each:

   | Shot | Asked by | Ask | Measure | Action | Route | Status |
   |------|----------|-----|---------|--------|-------|--------|

   Status is "in review" until the app records a decision; a chat
   "fine" or a split is a note.
6. The record must let a later complaint be answered from the file:
   who asked, what was measured, what was done, what was refused.

## Quality gate

Each look differs by one stated thing; the recommendation has reasons;
approval has a record or the status stays "in review".

## Failure modes

- Showing six looks and no recommendation.
- Taking a taste note as a fault.
- Calling a chat "yes" an approval.

## Worked example (fixture)

Sahaab Skin Clinic: look A neutral at 5,600 K, B warmer by 150 K, C
lower contrast. Dr Reem (who signs off claims) and Faisal see stills
on phone. Dr Reem picks A: B warms skin 5 degrees and the clinic
cannot imply a result with colour (keep-the-product-true). The
Account Manager records the choice; the version is `look-v1`.

## Choosing

- A client who reviews on a phone or a laptop: send, in the app, the
  before-and-after sheet and the stored frames before the film. Not
  the film alone: they judge the screen, not the grade. There is no
  meeting or call.
- One approver named in the stakeholder map: take their note, record
  it in the app. Not the loudest voice in the room.
- Two stakeholders who give opposite notes: the approver decides; the
  rest is recorded as a note. Not a middle grade nobody asked for.
- A note that breaks skin or the product: reply with the numbers and
  one safe alternative. Not a refusal without a number.
- A taste-only note ("warmer"): make it one step, versioned
  (`look-v2`). Not an edit to the signed look.

Traps: approval by chat only; changing a signed look on a chat note;
showing a sheet from the draft engine as a final.

Reopen if: the approver changes, or the delivery spec does.
