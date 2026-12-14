# Framework: free tools for vector and type work

Verified: 2026-12-14

## When to use

Use it when the work must be done with software anyone can install:
Inkscape for vectors, Potrace for tracing, FontForge for type. Paid
tools are named as "needs the owner" and nothing is bought. The
pack's [tools](../../tools.md) lists the agency's own kits; this file teaches
the free ones to a working depth.

## Inkscape (vector editor)

Inkscape is free and open source, uses SVG as its own format and opens or
exports AI, EPS, PDF and PNG [S8315]. Run here: version 1.2.2 (the
download page lists 1.4.4 as stable; the command line below is the same
family) [S8316].
- Export a PDF with text turned to paths so no font is needed:
  `inkscape mark.svg --export-type=pdf --export-text-to-path
  --export-filename=mark.pdf`. Run here: `pdffonts` then listed no fonts
  [S8316].
- Export a PNG at a set resolution: `--export-dpi=300`. Run here: a 200 x
  100 mm artboard gave 2362 x 1181 px [S8316].
- Read object sizes without opening the file: `--query-all` printed
  each object's id, x, y, width and height in px (the disc 226.772 px
  wide, 60 mm at 96 per inch) [S8316].
- Export one object: `--export-id=ID --export-id-only`; the whole
  drawing: `--export-area-drawing`; actions in a batch: `--actions`
  [S8316].
Trap: Inkscape does not make a CMYK or PDF/X file itself; send the PDF
through Ghostscript as the pack's tools file describes. Trap: a font
left live in a file the sign maker opens without it.
Depart to Illustrator (paid, needs the owner) only for a client file
chain that demands native AI.

## Potrace (bitmap to vector)

Run here: potrace 1.16 traced a 800 x 400 bitmap (a disc with a notch,
a bar and 30 small specks).
- Default and `-t 2`: 32 paths and 171 segments, specks traced.
- `-t 20` ("turd size", drops specks under 20 pixels): 2 paths and 21
  segments.
- `-t 2 -a 0` (corner threshold zero, every join a corner): 385
  segments, a heavier, angular file; `-a 1.3` stayed at 171.
Rule: set the speck size from the source's noise, then look at the
node count. Starting point: `-t 20` for a clean logo scan, the default
for a rough sketch. A trace is a rough drawing, not a mark: rebuild it by
construction ([construction](../../frameworks/construction-and-grids.md)).
Trap: tracing a client's low-resolution file and delivering it as the
master. VTracer, a colour tracer, could not be opened from here (the
page returned 403): not used.

## FontForge (type)

Free; creates and edits PostScript, TrueType and OpenType fonts [S8310].
Its Python module opens, edits and generates fonts [S8311]. Run here:
version 20230101, the script in
[custom typeface](custom-typeface.md): build, validate, correct,
generate OTF and TTF. Keep sources as UFO [S8313].

## Choosing

- Inkscape: fits vector drawing, sign files and batch exports; fails a
  CMYK print file alone.
- Potrace: fits cleaning a scan of a hand sketch; fails a scan under
  about 300 px across [judgment], which traces as blobs.
- FontForge: fits a small font and a validation step; fails a large
  Arabic family with many features (Glyphs, paid, is easier there).
- Illustrator or Glyphs: fit a client chain or a big type job; need the
  owner.
Why not the nearest alternative (4gx): auto-trace in a paid tool is the
same operation with a nicer face on it.
Run here: all of the above, 14 Dec 2026. Not run: Glyphs, Illustrator.
Guidance for marketers, not legal advice.
