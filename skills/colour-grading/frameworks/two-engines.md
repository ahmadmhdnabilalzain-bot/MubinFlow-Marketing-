# Two engines: DaVinci Resolve Studio and Blender

Read when a grade will be made, or checked, in either engine. The
craft is the same; this file maps it. The agency's engine is Blender,
whose colour management is OpenColorIO with ACES available [S7].
Resolve Studio, a paid edition with 32-bit float processing as the
vendor describes it [S16], is not bought (LEDGER 4bv): use it only
where a host passes it. A draft engine (FFmpeg) is for checking only.

## What the default engine refuses

A grade inside a mask (`local`) and skin protection in a look are
refused by name on the default engine (blender/engine-support.md).
The "mask for skin or a product" row below is therefore Resolve work
or a separate pass by the host; see secondary-grading for the order
of workarounds.

## What must hold in both

- The same working space and delivery space are named in the pass.
- The same CDL numbers or the same `.cube` file give the same result
  to within the tolerance in measures-and-tolerances.md, once the space
  they act in is the same (cdl-and-lut-discipline).
- The look is a switchable step, never baked into the clips.
- Every export carries correct tags (BT.709 primaries, transfer and
  matrix for SDR) [S3].

## Map of the job

- Input interpretation. Resolve: the clip's input colour space. Blender:
  the image or movie clip's colour space setting [S7].
- Working space. Resolve: the timeline colour space. Blender: the
  scene's working space (scene linear) [S7].
- Output. Resolve: the output colour space and the render tags.
  Blender: the display and the view transform [S7].
- Primary correction. Resolve: primaries and curves. Blender: Color
  Balance, Curves and Exposure nodes in the Blender compositor.
- A look from a table. Resolve: a LUT on a node or the timeline.
  Blender: a look in the colour-management settings, or a LUT through
  the OCIO configuration [S7][S6].
- Mask for skin or a product. Resolve: a qualifier or a window with
  a soft edge. Blender: a mask node with a feather.
- Scopes. Resolve: waveform, parade, vectorscope in the colour page.
  Blender: the scopes of the movie clip and image editors
  [unverified].

Exact menu names and the scripting calls move with versions. Read the
installed version's manual before relying on a name [unverified].

## Equivalent moves

- Exposure in stops: a multiplier of 2 to the power of the stops, in
  linear light. In a display-referred grade, use gain and set by the
  scope, not by the number.
- Lift, gamma, gain: lift moves the floor, gain scales the top, gamma
  bends the middle. In CDL terms: offset, slope, power [S9].
- Balance: Resolve's temperature and tint, or three-channel gain.
  Blender: the Color Balance node, whose Offset/Power/Slope type takes
  CDL numbers [S19]; its White Point type takes input and output
  colour temperatures [S19].

## Where they differ, and the safe habit

- Defaults for the view transform differ and change between Blender
  versions; the default is not confirmed here [unverified]. A creative
  view transform is not plain BT.709. Set display and view explicitly
  before comparing with Resolve [S7].
- Rounding and interpolation differ in LUT application; a small
  difference in deep blues and reds is normal. Compare on a test
  chart, not on a face.
- Never compare a Resolve viewer with a Blender viewer by eye. Compare
  the pixel readings of the same exported frame.

## Failure modes

- A grade built in one engine and "recreated" by eye in the other.
- A LUT made for one space applied in a different working space.
- Assuming a Blender view transform is a creative look and leaving it
  on in a delivery render.

## Choosing

- A finished grade for a client: Resolve Studio where the host passes
  it. Not the draft engine: it is for checking only.
- A grade inside a 3D scene or a Blender-made film: Blender with its
  colour management (OpenColorIO). Not a second look in Resolve.
- A check or a draft sheet: the draft engine, marked as a draft. Not a
  signed final.
- A look that needs a local grade or skin protection: Resolve; the
  default engine refuses them (secondary-grading.md).

Traps: a sheet from the draft engine offered as final; settings
copied across engines without the space.

Reopen if: an engine version changes.
