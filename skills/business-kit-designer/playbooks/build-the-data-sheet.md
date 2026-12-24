# Playbook: build the client data sheet

## Trigger

Job opened and the kit list fixed. The data sheet is the one source for
every fact in every item. Nothing is typed into a layout that is not on
the sheet.

## Inputs

The job note, the client's documents (licence, registration, brochure,
old cards), the client's answers to the questions below.

## The fields

Each field has a value in English and in Arabic where the item shows
text, a source document, and a status: `confirmed by client`,
`to confirm`, or `not shown` [judgment].

- Legal name and trade name, English and Arabic, exact spelling.
- Licence kind (mainland or free-zone), licence number, issuing
  authority, activity line, expiry as shown on the licence.
- Registered address and any branch address, English and Arabic.
- Tax registration number (TRN), only if the client is registered and
  wants it shown.
- Phones, WhatsApp number, general email, web address, social handles.
- People: name, title, direct line and email, both languages, with the
  person's agreement to print their details.
- Opening hours; map or QR destination.
- Bank details, only if the client wants them printed.
- Certificates, memberships, awards: name, body, number or year as the
  client's document shows, and permission to show.
- Client logos and project names, each with the other party's consent.
- Photographs, each with a licence line or consent.
- Footer or disclaimer text, supplied by the client or its lawyer.

## Steps

1. Fill what the client's documents show, then ask only for what is
   missing, in plain words, naming the documents to attach. Done when every
   field has a value, `not shown`, or an open question. 2. Copy values from
   documents, never from memory or a web page. Done when
   each value has a named source file.
3. Set every status. A value from a document the client attached and
   named is still `to confirm` until the client signs the sheet. Done
   when no field has a blank status.
4. Check names against each other: legal name, trade name and the logo
   wordmark. A mismatch goes to the client as a question, not a fix.
5. Read every Arabic value letter by letter against the document; mark
   Arabic goes through the Arabic gate (4me). Names and
   transliterations are copied from the licence, never re-spelled.
6. Send the sheet for signing. The signer is the client's owner or an
   authorised person they name; the agency does not decide who. Done
   when the signed copy and signer's name are on file.
7. Freeze it: record the sheet version. Any later change is a new
   version with the client's yes; see
   [after sign-off](take-changes-after-signoff.md).

## Decision points

- Client sends two phone numbers for one person: print the one they mark
  as primary; the other stays `not shown` unless they say so.
- Document is blurred or old: ask for a fresh copy; do not read a digit
  you cannot see.
- Staff details found on social media: never used; the person or the
  client supplies them [judgment].

## Quality gate

No blank status; no value without a source; no signed sheet missing the
signer's name and date; every Arabic value marked.

## Output

The client data sheet in the format of the
[review template](../templates/review-client-data-sheet.md), held in the
job record and shown to the client for signing.

## Failure modes

- A web page quietly filled a slot; the licence number differs by a
  digit. Prevent with step 2.
- The sheet changes after print. Prevent with step 7.

## Effort

Two to four hours of work, but the calendar time is the client's: ask
on day one.

## Choosing

- One sheet per client, frozen at signing: every kit job. Misfit: a
  client who changes facts weekly; use versions, not edits.
- Facts from documents: licence and registration. Misfit: a web page
  or a social profile, which may differ by a digit.
- A named signer: the owner or an authorised person. Misfit: an
  assistant who cannot confirm names; ask for the owner.
