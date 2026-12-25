# Logo and identity study (round 29, unit LG1)

Read on 2026-12-11. Study only: no code or pack changed. Sources are
tagged `[S:url]` or `[judgment]`. "re-read" means the page was seen
only through a search summary and must be opened before the build
relies on it.

Superseded in part. The logo service is now `skills/logo-designer`: five
routes with the recommended one first, two rounds, and a symbol drawn by
our picture models from a written idea, then made a clean vector master.
The kit writes most files this study lists as missing
(`packages/brand-kit/src/file-matrix.ts`); no native AI file.

## Files

- `01-process.md`: the craft from discovery to rounds.
- `02-arabic-english.md`: Arabic and Latin marks together.
- `03-scale.md`: favicon to billboard.
- `04-deliverables.md`: the file set a business expects, with specs.
- `05-format-capability.md`: what we write in code, what open tools
  could write, what needs a paid tool, licences and prices.
- `06-uae-trade-mark.md`: the client-owned trade mark step.

## What we already cover (and where)

- Playbook `skills/graphic-designer/playbooks/logo-identity.md`:
  usage audit, grid build, variants, clear space, minimum sizes,
  Arabic in the same pass, misuse, export, trade mark note.
- `skills/graphic-designer/frameworks/arabic-lettering-systems.md`:
  three routes (typeset, customised, custom) and five styles.
- `packages/brand-kit/` (`src/kit-files.ts`, `icons.ts`, `guide.ts`,
  `print-pdfx.ts`, `print-ink.ts`, `print-preflight.ts`): SVG (paths
  only), RGB vector PDF, PNG at set widths with and without ground,
  four variants, favicon PNGs, `favicon.ico` (16, 32, 48), Apple touch
  180, 192, 512 and maskable 512, colour, type and token files,
  `guide.html`, manifest with hashes, and a print path: CMYK PDF
  marked PDF/X-3 through Ghostscript with a named ICC profile, an
  ink-coverage check and preflight. Checks: palette, WCAG AA, size
  legibility, clear space, Arabic joined and right to left.
- `skills/document-shapes/brand-guidelines.json`: twelve headings
  (purpose, logo system, distinctive assets, colour, type, layout,
  imagery, motion and sound, voice, templates, rights, governance).
- Decision `LEDGER.md` 4cx (attested usage): process in
  `docs/briefs/arabic-proof.md`.

## What is missing

1. A sold-alone logo process: the playbook ends at "handled with the
   Creative Director in rounds"; no concept routes, round limits,
   presentation form or acceptance step for a client who buys only
   a logo.
2. File formats: EPS, native AI, JPG, WebP, TIFF, ICNS, a 256 px ICO
   frame, SVG favicon with dark mode, iOS layered icon, Android
   adaptive layers (foreground, background, monochrome), social
   avatar and cover sets, PDF/X-4, a CMYK-native logo PDF.
3. Spot colour: no Pantone or RAL handling beyond a note that CMYK is
   a starting point.
4. A mark-and-name search step (prior art, domain, social handles)
   before design, and a UAE trade mark hand-off for the client.
5. Arabic: a rule for pairing weight and height with the Latin mark
   and a register table by sector (see `02`).
6. Guidelines: the brand-guidelines artifact fits a full identity but
   is heavy for a logo-only sale (see `04`, "short guidelines").

## Top ten the build must include

1. A logo process with fixed stages, five concept routes shown, a
   two-round limit and a signed acceptance, written for a client who buys
   the logo alone.
2. Search before design: look-alike marks in the client's field,
   domain and handle check, and the trade mark step handed to the
   client with the Nice classes to search (`06`).
3. Arabic and Latin drawn in one pass, with the route (typeset,
   customised, custom) chosen by the 24 px test, and the Arabic name
   spelling and any wording through the attested-usage check (4cx).
4. A test sheet at 16 px, 24 px, 1 cm, 1 m and one-colour before any
   presentation; the build already checks pixels, so surface the
   result to the client.
5. The standard file set in `04`, sized by a table, not by hand.
6. New writers in our own code (MIT-clean): EPS, JPG, WebP, SVG
   favicon, Android adaptive layers, avatar sets (`05`).
7. Print: PDF/X-3 exists; add a CMYK logo PDF and state plainly that
   CMYK, Pantone and RAL are references to be proofed by the printer.
8. Spot colour handled as "nearest reference, to be confirmed on the
   printer's swatch book"; no match is claimed; Pantone and RAL data
   is an owner decision (`05`).
9. A short guidelines document (4 to 8 pages) for a logo-only sale and
   the existing twelve-heading artifact for a full identity.
10. A hand-over with licences: font licence texts, the rights line
    (we claim no registrability or uniqueness), the editable source,
    and a note that no native AI file is written.

## Owner decisions raised

- Ghostscript (GNU AGPL) is already called as a separate program in
  `print-run.ts`; no ledger entry accepts it. Cost of the alternative
  (Artifex commercial licence): price not published [judgment].
- Inkscape (GPL), resvg-js (MPL-2.0), Affinity (free, proprietary),
  Pantone and RAL data, Adobe Illustrator: see `05`.

## Not done

- No page was opened in full; search summaries only, so every
  external fact is "re-read". Firecrawl had no credits and the repo
  reader needs `tsx`, which is not installed in this session.
- Not measured: Ghostscript is not installed here, so print output
  was not run. The package was read, not executed.
- UAE trade mark fees conflict between sources; none is quoted as
  current.
- Competitor logo-service prices were not collected.
