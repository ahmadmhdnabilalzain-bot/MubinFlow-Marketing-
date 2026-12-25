# Playbook: hand over an edit-ready master

Verified: 2026-12-14

## Trigger

A route is signed and the files are about to be built, or an old file
arrives from the client and must become the master. The output is one
SVG master, a flat one-colour SVG, the check report and a note.

## Inputs

The signed mark in any editable form, the colour decision, the fonts
used and their licences
([rights and fonts](../../frameworks/rights-and-fonts.md)), and the
list of versions from the brief.

## Steps

1. Open the file in the tool that made it; list the live text, linked
   images and effects by eye. Done when the list exists.
2. Export a plain SVG. Apply by reading `scripts/master-check.mjs file.svg`.
   Done when the first report is saved.
3. Delete hidden items; replace each effect by flat shapes; drop
   gradients from the mark file (a flat version is required, and a
   gradient version, if any, is a separate file).
4. Outline all text (Inkscape `--export-text-to-path
   --export-plain-svg` works) and look at the Arabic at 300 dpi.
5. Name the layers by purpose (`mark`, `name-latin`, `name-arabic`,
   `ground`) now, because outlining renames them
   ([master and tools](editable-masters-and-tools.md)).
6. Run the check again; the limit is two colours. Raise
   `--max-colours` only for an existing client brand's own logo.
   Done when the findings are empty or each is a written exception.
7. Build the flat one-colour SVG; run the check again.
8. Write the note: tool and version, what was outlined, exceptions,
   fonts and licences, the native file kept (if any) and who owns the
   tool that opens it.

## Quality gate

- Both SVGs pass or carry a written exception for every finding.
- No live text, raster, hidden item or default id remains.
- The Arabic was looked at in a picture at print size.
- Fonts used and their licences are in the note.
- A paid-tool native file goes to the Creative Director, for the
  Managing Director, or is left out.
- The note makes no claim of clearance, registration or uniqueness.

## Worked example (invented)

Najd Studio, a small interior-design practice in Ras Al Khaimah
(invented). The client sends a screenshot and an old file with live
text. Run here on a test master of the same shape: the first report
had four findings (two live text elements, one hidden group, five
default ids, four colours against a limit of three). After deletion
and outlining, the report had one finding (seven default ids, renamed
by the tool); after naming the layers it was empty at four colours, with a
written exception: these are the client's existing logo colours (that run
used an older limit of three; it is now two). The Arabic was drawn
left of its anchor in the first export; it was moved and looked at again.

## Choosing

- Edit-ready SVG master: fits any signed mark; does not fit a mark
  that is a custom typeface (hand over the font file and its licence).
- A native file in the client's own tool: fits a client with a
  designer on staff; does not fit a client with none.
- The pack's brand-kit build ([tools](../../tools.md)): fits a signed
  decision; this playbook fits the file you receive before the decision.
Why not the nearest alternative (4gx): sending the brand-kit output
alone gives finished files but no master that a person can edit.

## Traps and what the sources add, read 14 Dec 2026

- An "editable" master with live text needs the font on the client's
  machine; outline the mark, keep text only in the guidelines file.
- A layered icon master follows the platform: Apple asks for vector
  layers and outlined text; sizes 1024 by 1024 px for iOS [S15206].
- Material's templates are an Illustrator grid under Apache 2.0, a
  safe base for a client who builds icons in house [S15200].
- Name layers by use (mark, small mark, mono, reversed); a client's
  designer will otherwise rebuild.
- A master edited in a different tool than the one in the sheet: record
  the tool and its version.
