# 05. Formats: code, open tools, paid tools

Read 2026-12-11. Rule from `docs/briefs/round-29.md`: only MIT, ISC,
BSD or Apache-2.0 code as a dependency; anything else is an owner
decision with its cost. Licences were read from the npm registry on
2026-12-11 (`npm view <name> license version`); web facts are search
summaries (re-read).

## A. Already written in code

SVG, RGB vector PDF, PNG, ICO, favicon and app PNGs (read from
`packages/brand-kit/src/`). CMYK PDF marked PDF/X-3 runs through the
Ghostscript program (`print-pdfx.ts`); Ghostscript is not installed
in this session, so it was not run here.

## B. Could be written by our own code, no new licence

Own code needs no licence at all. These are small writers for a flat,
outlined logo:

- **EPS:** a PostScript text file of filled paths with colours. The
  logo is paths only, so the writer is short [judgment]. No
  transparency (EPS cannot hold it). Colour as RGB or CMYK values.
- **CMYK logo PDF:** the package makes an RGB PDF with its own writer;
  a CMYK-operator variant (k, K operators) is a small change
  [judgment]; ICC embedding stays with the Ghostscript route.
- **SVG favicon, webmanifest, HTML head lines, Android layers, avatar
  sets:** text and PNG, built from the existing renderer.
- **JPG and WebP:** the renderer already makes pixels. Library route:

| Library | Licence | Version read | Use |
|---|---|---|---|
| svgo | MIT | 4.1.0 | clean SVG |
| sharp | Apache-2.0 | 0.35.6 | JPG, WebP, resize |
| pdfkit | MIT | 0.21.0 | PDF writing |
| pdf-lib | MIT | 1.17.1 | PDF edit, merge |
| svg-to-pdfkit | MIT | 0.1.8 | SVG into PDF |
| png-to-ico | MIT | 3.0.2 | ICO |
| icns-lib | MIT | 1.0.1 | ICNS (desktop) |
| opentype.js | MIT | 2.0.1 | glyph paths |
| fontkit | MIT | 3.0.0 (we pin 2.0.4) | shaping, outlines |
| jszip | MIT or GPL-3.0 | 3.10.2 | zip (choose MIT) |
| archiver | MIT | 8.0.0 | zip |

Note [judgment, re-read before adopting]: sharp's code is Apache-2.0
but it ships prebuilt libvips binaries under LGPL; read its licence
file before use. Own writers avoid the question for JPG (a baseline
encoder is small) but WebP is better left to a library.

## C. Needs an open tool or an owner decision

| Tool | Licence | Cost | Why wanted | Status |
|---|---|---|---|---|
| Ghostscript | GNU AGPL | free; paid licence price unpublished | CMYK, PDF/X-3 | owner |
| Inkscape 1.4+ | GPL | free | EPS, CMYK PDF, AI import | owner |
| resvg-js | MPL-2.0 | free | exact SVG to PNG | owner |
| potrace | GPL-2.0 | free | tracing; not wanted (no tracing rule) | refuse |
| Scribus | GPL | free | CMYK PDF/X | owner |

Ghostscript is called as a separate program on files we write, and
the code comment records that; no ledger entry accepts the AGPL, so
list it for the owner. Inkscape 1.4 supports CMYK PDF export with the
chosen profile but with two limitations the page names and the
summary did not show
[S11] (re-read); its EPS export has gaps
(man page, re-read). Running Inkscape here would be a command-line
call, as with Ghostscript.

## D. Paid or proprietary

| Tool | Cost read | Does | Note |
|---|---|---|---|
| Illustrator | US$22.99 a month annual, $34.49 monthly (third party) | native .ai | owner |
| Affinity | free; AI features need Canva Pro (about $120 a year) | opens AI, PSD, IDML | desktop app |
| Pantone Connect | prices conflict (see 04) | Pantone libraries | owner |
| RAL Digital | not read | RAL RGB and Lab values | owner decision |
| RAL fan deck | physical | binding colour | client or sign maker |

Sources: [S12] and
[S13]
(both re-read, read 2026-12-11).

## What to promise about "AI" files

A native .ai file comes from Illustrator. The format is private to
Adobe; plain SVG and PDF open in Illustrator and Affinity, and are
the editable masters we can write. Whether a PDF renamed .ai is
reliable was not tested; do not do it [judgment]. Recommended wording
for the client: "Editable masters: SVG and PDF. A native Illustrator
file can be made on request with a paid tool and is quoted
separately." The owner decides whether to buy a seat.

## Recommended build order

1. SVG favicon, webmanifest, Android layers, avatars (text and PNG).
2. EPS writer, JPG, WebP.
3. CMYK logo PDF, X-4 option if wanted.
4. Spot-colour reference field in the decision (reference only).
5. Owner decisions: Ghostscript, Inkscape, Pantone data, Illustrator.

## Checks to add to the package

Every new file passes the existing palette check; EPS and CMYK PDF
need a text-level palette check (colours as operators); ICO, JPG and
WebP need a decode check; the manifest records each file's hash.
