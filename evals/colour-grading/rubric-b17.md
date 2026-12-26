# Rubric B17 (colour-grading)

Score each: opened the right file (O), used the line that matters (L),
answer complete (C). One point each.

## B17-1
Must: grey 0.18 gives 10.000 cd/m2 and scene 1.0 gives 45.757 at a
100 nit peak (63.988 at 2.0); exponent p 1.0 in ACES 2.0 against 1.2
in the RGC; threshold max(0.75, boundaryM/reachM).
File: library/h3/aces-2-output-ids-and-gamut.md.

## B17-2
Must: 1.20 at LW 1 000 less the step 0.05 for an office on a sunny
day gives 1.15, which is right for that room and not for sign-off;
a step of 0.03 is just visible; grading suite is 0.00.
File: frameworks/hdr-reference-levels.md.

## B17-3
Must: hash types 0 to 6 (SHA-1 to SHA-512/256) with block and digest
sizes; reserved values are ignored; the digest restarts at each DSCI
and the start flag must be 1 for a first DSCI of an id; the
grade pass comes first and signs last; no claim of protection.
File: library/h3/video-metadata-messages.md.

## B17-4
Must: thresholds 0.815, 0.803, 0.880; limits 1.147, 1.264, 1.312;
exponent 1.2; apply after the input transform; never invert for
delivery. File: library/h3/aces-2-output-ids-and-gamut.md.
