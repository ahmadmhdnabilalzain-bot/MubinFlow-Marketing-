# @payroll/marketing-business-kit

Writes the business kit from one signed client data sheet and one
signed identity (`packages/brand-kit`). It lays out what the client
supplied; it draws no mark, calls no paid service and writes nothing
unless every check passes. `buildBusinessKit({ identity, sheet })`
returns the kit or throws `KitRefused` with every reason at once;
`writeBusinessKit(kit, dir)` writes it with `manifest.json`.

## What it writes (English and Arabic, built natively)

- Business card faces (90 x 50 mm, 5 mm safe) and A4 letterhead: print
  PDF with 3 mm bleed and trim marks through the brand kit's page writer. A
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
left; palette-only colours; links (https web,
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

## Takumi trial: HTML and CSS pages with shaped Arabic (round 53)

Trial of kane50613/takumi (`@takumi-rs/core` 2.22.1,
`@takumi-rs/helpers` 2.22.1, `takumi-pdf` 0.22.0; MIT or Apache-2.0,
used under MIT). Verdict: **passed**. Fed the brand kit's own Inter
and Noto Sans Arabic files, it shapes Arabic (joins, marks), sets
bidirectional lines (digits and Latin inside Arabic stay in order),
and writes a vector PDF with embedded fonts or a PNG. No browser.

- `takumi.ts`: fonts from the registry, HTML to PDF or PNG.
- `takumi-cards.ts`: card face (PDF, PNG) and letterhead (PDF).
- `kashida.ts`: justified Arabic with kashida, method from
  aliftype/raqim-kashida (MIT), our own TypeScript. Stretches go
  after seen-family letters first, one bar per word before two,
  never inside lam-alef; the last line is left ragged. A line the
  allowed places cannot fill is counted as `short`, not faked.
- `takumi-print.ts`: Takumi has no bleed, crop marks or CMYK, so
  pdf-lib keeps the print step (3 mm bleed in the ground colour and
  crop marks). No CMYK file comes from this path; the outline
  pieces keep the Ghostscript branch.
- Read-back: `tests/takumi-readback.test.ts` runs arabic-check on the
  justified lines (shaping rules, then OCR when its data is fetched
  with `pnpm --filter ./packages/arabic-check data`; skipped
  without the data).

Limits found: one Latin face and one Arabic face per piece (Takumi
falls back by script; naming several families did not resolve in the
trial); `align-items: flex-end` lays out differently in the PNG and PDF
engines, so pieces use `stretch` and `text-align`; the fonts are Bold
only. Nothing says a native speaker checked the Arabic.

## Not done

- No company profile (not part of the service). No INDD, AI or EPS;
  no PDF/X-1a or X-4 (the brand kit's X-3
  only); no spot-colour layers; no stamp or seal artwork; no
  brochure, folder, roll-up or social kit.
- The registered fonts are Bold only, so body text is set in Bold.
- DOCX and PPTX were read back as files, not opened in Word, Google
  Docs or PowerPoint; the Arabic slide still needs that check.
- The QR has been decoded from the SVG and from the card art; the
  two-phone scan of a printed proof is a human step.
- The Ghostscript branch is not exercised on a host without it.
- Google Docs and Slides copies (upload and convert) are not built.

## Digital card page

`card-page.ts` writes one phone page per person and language: a cover
and colours derived from the identity (light and dark, text pairs held
at 4.5:1 by `card-style.ts`), a round portrait or a monogram, inline SVG
icon actions (`card-icons.ts`), social links, a sticky save-contact bar
and a share sheet holding the QR. CSS only, motion off under reduced
motion, laid out with logical sides so Arabic mirrors. `card-check.ts`
reads the written page back and refuses it on any broken rule.
