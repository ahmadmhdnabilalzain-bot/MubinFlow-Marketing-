# Ghostscript for PDF/X: switches, colour strategies, transparency, boxes

Verified: 2026-12-14 (Ghostscript 10.09.0 documentation, pages "High
Level Devices" and "Using Ghostscript", read today). Ghostscript was
not installed in this session, so no command below was run today;
the runs in [preflight profiles](preflight-profiles.md) used 10.02.1.
Where a switch is newer than 10.02, it is marked.

Use when: a printer asks for PDF/X, a CMYK-only file, set boxes or a
named output intent and you build the file with Ghostscript; a
conversion changed colours, dropped a font or flattened a gradient;
a transparent logo must go to a printer who forbids transparency.
Not for: the checks and commands that read a file (see [preflight
profiles](preflight-profiles.md)); the choice of print condition (see
[print condition data sets](../f2/print-condition-data-sets.md)).

Map: the rules from "Limits first"; the switches from "The switches";
colour from "Colour strategies"; transparency from "Transparency";
boxes from "Page boxes"; the recipe from "Recipe"; traps from "Traps".

## Limits first

1. `-dPDFX` is not a validator. It makes Ghostscript try to write a
   PDF/X file; the manual says the sample definition file and a valid
   ICC profile are needed for a valid one [S34409]. A file is
   "PDF/X" only when the printer's own checker accepts it. Never write
   "PDF/X compliant" in a hand-off; write "made with `-dPDFX=3`,
   checked by the printer's tool on <date>" (no claim of compliance).
2. The manual contradicts itself on versions: one line says pdfwrite
   supports PDF/X 1, 3 and 4; a warning says only X-1 and X-3 are
   supported [S34409]. Treat X-4 as unproven; ask the printer which
   they accept, and default to X-3 when they accept it.
3. `-dPDFX` forces compatibility level 1.3 [S34409], which means no
   live transparency (see "Transparency").
4. RGB conversion is not allowed with `-dPDFX`: use
   `-sColorConversionStrategy=Gray` or `=CMYK` [S34409].
5. The ICC profile and the definition file must sit where the SAFER
   file rules allow reading, or the run fails [S34409].

## The switches

- `-sDEVICE=pdfwrite -o out.pdf in.pdf`: write a PDF [S34409].
- `-dPDFX=3` (value 1, 3 or 4; default 3 when given without a value)
  [S34409]. For X-3 Ghostscript embeds all fonts, converts colour
  spaces the standard does not allow (X-1 allows Gray, CMYK and
  Separation with a Gray or CMYK alternate; X-3 also allows DeviceN),
  skips transfer functions and halftone phases, and writes TrimBox,
  BleedBox and ArtBox as needed [S34409].
- A PDF/X definition file, `PDFX_def.ps` in the Ghostscript `lib`
  folder, is run before the input: you edit `/ICCProfile` to a valid
  profile path, and set the output condition identifier; with a
  registered printing condition you may name it instead of embedding
  a profile [S34409]. The command from the manual shape: `gs -dPDFX=3
  -dBATCH -dNOPAUSE -sColorConversionStrategy=CMYK -sDEVICE=pdfwrite
  -sOutputFile=out-x3.pdf PDFX_def.ps input.pdf` [S34409].
- `-dPDFSETTINGS=/prepress`: a preset of distiller values like
  Acrobat's Prepress. The manual warns that `/prepress` is not the
  highest quality, that every preset alters the input, and that no
  preset (or `/default`) stays closest to the input; adjust single
  controls when you need only one change [S34409].
- `-dPDFACompatibilityPolicy=n`: the same control governs what happens
  when the input cannot be made PDF/X: 0 (default) writes the
  feature anyway and the file is not conformant, with a warning; 1
  drops the feature and warns; 2 stops with an error [S34409]. For
  press files use 2 so a bad file fails loudly [judgment].
- `EmbedAllFonts` true: for PDF input, a font that is not embedded in
  the input gets a substitute embedded only when
  `EmbedSubstituteFonts` is true (the default); this changed in
  10.03.0 [S34409]. A substitute is not your font: check `pdffonts`
  and the look of the type after.

## Colour strategies

`ColorConversionStrategy` takes `LeaveColorUnchanged`, `Gray`, `RGB`,
`CMYK` or `UseDeviceIndependentColor` [S34409]. Set as a string with
`-s` or a name with `-d` (`-dColorConversionStrategy=/CMYK`) [S34409].
- Without it, or `ConvertCMYKImagesToRGB`, colour management has no
  effect: a "conversion" run without the switch changes nothing
  [S34409].
- `CMYK`: every device and ICC space becomes CMYK; Separation and
  DeviceN are kept where possible, with a new alternate space made by
  sampling the tint transform [S34409]. `PreserveSeparation=false`
  converts all spots to the process model; keep it true for a brand
  spot [S34409].
- `LeaveColorUnchanged`: no conversion; for PDF/X the unsupported
  spaces still convert [S34409].
- `UseDeviceIndependentColor`: moves to CIE-based colour; not for
  press files.
- `BlendConversionStrategy` (10.07.0 and later): `None`, `Simple`
  (default) or `Managed`, for transparency blending spaces; only
  consulted when the strategy is not `LeaveColorUnchanged` [S34409].
  On 10.02 this switch does not exist.
- Profile switches are listed for the rendering devices:
  `-sOutputICCProfile=` (the output device), `-sDefaultCMYKProfile=`
  (for untagged CMYK), `-dOverrideICC` (override profiles inside the
  source), `-dRenderIntent=` 0 to 3 for perceptual, colorimetric,
  saturation, absolute, `-dBlackPtComp=` 0 or 1 [S34410]. Whether
  pdfwrite honours each is not stated there [unverified]: put the
  printer's profile in the definition file and check the result.
  With none, Ghostscript's defaults give a naive result (see the runs
  in preflight profiles).
