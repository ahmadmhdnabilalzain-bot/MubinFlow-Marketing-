# 04. The deliverable set a business expects

Read 2026-12-11. Market practice: listings and guides name AI and EPS
masters, SVG and PDF vectors, transparent PNG and JPG, colour, mono
and reversed versions, horizontal and vertical layouts, an icon
version and a short usage guide; 99designs suggests an RGB EPS for
digital and a CMYK EPS for print
[S7]
(re-read). Freelancer listings are common practice, not a standard.

## The file matrix

Status as studied: W = written then, A = add in our own code, O = open
tool needed, P = paid or owner decision. See `05`. The current status is
`packages/brand-kit/src/file-matrix.ts`; a native AI file is not written.

| File | Use | Spec | Status |
|---|---|---|---|
| SVG | web, source | paths only, no live text, under 10 KB | W |
| PDF (RGB, vector) | share, office | outlined, RGB | W |
| PDF CMYK, PDF/X-3 | print | named ICC, TAC limit, trim box | W (needs gs) |
| PDF/X-4 | print with transparency | embedded output intent | A or O |
| EPS | older print shops, vinyl | PostScript L3, outlined, flat | A |
| AI (native) | editing in Illustrator | needs Illustrator | P |
| PNG, transparent | office, web | widths set by decision | W |
| PNG on ground | social, email | with paper colour | W |
| JPG | email, forms | sRGB, quality 90 [judgment], on ground | A |
| WebP | web | quality 82 [judgment] | A |
| ICO | favicon.ico | 16, 32, 48 (add 256 only for desktop) | W |
| SVG favicon | web | dark mode via media query | A |
| PNG icons | web app | 180, 192, 512, maskable 512 | W |
| iOS layers | Icon Composer | square SVG layers | A |
| Android layers | adaptive | 108 dp, safe 66, monochrome | A |
| Social avatars | profiles | fits a circle; sizes: `platform-specs` | A |
| Variants | all | colour, one-colour, reversed, black | W |
| Colour sheet | print, web | hex, RGB, CMYK, Pantone/RAL reference | part |
| Guidelines | everyone | see below | W (html) |

Sizes for avatars and covers are in the `platform-specs` pack; do not
restate them here.

## Colour: spaces and references

- Hex and RGB: screen. CMYK: values are a start for a printer's proof,
  never exact (package rule). Name the output condition (for example
  a coated or uncoated profile) when giving CMYK.
- **Pantone.** Adobe removed most built-in Pantone libraries in 2022;
  Pantone sells access through Pantone Connect, whose price reports
  conflict ($59.99 a year, $15 a month, £42.99 a year)
  [S8]
  (re-read). Without the licensed data we cannot compute a Pantone
  match. Rule: give "nearest reference to be confirmed against the
  printer's Pantone book", never a match claim.
- **RAL.** RAL's digital library offers RGB and Lab values for visual
  design only; not for colorimetric use; binding samples are physical
  fan decks and the RAL 840-HR and 841-GL registers
  [S9]
  (re-read). Same rule: reference only, confirm with the sign maker.
- Mono and reverse: required; a gradient logo needs a flat twin.
- Colour blind and contrast: existing WCAG AA checks.

## Clear space, minimum size

Existing playbook rules (x unit, print 20 mm, screen 80 px, icon 24
px) stay. The guidelines page shows each as a drawn diagram with
values (the package draws these in `guide.ts`).

## PDF/X in one paragraph

PDF/X-1a: CMYK and spot colour only, no transparency. PDF/X-3 adds
colour-managed content (ICC, Lab, RGB with a matching output intent)
but no transparency. PDF/X-4 allows transparency and requires an
embedded output intent profile
[S10] (re-read;
sources disagree on details; read ISO 15930 before claiming
conformance). We write "marked PDF/X-3 by Ghostscript"; no validator
has passed it, and no claim of compliance is made (the code comment
says the same). A logo is flat, so X-3 loses nothing; offer X-4 only
if a printer asks.

## Guidelines document

Two sizes [judgment]:

- **Short guidelines (logo-only sale), 4 to 8 pages:** the mark and its
  idea, variants, clear space, minimum sizes, colour with references,
  type, do and do not, file index, rights. The package's `guide.html`
  already holds most of it; export as PDF.
- **Full brand guidelines:** the existing twelve-heading artifact,
  used when the identity is sold as a system.

Both carry: the licence line for each font, the "not searched for
trade mark" line, the date, and the file manifest with hashes.

## File names and folders

`brand/<slug>/svg|pdf|png|ico|print|social|app|guidelines|licences|
source` plus `manifest.json` (package rule). Naming:
`<slug>-<lockup>-<variant>-<width>.<ext>`.

## Hand-over checklist

All variants present; files open in a viewer; checks report passes;
CMYK note attached; licences attached; client told what native AI
needs; the rights line; source (SVG or PDF) kept for revisions.
