# Framework: file formats and what code may use

Verified: 2026-12-11

## When to use it

When deciding which files a client gets and which tool makes them. The
client bought a profile and kit and must be able to change a name, a
phone number or a page.

## Formats

- PDF: fixed layout for print and sending; every device; written today
  by the brand kit and the business kit package.
- PDF/X-1a, X-3, X-4: print-ready subsets. X-1a is CMYK only; X-3 and X-4
  allow colour management; X-4 allows transparency and layers [S5].
  Ghostscript's pdfwrite supports X versions 1, 3 and 4, default 3 [S3].
  The brand kit marks X-3 by Ghostscript and does not claim a validator
  has passed it; keep that wording.
- SVG: vector for marks, signs and QR; browsers, Figma and Illustrator.
- PNG, JPG, WebP: raster; PNG is written today; others by the logo
  writers' encoders.
- DOCX: Word documents (letterhead, invoice, quotation, profile text);
  Word, Google Docs, LibreOffice; written with `docx` [S7].
- PPTX: slides; PowerPoint, Keynote, Google Slides; written with
  PptxGenJS [S8].
- Google Docs and Slides: cloud copies the client makes by uploading to
  its own Drive; export types include Word, OpenDocument and PowerPoint [S6].
- IDML: layouts made for this client, in their fonts, marked "not yet opened
  in InDesign"; no IDML of a client job. INDD is not promised.
- AI, EPS: a native `.ai` is not written. SVG, EPS (flat RGB) and PDF
  masters are delivered; CMYK values travel in the PDF.
- ODT, ODP: open office formats by export on request.

## Libraries

Only MIT, ISC, BSD or Apache-2.0 may be a dependency, pinned, read from
the package's own licence file. Read on the registry 2026-12-11:

- `docx` 9.16.2, MIT [S7]; PptxGenJS 4.0.1, MIT [S8]; pdf-lib 1.17.1,
  MIT [S9]; fontkit 3.0.0 on the registry, MIT [S10] (the repository
  pins its own version). QR codes: the business kit uses
  `qrcode-generator`, MIT, pinned in its package file.
- Ghostscript is used only as an unmodified separate program, as the
  brand kit's print code does now. The licence question is the owner's.
- LibreOffice (as a check tool), Scribus, sharp's bundled libraries and
  any paid tool are not used; do not call them.
- Paid seats (InDesign, Canva, Figma) are the client's or the owner's
  decision; no price is stated here because none was read.

## Decision rules

- Prefer a format the client can open on their own device.
- One source per fact: the data sheet; files rebuild from it.
- A format you cannot open and test here is not promised.

## Worked mini-example

Client asks for "the InDesign files". Answer: we deliver PDF, SVG, EPS, DOCX,
PPTX, fonts and licences, which Illustrator and InDesign can place, and
IDML layouts made for you in your fonts; we do not supply an IDML of this
job, and the PDF, SVG and EPS place straight into InDesign. The reply is in the
hand-off
note, in plain words.

## When the standard move is wrong

A client who already has an InDesign designer may prefer SVG masters and
PDF placed in their templates. Ask who edits before packing.

## Choosing

- PDF with PDF/X marked for print: a printer's file. Misfit: a client
  who edits; give DOCX or PPTX too.
- DOCX or PPTX: a client in Office. Misfit: a client on Google only;
  they upload to their own Drive and check the Arabic.
- SVG: marks, signs and QR. Misfit: photographs.
- IDML of a client job or INDD: not promised. A client with a DTP seat
  gets PDF, SVG, EPS, DOCX, PPTX, fonts and licences.
- MIT, ISC, BSD or Apache-2.0 libraries only. Misfit: any other
  licence, which is not used.
