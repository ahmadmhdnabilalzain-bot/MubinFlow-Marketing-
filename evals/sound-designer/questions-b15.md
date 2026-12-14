# Sound designer: immersive files and QC tolerance (B15)

### Q1
An IAMF loudness block has `info_type` 21 and `loudness_range` 9. What
does it carry and how is each value read?

Expected: bits 0, 2, 4: true peak, live, loudness range; range is a
6-bit integer in LU (9 LU); signed values are Q7.8, divide by 256.

File: frameworks/immersive-iamf-and-adm.md

### Q2
A pre-recorded spot measures -22.2 LUFS for a station on R 128. Pass?

Expected: no; tolerance 0.5 LU plus 0.2 LU QC; 0.8 LU off; apply
-0.8 dB. The 0.2 LU alone is not the tolerance.

File: frameworks/levels-ducking-and-bands.md

### Q3
A BW64 file has no `version` on `audioFormatExtended`. Which edition?

Expected: read as BS.2076-0; `axml` is UTF-8 XML; custom IDs are
0x1000 and above.

File: frameworks/immersive-iamf-and-adm.md
