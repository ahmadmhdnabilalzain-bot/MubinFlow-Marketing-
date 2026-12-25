# Resolve colour management: the modes, setting by setting

Verified: 2026-12-14

When you need X, read from the line of Y:
- Which of the four colour science options to pick: "The four modes".
- What each preset sets: "Presets".
- What the input and output rendering transforms do: "DRT options".
- How SDR and HDR convert inside Resolve: "SDR and HDR rules".
- Whether Resolve is the right engine for the brief: "Choosing".

## When to use

Use when a grade is made or finished in DaVinci Resolve (the free
edition is the reserve engine; Studio is deferred and needs the
owner, `../../tools.md`). Everything below is read from the vendor
manual [S7010]; Resolve is not installed in this session, so no
setting was run here and a version may differ.

## The four modes

The Color science setting in Project Settings has four options:
DaVinci YRGB, DaVinci YRGB Color Managed, DaVinci ACEScc, DaVinci
ACEScct [S7010]; the ACES options also pick an ACES version (1.0.3 to
2.0) [S7010].

- DaVinci YRGB: display-referred. Resolve knows nothing of the source
  look; the calibrated display is the only colour management [S7010].
- YRGB Color Managed (RCM): scene-referred. Each clip is given an
  input colour space; all grading happens in the timeline colour
  space; the output space is separate [S7010]. Nothing clips between
  input and timeline; clipping happens at timeline to output unless
  gamut mapping is on [S7010].
- ACEScc and ACEScct: see `aces-transforms.md`. Resolve says RCM and
  ACES solve the same problem and RCM is simpler outside a cinema ACES
  workflow, keeping the feel of the Color page controls [S7010].

Rule: once clips are graded, never change the timeline colour space:
every grade depends on its mathematics. You can change the output
space freely for new deliverables [S7010].

## How Resolve decides a clip's input space

In order [S7010]: (1) camera raw formats use the maker's colorimetry;
(2) embedded colour metadata (QuickTime nclc values such as 1-1-1 for
BT.709 primaries, transfer and matrix, or MXF metadata) is used; (3)
otherwise the project's default input colour space applies, which is
Rec. 709 Gamma 2.4 for all presets; (4) a manual tag in the media pool
overrides everything except raw.

Trap: a file with a wrong or missing tag falls to step 3 and is read
as Rec. 709. A phone log clip untagged will look flat or wrong; tag it
by hand and prove it on a grey card (`camera-curves.md`).

## Presets

Automatic Color Management asks only SDR or HDR and the output, and
picks inputs itself [S7010]. The manual presets [S7010]:
- SDR Rec.709: default; suits conventional streaming and broadcast.
- SDR P3 Broadcast (P3-D65) and SDR P3 Cinema (P3-D60).
- SDR Rec.2020.
- DaVinci Wide Gamut: log working space wider than BT.2020, ARRI Wide
  Gamut and ACES; keeps highlights up to 10,000 nits; for mezzanine
  masters and high-nit HDR work.
- HDR P3 Broadcast and HDR Rec.2020: HDR grading up to 1000 nits.
- Custom: opens every control below.

Presets map an equal or smaller gamut in without change and fit a
wider gamut into the preset space [S7010].

## DRT options (Custom only)

Input DRT maps each clip into the timeline space; Output DRT maps the
timeline to the output [S7010]. Options: None (1:1, out-of-gamut
clips), Simple (a good HDR to SDR start), Luminance Mapping (like
DaVinci but exact when all media share one standard space), DaVinci
(smooth roll-off and controlled desaturation at extremes; good for
mixed cameras), Saturation Preserving (no desaturation of extremes;
two sliders set where saturation rolls off and ends, in nits), RED
IPP2 (output only) [S7010].

Timeline working luminance sets the top level the Input DRT maps to:
SDR 100, HDR 500 to 4000, or "ER" pairs such as HDR ER 1000/2000,
where a source is mapped to 1000 nits but the grade is not clipped
until 2000, leaving headroom to push highlights [S7010].

Other Custom switches [S7010]: Limit Output Gamut To (hard clips to a
smaller gamut inside a larger container, e.g. deliver Rec. 2020 but
limited to P3); Use White Point Adaptation (P3-D60 to D65 etc.);
Color Space Aware Grading Tools (default on; keys and curves behave
the same in any space; do not also turn on a node's HDR mode);
Apply Resize Transformations In (Linear for most SDR, Linear Mapped
for most HDR, Log for titles and star fields); Graphics White Level
(one level for all generated titles and effects).

## SDR and HDR rules

Going SDR to HDR, Resolve maps 0 to 50 nits unchanged, 51 to 90 nits
to 51 to 100, and 91 to 100 nits to 101 to 1000; HDR to SDR reverses
this [S7010]. The manual says it is a start, not an answer: do a trim
pass of every shot [S7010]. With "Use 203 nits reference for Rec.2100
HDR" on, 100 nit SDR is mapped to 203 nits (the BT.2100 diffuse
white), so SDR whites stay white next to HDR [S7010]. "Inverse DRT
for SDR to HDR" can exaggerate noise in large flat bright areas; turn
it off per clip [S7010].

## Studio-only and hardware

Dolby Vision analysis is offered in both editions (the manual is
unclear on the internal CMU); trim controls need a Dolby licence
(`dolby-vision-and-hdr-trims.md`).
HDR metadata over HDMI needs a DeckLink or UltraStudio interface
[S7010]. All needs the owner.

## Choosing

- Cinema camera media plus one SDR and one HDR deliverable: RCM with
  DaVinci Wide Gamut as timeline space, SDR and HDR outputs by output
  space. Fits a hero film.
- A single phone clip for a UAE retail post, SDR only: RCM preset SDR
  Rec.709, Automatic. Or skip Resolve: the FFmpeg route
  (`tonemap-operators.md`) is enough.
- Series that already exists in ACES: stay in ACES.
- Log or wide-gamut Blender renders mixed with camera plates: ACES
  (`aces-transforms.md`) is easier to prove than hand-tagged RCM.
- Not suited: DaVinci YRGB display-referred for any job with a second
  deliverable in another space; the grade is then redone by hand.

Trap: choosing "Bypass" for input and output to match the timeline
space and forgetting the tag: render looks right in Resolve and wrong
in the player.
