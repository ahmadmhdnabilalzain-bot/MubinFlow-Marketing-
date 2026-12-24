# Playbook: the free-tool route for a design deliverable

Verified: 2026-12-14 (Inkscape current stable 1.4.4, released
2026-05-06 [S18701]; the session ran 1.2.2 [S5126], so check flags
against `inkscape --help`; Scribus pages refuse automated reads
[S18702] [unverified]; command line [S5100][S5101]).

## Trigger

A deliverable must be made without a paid design suite: the agency
has no licence or the owner has not approved one. Or a client asks
for editable open files.

## Inputs

`creative-brief`, `brand-guidelines`, the printer's or platform's file
specification, and the font and asset list (`font-governance.md`).

## Steps

1. Write the deliverable's formats: vector master, raster exports,
   press PDF, web assets. Done when each has a type and a size.
2. Pick the tool for each from this table; record why.
   - Vector shapes, logos, icons:
     [Inkscape](tools-inkscape.md)
   - Photo retouch, composites:
     [GIMP or Krita](tools-krita-gimp.md)
   - Painted art, textures: Krita
   - Multi-page layout and press PDF:
     [Scribus](tools-scribus.md)
   - Custom glyphs and font fixes:
     [FontForge](tools-fontforge.md)
   - Screens, kits, templates:
     [Figma](tools-figma-depth.md) or
     [Canva](tools-canva-depth.md), only if the client builds them
   - Batch resize and colour conversion: ImageMagick (`tools.md`)
   Done when no step names a paid tool without "needs the owner".
3. Install and version-check each tool before use
   (`inkscape --version`, `gimp --version`, `krita --version`,
   `scribus --version`, `fontforge --version`). Done when versions
   are in the note. Krita and Scribus need a display; a headless
   session uses `xvfb-run -a` [S5126].
4. Build in the order vector, raster, layout: draw in Inkscape,
   retouch in GIMP or Krita, assemble in Scribus. Keep the masters
   (`.svg`, `.xcf` or `.kra`, `.sla`).
5. Convert colour at the end: RGB to the printer's CMYK profile with
   the intent the printer names; GIMP and Krita stay RGB, so convert
   in Scribus at PDF export or with ImageMagick and the printer's
   profile ([colour](tools-krita-gimp.md)). Done when a
   printer's proof or preflight result is back, or the note says a
   proof is pending.
6. Export and test: fonts embedded, links intact, bleed present,
   PDF opens in two viewers, files named per `naming.md`.
7. Run `scripts/asset-spec-check.mjs` on any asset with a published limit, or
   check each limit by hand and say the script was not run. Done when every
   limit holds.
8. Hand in the files, the tool versions, and what the free route cannot do (for
   the Creative Director).

## Decision points

- A free tool cannot meet the job (Arabic shaping fails, CMYK
  separation needed, a printer demands a native file): stop, say so,
  and ask for the paid tool ("needs the owner"); do not fake it.
- A client edits files later: Canva or Figma for templates;
  open formats for the rest.
- A job under a day: a single tool; do not chain four for one asset.

## Quality gate

- Every tool and version recorded; every paid step marked.
- The press PDF checked by the tool's preflight and by viewing; the
  printer's confirmation requested.
- Arabic lines checked letter by letter for shaping and order.
- Masters stored in open formats with the fonts list.

## Output

The files, the tool and version list, the hand-in note, and an open-items line
for the Creative Director.

## Failure modes

- Fonts not embedded in the PDF. Detect: `pdffonts` shows `no`.
- RGB sent as CMYK. Detect: the viewer's colour separations.
- A headless run that hangs on a dialog. Detect: no output after
  a minute.
- A derivative font shipped against its licence. Detect: no licence
  line in the note.

## Effort

Learning a tool for the first job costs half a day; a brochure through
the chain: three days [judgment].

## Choosing

- No licence held and nothing approved to buy: the free route, each
  tool picked by the table. Not a trial of a paid suite.
- A client who asks for editable open files: free formats (SVG, ODT,
  SLA) with the font list. Near alternative: the client's own app;
  check they own it.
- A press job: Scribus with a PDF/X export, checked in a preflight
  tool. Not an office-suite PDF.
- Colour-critical print: the printer's proof. The free route does not
  change the proofing rule.
- A tool the pack has not run: say it was not run (see each tool
  file).

## Traps

- Assuming the installed Inkscape is the current one: it was 1.2.2
  here against 1.4.4 current; record the version.
- Quoting Scribus export steps from memory: [unverified] until the
  manual reads.

- CMYK conversion done by a tool that cannot hold a profile.
- Fonts missing on the client's machine; send the font list.
- Free tool versions differ by operating system; record the version.
