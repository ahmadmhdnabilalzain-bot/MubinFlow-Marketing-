# Framework: editable masters and the outside tools

Verified: 2026-12-14

## When to use

Use it when the hand-over includes a file the client's next designer
must open and edit, or when a route starts from a scan, a sketch or an
old file. It extends the pack's tools note on editable masters and the
free-tool file ([free vector tools](../j7/tools-open-vector.md)); it
adds the master checks and the settings of the tools named in the
craft map.

## The method

Rule: the master is the file a stranger can edit in a year with a tool
they own; every delivered file is derived from it, never the reverse.
1. Choose the master format. SVG is open and every tool reads it. Keep a
   native file (Illustrator, Figma, Glyphs) only as an extra, and mark
   it for the Creative Director, who passes it to the
   managing-director agent to settle where the tool is paid.
2. Apply by reading `scripts/master-check.mjs` on the SVG. It reports live text,
   embedded raster, hidden items, filters, gradients, stroke use,
   default layer names and the count of colours. Done when the list is
   empty or each line is a written exception.
3. Outline text, then name the layers. Run here: Inkscape 1.2.2,
   `--export-text-to-path --export-plain-svg`, took a 400 by 160 test
   master with live Latin and Arabic text from two `text` elements to
   zero, eight paths [S11416]. A PDF exported from it listed no fonts.
   The tool renamed the layers on the way: the script counted 5 default
   ids before and 7 after, so name layers after outlining, not before.
4. Check the Arabic at export size, not on screen. Run here: the
   Arabic word joined correctly at 300 dpi (1250 by 500 pixels), but
   a text element with `direction="rtl"` and `x=140` was drawn to the
   left of x and overlapped the circle beside it. Anchor Arabic by its
   right edge and look at the picture [observed with DejaVu Sans; other
   fonts differ].
5. Trace to study, or to start a generated symbol's vector master (5be),
   which is then cleaned and checked. Potrace takes a bitmap and thresholds it
   (`--blacklevel`); `-t` drops specks up to that many pixels, `-a` sets
   the corner threshold (default 1, smaller gives sharper corners) and
   `-O` the curve tolerance (default 0.2, larger joins more curves for
   less accuracy) [S11414]. Run here on a 600 by 300 bitmap of a circle
   and a triangle with 120 single-pixel specks (Potrace 1.16): `-t 2
   -a 1` gave 1031 bytes and 92 numbers in the paths; `-a 0` gave 1170
   bytes and 138 numbers; `-t 20` gave the identical file, because the
   specks were already single pixels; `-O 1.0` gave 754 bytes and 20
   numbers. Fewer numbers is a lighter master, but check the curve
   against the bitmap. A raw trace is never a final mark.
6. VTracer handles colour images, offers presets (`bw`, `poster`,
   `photo`), `--simplify` and a fixed palette, and is open source
   [S11415]. Not run here: the build was not started.
7. Figma: export frames, layers or slices; "Copy as SVG" moves a
   selection into another tool; export is open to all plans if the
   file's owner allows copying [S11417]. Whether text is outlined on
   SVG export was not on the page: export, then run the script.
8. Illustrator and Glyphs are paid: the Creative Director passes
   it to the managing-director agent, who settles. Their help pages
   were refused or empty from here, so this file teaches no setting of
   either as read; use the checks above on what they export.

## Starting points

Masters: one SVG with one artboard per version, plus a flat one-colour
SVG [judgment]. Colours: at most two in a mark (an existing client brand keeps
its own logo colours); the script's default.

## Depart

For an embroidery or engraving job, keep strokes and let the maker
outline them ([marks for making](../../frameworks/marks-for-making.md));
the script's stroke finding becomes an exception, not a defect.

## Traps

- A master with live text opens in the next tool with a substituted
  font and different spacing.
- A "clean" SVG that holds a base64 image: the raster count says so.
- Trusting the tool's preview of Arabic; export and look.

## Choosing

- SVG master: fits any mark; does not fit a custom typeface, which needs
  a font file ([custom typeface](../j7/custom-typeface.md)).
- Inkscape: fits free text-to-path and print PDF; does not fit CMYK
  press work, where the pack's kit and Ghostscript path is used.
- Potrace: fits a one-colour sketch to study; does not fit a colour
  mark. VTracer fits colour but is unrun here.
- Native Illustrator or Glyphs file: fits a client who owns the tool.
Why not the nearest alternative (4gx): delivering only a PDF hides
the structure; the SVG plus the check list shows what is editable.

Nothing here is legal advice.
