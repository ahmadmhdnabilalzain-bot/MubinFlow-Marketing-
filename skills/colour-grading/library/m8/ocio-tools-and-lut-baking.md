# OpenColorIO tools and LUT authoring

Verified: 2026-12-14

When you need X, read from the line of Y:
- Which tools ship and what each is for: "The tools".
- Bake a LUT from a colour path, with a shaper: "Baking".
- Bake a grade with no config: "Config-free baking".
- Check a config or a LUT before it travels: "Checking".
- Which route fits which brief: "Choosing".

## When to use

Use it when a grade or a colour path must leave the engine as a file:
a `.cube` for an editor, a CLF for a post house, a view LUT for a
monitor. Every command below ran here on 14 Dec 2026 with
`opencolorio` 2.6.0 from PyPI (`pip install opencolorio`), against its
built-in config `ocio://default` [S10701]. Nothing is bought. A config
of the agency's own is only needed if the client sends one.

## The tools

The wheel puts these on the path [S10701]:
- `ociocheck`: validates a config and loads every LUT it names.
- `ociobakelut`: bakes a path to a LUT file.
- `ociochecklut`: reads a LUT and prints one transformed pixel.
- `ociomakeclf`: turns a LUT into a CLF, optionally wrapped in ACES.
- `ocioconvert`: applies a colour space, a view or a LUT to an image.
- `ociolutimage`: converts a 3D LUT to or from an image strip.
- Also shipped: `ociomergeconfigs`, `ocioarchive`, `ociocpuinfo`,
  `ociodisplay`.

## Checking

Rule: check the config before you bake from it.
- `OCIO=ocio://default ociocheck` ran: it listed the colour spaces,
  displays and views and ended "Tests complete" with one warning, an
  invalid InteropID on "Gamma 2.4 Encoded Rec.709" (`g24_rec709_scene`
  has no namespace). A warning is not a failure; read it and say it.
- `ociochecklut cdl.cube 0.75 0.5 0.375` prints the transform
  operators and the result for one pixel; `-t` tests a set of values.
Trap: `ociocheck` passes a config whose names are wrong for your job.
View names differ by config: the same view was "ACES 1.3 - SDR Video"
in older configs and "ACES 2.0 - SDR 100 nits (Rec.709)" here, and a
bake with the old name stopped with "Could not find view". Read the
names from the config (`ociocheck` lists them), never from memory.

## Baking

`ociobakelut [options] OUT` has two modes: from a config (an input
space, then an output space or a display and view) and config-free
(CDL numbers and existing LUT files) [S10700][S10701].

Run here, a view LUT for an ACEScg source to an SDR monitor:

    ociobakelut --inputspace ACEScg \
      --displayview "sRGB - Display" \
      "ACES 2.0 - SDR 100 nits (Rec.709)" \
      --shaperspace ACEScct --shapersize 4096 --cubesize 33 \
      --format resolve_cube view.cube

Result: 40,036 lines: a 4,096-entry 1D shaper (its input range printed
as -0.006917 to 222.860901), a 33-point 3D cube (35,937 rows) and
three header lines. A linear-light input needs the shaper: a LUT cube
takes inputs in 0 to 1, and scene-linear values run far above 1
[S10700]. Allocation-based shapers (no `--shaperspace`) are
convenient but format dependent; naming the shaper "can produce better
results" [S10700].

Rule: a baked LUT is one fixed path. Name the input space, the
output (space or display and view), the shaper, the size and the config
version in the file's header or the grade pass.
Starting point: 33 points for a view LUT, 17 for a creative look, 65
only when banding shows on a ramp [judgment]. Depart when: the client
names a size; then theirs wins.
Trap 1: a space-to-space bake is not a display transform. ACEScg to
"sRGB Encoded Rec.709 (sRGB)" at 17 points ran here, and 2,998 of its
4,913 rows fell outside 0 to 1 (negative values from out-of-gamut
colour); `lut-check.mjs` flags them (`../../scripts/lut-check.mjs`).
The same path through a view transform stays inside.
Trap 2: `--help` lists `clf` among formats but baking to it stops with
"File format clf does not support baking" (2.6.0). Bake to `.cube`,
then convert with `ociomakeclf`.

## Config-free baking

Run here: slope 1.1, 1.0, 0.9, offset 0.01, 0, -0.01, power 1, saturation
1.1 baked to a 17-point `iridas_cube` (`--slope --offset --power --sat
--format iridas_cube --cubesize 17 cdl.cube`). Check against the same
CDL applied directly by the OCIO Python API on the pixel `C08060`:
- direct: 220.8, 126.5, 77.9 (of 255);
- FFmpeg `lut3d` (tetrahedral): 220, 126, 77;
- `nearest`: 219, 126, 77.
The cube holds the grade to within one 8-bit code at that pixel.
`ociomakeclf cdl.cube cdl.clf` then wrote a CLF (221 KB, a 17x17x17
`LUT3D`, CLF version 3 under the SMPTE ST 2136-1 name space).
Rule: for a plain CDL, send the numbers (`cdl-and-lut-discipline.md`
in `../../frameworks/`); bake a cube only for a tool that takes no CDL.
Trap: slope above 1 pushes values past 1, so a cube clips what the CDL
would carry (here 1,779 rows left 0 to 1). Keep the working space
float or lower the slope.

## Choosing

- A monitor or phone preview of a managed pipeline: a view LUT with a
  shaper from the config. Not a hand-built curve: it drifts from the
  config.
- A grade for an editor that takes no CDL: a 33-point cube, named and
  tested on a chart. Not a 65-point cube unless a ramp bands: size
  slows playback and rarely changes the picture.
- A grade for a post house: CDL numbers plus a CLF. Not only a cube:
  it cannot be edited downstream.
- No config from the client: use `ocio://default`, and say so in the
  pass. Not an invented config: nobody can audit it.
- Not for this: a look that depends on masks, curves or tracking; a
  LUT cannot carry them (`resolve-node-tree.md`).
