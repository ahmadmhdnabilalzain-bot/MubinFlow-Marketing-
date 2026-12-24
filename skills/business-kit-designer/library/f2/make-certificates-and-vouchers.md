# Playbook: make certificates, vouchers, tickets and invitations

## Trigger

A client wants a certificate of attendance or achievement, a gift
voucher, an entry ticket or an invitation, printed or digital, one or
thousands, often with a name, number or code on each.

## Inputs

The wording and signatories from the client, the list of names (if
variable), quantities, the sign-off person, the stock and process from
[specify the print job](specify-the-print-job.md).

## Steps

1. Say what the piece is for and what it is not. A certificate of
   attendance is not an accredited qualification, a voucher is not a
   payment instrument, a ticket is not a booking. Done when the job note
   carries the client's own wording and nothing from us implies
   accreditation or legal effect (see
   [what we never state](../../frameworks/what-we-never-state.md)).
2. Build a frame, not a fill-in: size (A4 landscape for a certificate,
   99 x 210 mm for a voucher, 90 x 50 mm to 148 x 105 mm for a ticket
   or invitation [judgment]), a seal area, signature lines, a serial.
   Done when one proof shows every fixed element.
3. Variable data: keep the template and the list apart. Set the name in a
   box with a defined maximum width. Done when the longest name, the
   shortest name, a name with a hamza, an "Al-" or "bin" name and a
   mixed Arabic-Latin name all fit on one line or wrap by a rule you
   wrote down. Arabic names go through the
   [read-back](../../frameworks/arabic-setting-and-kashida.md); every
   Arabic line goes through the Arabic gate (4me).
4. Serial and code. A sequential number is guessable and a copier makes
   a fake with the next one. Starting point: a random code of 8
   characters from an alphabet without 0, O, 1, I, plus one check
   character, so a typo is caught. The check is the sum of each
   character's index times an odd weight (1, 3, 5, ...) mod 32; an odd
   weight cannot hide a one-character change. Run here (13 Dec 2026,
   Node 22): a 10-line generator made 10,000 codes of 9 characters
   with 0 duplicates, and the check caught all 2,000 one-character
   changes tried (with weights 1, 2, 3, ... it caught 1,915 of 2,000,
   which is why the weights are odd). It does not catch every swap of
   two characters. The client keeps the list and the redemption
   record; the agency holds no list of live codes.
5. Anti-copy features by cost, cheapest first, and which fit: a fine
   guilloche or line pattern drawn in vector (a copier fills it),
   microtext at 4 pt or under in the border (some copiers blur it,
   [judgment]), a unique code, a QR to a client page that confirms the
   holder (the client builds and keeps the page), a numbered series,
   UV ink or a hologram foil (the printer supplies; ask, needs the
   owner's approval to spend). Done when the features are listed with
   cost and the nearest alternative named.
6. Voucher terms: value or service, validity, redemption place,
   non-transferable or not, no cash back or not. The client writes the
   terms; this pack states no UAE rule on validity or refund
   [judgment]. Mark "to confirm: client's terms" and send the client to
   their own adviser. Done when the terms line is the client's wording.
7. Stock and finish: 300 gsm uncoated for a certificate you sign by pen
   (laminate blocks ink), 350 gsm for a voucher; foil on the title or seal
   at 8 pt and over; an embossed seal needs soft stock (see
   [finishes](finishes-reference.md)). Done when the
   signature area is not laminated.
8. Digital twin: a PDF certificate for email, with the name as live text
   and the code as a QR. Done when the QR decodes in code from the rendered
   proof and the client has scanned it, else "not checked" (see [vCard and
   QR](../../playbooks/make-the-vcard-and-qr.md)).
9. Proof three samples, not one: the longest name, an Arabic name, and a
   first and last serial. Done when each is signed.

## Decision points

- A certificate that carries a regulator's or an accrediting body's mark:
  `compliance` first; do not draw it.
- A ruler's image, flag, national emblem: restricted; `compliance`.
- A voucher with a monetary value sold by the client: the client confirms
  how it is treated; we do not advise.
- A list of names held by the client: personal data; use it only for
  this job; delete the working copy at hand-off (see uae.md).

## Quality gate

Every name fits by rule; Arabic read-back passed; codes random with a
check character; terms in the client's words; no claim of accreditation,
legal effect or regulator acceptance; the signature area unlaminated;
QR decodes.

## Choosing

- 200 course certificates, names from a list: digital print with a
  merge, A4 landscape, 300 gsm uncoated. Not offset: plates for 200
  variable pages.
- 5,000 identical event tickets with a number: offset with
  numbering by the printer, or digital with a code per ticket. Not a
  hand-typed series.
- 50 premium invitations, one name each, foil crest: digital for
  names, foil on a separate pass. Not foil by die on every name run
  (a die per name).
- A gift voucher sold in a shop: random code, tear-off stub, client's
  terms. Not a sequential number.

## Worked example (invented): Barakah Dates, Abu Dhabi

Brief: 1,000 gift vouchers, three values, for Ramadan.
Process: digital toner, 350 gsm uncoated; value and a random code
printed per piece; a foil seal would need a die and a second pass, so a
plain gold ink simulation is rejected as flat and a 2-colour offset with
a numbered back is rejected as the run is short. Terms: the client
writes them; the validity line is marked "to confirm". Codes: 9
characters. Proof: lowest value with the longest code, the highest
value with the first code, and a spare. Eid date moves by moon sighting
[S5221]: the print date is a week ahead of the earliest date.

## Effort

Four hours, plus the list and the client's terms.
