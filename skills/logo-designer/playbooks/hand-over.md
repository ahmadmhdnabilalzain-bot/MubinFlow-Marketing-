# Playbook: hand over

## Trigger

`design-deliverable` and `brand-guidelines` are signed by the
Creative Director and approved by the client.

## Inputs

The file tree, the manifest, the short guidelines, licence texts, the
attested-usage sheet, the search sheet, the trade mark hand-over
framework.

## Steps

1. Assemble the folder: `brand/<slug>/` with svg, pdf, png, ico, print,
   social, app, guidelines, licences, source and `manifest.json`;
   names `<slug>-<lockup>-<variant>-<width>.<ext>`. Done when every
   file in the matrix is present once.
2. Add the licences folder: the licence text of each font, as
   delivered, with a line saying what it permits. Done when each face
   in the mark has its text.
3. Write the rights line: the client owns the mark when paid; fonts
   are licensed as stated; no generated picture is in the mark; no
   claim of registrability or uniqueness. Done when the line is in the
   guidelines and the hand-over message.
4. Add the editable masters note: SVG and PDF open in Illustrator and
   Affinity; a native Illustrator file is not written and can be
   made on request with a paid tool, quoted separately [S12][S13].
5. Write the trade mark note (trade mark hand-over framework): a
   one-page "before you register" for the client's own step. Done
   when it ends with the not-legal-advice line.
6. Add the Arabic sheet: the attested-usage sheet, with its links
   and dates, never described as a native or a person's check.
7. Send through the Account Manager as a hand-over message that lists
   what is in the folder, what the one revision covered, and how to
   ask for more (change order). Done when the client confirms
   receipt and opens a file.
8. Close the job record and send the `service-update` closing line.
   Done when the record shows delivered and the revision used.

## Decision points

- A format missing from the kit: list it under "not included" with
  the nearest master; never leave it unsaid.
- The client wants the source for their designer: SVG and PDF masters
  are the source; the decision data is internal.

## Quality gate

Matrix complete; manifest hashes match; licences present; rights line,
trade mark note and Arabic sheet in the folder; client confirmed
receipt.

## Output

The delivery folder and the hand-over message.

## Failure modes

- A folder with two versions of the mark.
- A hand-over that says "registered" or "unique" anywhere.
- A font licence missing: the face is replaced before delivery.

## Effort

Half a day.
