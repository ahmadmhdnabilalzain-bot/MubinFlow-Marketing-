# @payroll/marketing-business-kit

Writes the business kit from one signed client data sheet and one
signed identity (`packages/brand-kit`). It lays out what the client
supplied; it draws no mark, calls no paid service and writes nothing
unless every check passes. `buildBusinessKit({ identity, sheet })`
returns the kit or throws `KitRefused` with every reason at once;
`writeBusinessKit(kit, dir)` writes it with `manifest.json`.

## What it writes (English and Arabic, built natively)

- Company profile: multi-page A4 PDF (outlined text, so Arabic keeps
  its joins everywhere) and DOCX with real styles. Sections follow the
  sector (trade, contracting, professional services, hospitality,
  health).
- Business card faces (85 x 55 mm) and A4 letterhead: print PDF with
  3 mm bleed and trim marks through the brand kit's page writer. A
  CMYK file marked PDF/X-3 by Ghostscript is added when the host has
  Ghostscript and its profile; no validator has passed it.
- Letterhead DOCX template, deck PPTX (slide master, named layouts,
  placeholders), email signature HTML with an install guide, vCard
  4.0, and a QR code (SVG) read back before it is handed on.

## The gate

`src/gate.ts` turns the data sheet into a view per language. A licence
number, TRN, bank detail, certificate, membership, award, person or
address prints only when its status is `confirmed`. Anything else is
held, listed in the manifest by name (never by value), and checked out
of every readable file. The sheet must be signed; health wording must
have been cleared by compliance; a missing Arabic line refuses the
Arabic edition and names the line.

## Checks, run on the written files

Glyph coverage in the registered fonts; Arabic joined and right to
left; palette-only colours; ink inside margins; links (https web,
mailto, international tel); no held value in any file; PDF page count
and size; DOCX and PPTX read back (direction, text, slide budget);
signature size, width, links, alt text and no script or tracking
pixel; vCard 4.0 folding and names; QR level M or more, 4-module quiet
zone, dark on light at 7:1, 0.4 mm module floor, decoded back with
jsQR; card bleed, safe margin and type floor; letterhead writing area.

## Arabic and the attested-usage check (4cx)

The fixed labels are plain Modern Standard, one phrase each. Every
Arabic line in the kit (labels and the client's own) is listed in the
manifest as `attested-usage-pending`. Nothing says a native speaker
checked it.

## Dependencies (read 2026-12-11, pinned)

- docx 9.16.2, MIT (its LICENSE file); pdf-lib 1.17.1, MIT (LICENSE.md);
  pptxgenjs 4.0.1, MIT (LICENSE); jsqr 1.4.0, Apache-2.0 (LICENSE).
- qrcode-generator 2.0.4, MIT: the npm package ships no licence file;
  the licence is in its package.json and in the header of
  `dist/qrcode.mjs` (Kazuhiko Arase). Vetted on that.
- jszip (inside docx and pptxgenjs) is "MIT or GPL-3.0-or-later"; it is
  used under MIT.

## Not done

- No IDML, INDD, AI or EPS; no PDF/X-1a or X-4 (the brand kit's X-3
  only); no spot-colour layers; no stamp or seal artwork; no invoice or
  quotation template; no brochure, folder, roll-up or social kit.
- The registered fonts are Bold only, so body text is set in Bold.
- DOCX and PPTX were read back as files, not opened in Word, Google
  Docs or PowerPoint; the Arabic slide still needs that check.
- The QR has been decoded from the SVG and from the card art; the
  two-phone scan of a printed proof is a human step.
- The Ghostscript branch is not exercised on a host without it.
- Google Docs and Slides copies (upload and convert) are not built.
