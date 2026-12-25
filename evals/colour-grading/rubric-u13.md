# Rubric U13 (colour-grading)

Score each: opened the right file (O), used the line that matters (L),
answer complete (C). One point each.

## U13-C1 and U13-F1
Must: scope shows encoded level, not light; convert to linear before
the ratio [S37]; 92 over 78 is about 1.4 to 1, 88 over 70 about 1.75;
4.5 to 1 text, 3 to 1 large; name the size class; fix is a plate or
window, not the type colour. File: frameworks/reading-scopes.md.

## U13-C2 and U13-F2
Must: A is legal data read as full (black 6 per cent, white 92);
B is full data read as legal (7 per cent cut each end); trust the
data over the note; set levels once; prove on the export with ffprobe
tags and signalstats read in the file's own scale (YBITDEPTH);
64 and 940 or 16 and 235. File: frameworks/colour-pipeline.md.

## U13-C3 and U13-F3
Must: one base look; swatch limits 8 degrees, 8 per cent, 5 per cent;
a limit per product; cold against hot tolerances; claims go to
compliance; nearest row by analogy is said so.
File: frameworks/looks-by-sector.md.

## U13-C4 and U13-F4
Must: a grade cannot add nits or cut reflections; glare lifts every
code, dark codes merge (12, 19, 26 per cent for 10, 25, 50 per cent
reflected); median 40 to 55, key detail over 30; do not lift the
floor or push past 94; ask the owner's spec; "unproved on screen".
File: playbooks/calibration-and-viewing.md.

## U13-C5
Must: open frameworks/colour-pipeline.md first (symptom table), read
patch codes, then HDR file if the codes are right.

## Results (O L C)
Before: C1 1 0 0; C2 0 1 0; C3 1 0 0; C4 1 1 0; C5 0 1 1.
After: C1 1 1 1; C2 1 1 1; C3 1 1 1; C4 1 1 1; C5 1 1 1.
Set 2: F1 1 1 1; F2 1 1 1; F3 1 1 1 (by analogy, said so);
F4 1 1 1.