- `-dUsePDFX3Profile` uses the output intent inside a source file
  when rendering [S34410]; an output intent that only names a
  registered condition, with no profile, is not used: pass the
  standard profile yourself [S34410].

## Transparency

- Level 1.3 has no transparency: converting a file with transparency
  to a version below 1.4 needs the content rendered to an image
  [S34409]. So `-dPDFX=3` or 1 flattens: soft shadows, opacity and
  blend modes become raster [judgment]. A logo with a drop shadow loses
  its vector
  edge: keep shadows out of print masters, or send X-4 if the printer
  accepts it.
- `-dHaveTransparency=false` with level 1.4 or higher flattens the
  page into one plain image [S34409]. Never use it on a press file.
- `-dNOTRANSPARENCY` turns off transparency for rendering and is
  faster but can be wrong; it is not a print setting [S34410].
- Check: flatten first on a copy, open the result and compare the
  logo edge at 400 per cent. Done when the edge is still vector.

## Page boxes

- Reading: `-dUseTrimBox`, `-dUseBleedBox`, `-dUseArtBox` and
  `-dUseCropBox` set the page size to that box instead of the
  MediaBox [S34410]. TrimBox is the finished size; BleedBox is the
  clip for production, including bleed; CropBox has no fixed
  meaning [S34410].
- Writing (PDF/X): TrimBox and BleedBox come from three distiller
  parameters [S34409]:
  `PDFXTrimBoxToMediaBoxOffset` is four offsets, `[left right top
  bottom]`, in points, from the MediaBox inwards; default is none,
  so TrimBox equals MediaBox;
  `PDFXSetBleedBoxToMediaBox` is true by default, so BleedBox equals
  MediaBox;
  `PDFXBleedBoxToTrimBoxOffset` is used when that is false, in the
  same format [S34409]. The manual does not say in which direction the
  bleed offsets measure, so confirm with `pdfinfo -box` on the result
  [unverified].
- Worked sums: a 90 by 55 mm card with 3 mm bleed on a MediaBox of
  96 by 61 mm = 272.126 by 172.913 pt. 3 mm = 8.504 pt, so
  `<< /PDFXTrimBoxToMediaBoxOffset [8.504 8.504 8.504 8.504] >>
  setdistillerparams` gives TrimBox 90 by 55 mm and BleedBox equal to
  the MediaBox, which is right when the MediaBox holds the bleed and
  no marks [S34409]. With marks, make the MediaBox larger and set
  the bleed box explicitly.
- A box set through a PDF `pdfmark` survived in the earlier run; one
  set only through `setpagedevice` was lost (see preflight profiles).
- After writing, read the boxes with `pdfinfo -box out.pdf`. Done when
  TrimBox is the finished size to 0.01 mm.

## Recipe

1. Ask the printer: the PDF/X level, the profile, the total ink limit,
   whether transparency is allowed. Write the answers on the sheet.
2. Make the master in the DTP tool with bleed and boxes if it can; use
   Ghostscript to convert only.
3. Edit `PDFX_def.ps`: profile path, output condition, title.
4. Run with `-dPDFX=3 -sColorConversionStrategy=CMYK
   -dPDFACompatibilityPolicy=2` and the definition file first
   [S34409].
5. `pdffonts` (all embedded), `pdfinfo -box` (boxes), the colour
   operator search and ink coverage (see preflight profiles).
6. Send the file with the printer's checker's report; not "compliant".

## Traps

- Running the strategy without the definition file: a valid-looking
  file with no output intent. Check the intent exists.
- `RGB` with `-dPDFX`: refused [S34409].
- A preset used as a quality setting: it alters the input [S34409].
- A conversion on an already converted file: convert once from the
  master (see the colour framework).
- A newer manual than the installed version: check `gs --version`
  before using a 10.07 switch.
