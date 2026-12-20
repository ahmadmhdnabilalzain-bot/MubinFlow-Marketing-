# Playbook: run the confirm gate

## Trigger

A fact on the data sheet is `to confirm`, or an item would show a
licence line, TRN, certificate, award, regulated claim or a person's
photo. No such fact enters a print or public file until it is confirmed.

## Inputs

The data sheet, the client's documents, the sector, the item list.

## Steps

1. Run the list below against the sheet. Done when each governed fact is
   named and sorted: `confirmed`, `to confirm`, or `not shown`.
2. For each `to confirm` fact, write one plain question to the client:
   what it is, where it goes, who confirms. Done when each question can
   be answered with a yes, a correction or a document.
3. Leave a visible slot in the layout with a note, not a guessed value.
   Done when proofs show the slot marked "to confirm" and the print file
   is not made.
4. On the client's yes, record who, when and the document. Done when the
   status changes in the sheet and the log shows the evidence.
5. Regulated sector: send the wording to `compliance` before the client
   sees a proof. Done when its answer is on file.
6. Put the responsibility words in the hand-off note, in these terms: we
   laid out what you gave us; you are responsible for what it says and
   for what your licence allows. Done when the note carries them.

## What is gated [judgment]

Licence number, authority and expiry; trade name spelling; licensed
activities against services shown; registered address; TRN; e-invoicing
fit; printed bank details; any stamp or seal; signage wording; free-zone
or mainland identity; certificates, memberships, awards; client logos and
project names; photos of people; regulated claims; national emblem,
flag, rulers' images and religious text; medical titles and facility
details; staff personal data; bought photographs and fonts; QR
destination; Hijri dates. Who confirms each is in
[what we never state](../frameworks/what-we-never-state.md).

## Logo package: card and stamp

- Stamp: the licence is taken for the invoice only (4gh); the stamp is
  the exception (4hw): no trade licence copy, no stamp. Trade name (English and
  Arabic), licence number and emirate come from the licence copy and
  are `to confirm` until the client says yes against it.
- Card QR link: `to confirm` until the client gives it; the code is
  tested on two phones before hand-over.
- Card person details: each person's agreement to print, as on the
  data sheet.

## Decision points

- Client says "just use the number from our website": the website is not
  the client's confirmation. Ask them to confirm the digits in writing
  from the licence.
- Client wants a certificate shown that they are renewing: show only what
  they hold today, with the body and number as their document shows;
  never imply a pending one.
- Client asks you to decide whether a claim is allowed: that is for the
  client with `compliance` and the regulator; you record the answer.
- National emblem, flag or a ruler's image: `compliance` first, always.

## Quality gate

Search every output for a licence number, TRN, certificate or figure
that has no `confirmed by client` status on the sheet. Zero found.

## Output

A confirm log in the format stated here: fact, value, question, who
answered, date, document. Held in the job record.

## Failure modes

- A confirmed fact is edited later in a layout and not on the sheet.
- The client confirms by phone and nothing is written down.
- A slot note leaks into a print file; check the final PDF for the word
  "confirm".

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Effort

One hour a round; the wait is the client's.

## Choosing

- Confirm digits in writing from the licence: a number "from the
  website". Misfit: the website as proof.
- Show only what is held today: a certificate in renewal. Misfit:
  implying a pending one.
- Route to compliance: emblem, flag, a ruler's image or a claim.
  Misfit: deciding it ourselves.
