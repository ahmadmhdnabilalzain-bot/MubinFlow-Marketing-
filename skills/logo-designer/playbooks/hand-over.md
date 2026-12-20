# Playbook: hand over

## Trigger

`design-deliverable` is signed by the Creative Director and
`brand-guidelines` by the Account Manager; the client approves.

## Inputs

The file tree, the manifest, the short guidelines, licence texts, the
attested-usage sheet, the field sheet, the trade mark hand-over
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
7. Request `hand-over-logo-files` with `release_request`, naming the
   `ref` of the file set; the message lists what is in the folder,
   what the two revision rounds covered, and how to ask for more (new order).
   Prepared,
   stopped: a person releases. Done when the
   client confirms receipt and opens a file.
8. Close the job record and send the `service-update` closing line.
   Done when the record shows delivered and the revision used.

## Logo package: after the client confirms the logo

The AED 1,500 logo package is the logo, three business card drafts and
the company stamp, at one price. The logo comes first. Once the client
confirms the logo and the files below are handed over, the job passes
to the business kit designer (`business-kit-designer`) for the cards
and the stamp. Say this in the hand-over message, with what the client
must give next: the details for the cards, a copy of the trade licence
for the stamp. Printing and making the physical stamp are not included.

Logo hand-over files, each present once:
- Print formats: PDF and SVG vector masters, and print-ready CMYK PDF.
- Screen formats: PNG at the sizes in the matrix, SVG, and favicon.
- Each in full colour, one colour (black and white), and reversed
  (for dark grounds).
- A one-page guide with the colour codes (HEX, RGB, CMYK) and the
  fonts, from the short guidelines.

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

## Choosing

- Folder by use (print, screen, app, social, source): fits clients with
  a designer or printer who picks a file. Near alternative, one flat
  folder: why not, a printer then opens a PNG for a sign.
- Plain-language read-me first: fits a client with no designer. A
  technical manifest only: fits an agency that will rebuild the files.
- A call to walk the folder: fits a client whose approver is not the
  person who will use the files. Not needed where a designer receives.
- Source files: SVG and PDF masters are the source; the decision data is
  internal. Say it before the client asks.

## What the file lists add, read 14 Dec 2026

- A marketplace help page lists the usual final file set of a logo job
  [S7]; use it as a floor, not a ceiling, and add what the usage list
  needs.
- Hand over the licence lines of every font with the files, and the OFL
  text where a face is open [S8314].
- The client's agent files the trade mark; the hand-over carries our
  note only ([trade mark hand-over](../frameworks/trade-mark-hand-over.md)).

## More traps

- A manifest that lists files that were renamed after hashing.
- The licence texts left out because "the font is free".
- A hand-over to the wrong person: the approver named in the brief
  receives; others are copied by the approver.
