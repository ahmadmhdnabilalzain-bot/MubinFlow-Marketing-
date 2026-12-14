# Questions: graphic-designer, unit F1 (image, layout, free tools)

Technical questions on the F1 files. Depth is in each heading: basic,
expert or selection (given a brief, which approach and why not the
others). The answer and the file that holds it follow each question.

### Q1 (basic)
In what order does the pack set the work on a photograph, and why is grading
last?

Expected answer: Keep the original; work on a 16 bit copy; correct (crop,
straighten, white balance, exposure) before retouching; retouch on separate
layers; grade last on adjustment layers so one grade copies to a set; sharpen
once for the output [S5103]. File: `library/f1/retouching.md`

### Q2 (expert)
A frequency separation is built with a blur of sigma 4 on a 600 px picture. How
do you prove the split loses nothing, and what did the run here show?

Expected answer: Detail = original minus blur plus mid-grey; blur plus detail
minus mid-grey must return the original. ImageMagick 6.9.12 recombined to under
0.02% RMSE in 8 bit and in floating point [S5126]. File:
`library/f1/retouching.md`

### Q3 (basic)
Why paint dodge and burn on curves layers at 2% to 5% flow instead of using the
dodge tool on pixels?

Expected answer: Curves layers behind masks are non-destructive and adjustable;
low flow builds smooth tone; check with a black-and-white view layer;
over-contrast reads as plastic [judgment]. File: `library/f1/retouching.md`

### Q4 (expert)
Name the five things to match before the edge of a composite, and what to do
when they cannot match.

Expected answer: Black and white point, colour temperature, light direction,
grain or noise, perspective. If the pieces were shot apart under different
lights, reshoot a plate or choose another picture; add shared noise last. File:
`library/f1/retouching.md`

### Q5 (basic)
What does Gmail do to an email over 102 KB, and what working limit does the pack
set?

Expected answer: It clips the message behind a View entire message link [S5123];
keep the HTML under about 80 KB; the limit is on message size, not on linked
pictures [judgment]. File: `library/f1/email-design.md`

### Q6 (basic)
State the Open Graph image sizes for Facebook: advised, minimum for a large link
image, and the file limit.

Expected answer: 1200 x 630 px advised, 600 x 315 px the minimum for a large
image, at most 8 MB [S5118]. File: `library/f1/share-image-matrix.md`

### Q7 (basic)
What are LinkedIn's share image minimum size, ratio and weight?

Expected answer: At least 1200 x 627 px, ratio 1.91:1, at most 5 MB [S5119].
File: `library/f1/share-image-matrix.md`

### Q8 (expert)
Give the WhatsApp sticker pack limits and the tray icon limits, and what the
script does with an animated sticker of 430,000 bytes.

Expected answer: 3 to 30 stickers; each exactly 512 x 512 px; static at most 100
KB, animated at most 500 KB; tray icon 96 x 96 px at most 50 KB [S5115]. With
`--animated`, 430,000 bytes passes; without it, over 100 KB fails. File:
`library/f1/stickers.md`, `scripts/asset-spec-check.mjs`

### Q9 (basic)
What does Apple require of an iOS app icon master regarding size and corners?

Expected answer: 1024 x 1024 px; supply square layers because the system applies
the rounded mask; dark and tinted variants are supported [S5117]. File:
`library/f1/iconography.md`

### Q10 (expert)
An Android adaptive icon layer is exported at 432 px. How large is the safe
zone, and why?

Expected answer: Layers are 108 x 108 dp; the centre 66 x 66 dp is never clipped
by an OEM mask; at 4x (432 px) that is 264 px [S5116]. No masks or shadows in
the layers. File: `library/f1/iconography.md`

### Q11 (basic)
On a 1,200 px container with 12 columns and 24 px gutters, how wide is each
column?

Expected answer: (1200 - 11 x 24) / 12 = 78 px. File: `library/f1/grids.md`

### Q12 (expert)
A4 portrait with 48 pt side margins, six columns and 12 pt gutters: column
width? And what condition does the pack set on the text area height?

Expected answer: Text width 499.28 pt; (499.28 - 5 x 12) / 6 = 73.21 pt. The
text area height is a whole number of baseline steps (for example 58 lines of 12
pt = 696 pt) so text sits on the lines. File: `library/f1/grids.md`

### Q13 (basic)
Why must a saddle-stitched booklet have a page count that is a multiple of 4?

Expected answer: Pages are printed on folded sheets, each sheet giving four
pages; perfect-bound books follow the press sheet (8 or 16) [judgment]. File:
`library/f1/long-documents.md`

### Q14 (expert)
How does binding and page one change for an Arabic book, and who must know?

Expected answer: Arabic books bind on the right and page one opens on the right;
the printer must know, and the layout grid is mirrored. File:
`library/f1/long-documents.md`, `library/f1/grids.md`

### Q15 (expert)
What did the Scribus 1.6.1 run show about PDF/X-3 export from a script, and what
was not proved?

Expected answer: `PDFfile().version = 12` wrote a PDF 1.3 file with the key
`GTS_PDFXVersion` set to `PDF/X-3:2002`; a 210 x 297 mm page with 3 mm bleed
measured 612.28 x 858.90 pt (216 x 303 mm). Passing a printer's preflight was
not tested [S5126]. File: `library/f1/tools-scribus.md`

### Q16 (basic)
How do you prove text was outlined in an Inkscape PDF export?

Expected answer: Export with `--export-text-to-path` [S5100], then run
`pdffonts`; it lists no fonts. File: `library/f1/tools-inkscape.md`

### Q17 (expert)
How do Inkscape command line options relate to actions, and what does
`--export-id` with `--export-id-only` do?

Expected answer: Every export option has a matching action (drop the dashes,
replace = with :) and options and actions can be mixed [S5101]; the pair exports
one object and hides the rest [S5100]. File: `library/f1/tools-inkscape.md`

### Q18 (basic)
What does Krita's manual advise for colour when the job goes to print?

Expected answer: Edit in an RGB working space and convert to the printer's CMYK
profile at the end with perceptual or relative colorimetric intent; CMYK
painting is not reliable [S5102]. File: `library/f1/tools-krita-gimp.md`

### Q19 (basic)
List the commands in GIMP 2.10's Color Management submenu.

Expected answer: Enable Color Management, Assign Color Profile, Convert to Color
Profile, Discard Color Profile, Save Color Profile to File [S5108]. File:
`library/f1/tools-krita-gimp.md`

### Q20 (expert)
Describe a two-collection Figma variables set for a bilingual kit with light and
dark themes, and the trap.

Expected answer: A primitives collection (raw colours, spacing, radii) with no
mode; a semantic collection (surface, text, border, accent) with light and dark
modes, aliasing the primitives; bind every fill and spacing to a variable; a
language mode can hold strings. Trap: modes multiply, so keep them to the axes
shipped [S5112]. File: `library/f1/tools-figma-depth.md`

