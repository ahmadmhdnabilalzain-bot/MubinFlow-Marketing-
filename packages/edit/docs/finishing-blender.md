# The Blender finishing engine

`blenderEngine()` (`src/blender.ts`) is a `FinishingEngine` whose
answers say `engine: blender-vse`, tier `professional`. A render at
the canvas size with the export settings it is given has
`draft: false`; mode `draft` (half size, fast preset) says
`draft: true`.

## How a film is built

The suite's timeline becomes a job file (`src/blender-job.ts`) and
`engines/blender/finish.py` builds it in Blender's sequencer and
compositor without a screen, with the `bpy` module in its own Python
(`packages/studio/three-d/scripts/install-blender.sh`; Blender stays
a separate program). Tested with Blender 5.3.0.

- **Clips.** A movie strip trimmed to the clip's source range. Speed
  and ramps are retiming keys on the strip, from the suite's own
  speed map (the same ramp the draft engine follows). A hold is a
  speed effect of zero; reverse is the strip's reverse.
- **Reframes.** `reframe` on a clip (`x`, `y`, `zoom`) is a window
  into the source: the strip's transform scales to fill the canvas,
  then shifts. One source becomes several angles. The draft engine
  crops the same window.
- **Joins** (the clip's `join.kind`; the overlap is the suite's):
  `dissolve` (cross effect), `dip` (to `props.color`, default black),
  `push` and `slide` (`props.direction`: left, right, up, down;
  strips move with an eased curve), `wipe` (a soft edge at
  `props.angle`), `zoom` (a dissolve with the outgoing picture
  scaling up, the incoming scaling in, and a radial blur from the
  compositor), `whip` (a fast push with a directional motion blur
  from the compositor), `light-leak` (a dissolve with a warm,
  blurred streak added across it; `props.color`) and `luma` (a
  diagonal luma ramp as the matte; the picture is revealed from
  light to dark). Any other kind is refused by name.
- **Grade.** A clip's grade and the film's grade become compositor
  node groups run as strip modifiers: convert to sRGB, the CDL
  (slope, offset, power), contrast about mid-grey as a second CDL,
  saturation (Rec.709 luma plus the distance from it, scaled), then
  the look table, and back. The grade maths is the suite's own, on
  encoded values. Measured against the draft engine's FFmpeg grade
  on a smooth ramp: PSNR 52 dB for the CDL and contrast, 52 dB for
  the look table (OpenColorIO file transform, tetrahedral), 33 dB
  with saturation 1.4 (the draft's `eq` scales chroma in YUV).
- **Layers.** Picture and film layers over the film, above the
  grade, with their own transparency (`blend: alpha over`): a still,
  a PNG sequence or a movie with alpha. `studioLayers`
  (`src/layers-studio.ts`) renders each studio layer over black and
  over white and recovers straight alpha from the pair.
- **Sound.** Strips on separate tracks with gain keys from
  `soundplan.ts`: level, fades and ducking (`duck: { by, db, attack,
  release }` on a sound item) in one list of keys. The sound of a
  picture clip is heard only at its own speed (not reversed, ramped
  or held), as in the draft mix.
- **Export.** `ExportSettings` (container, codec, quality, preset,
  audio codec and rate, GOP); a delivery profile supplies them, and
  `DEFAULT_EXPORT` is used without one. Blender writes the time into
  the file; a stream copy without that tag makes the same film the
  same bytes.

## Device

The sequencer renders on the CPU. The compositor runs on the GPU
only where `nvidia-smi` lists one; a run that cannot start it says
so and runs on the CPU. Every render's `report` names the Blender
version, the GPUs seen and the device that ran (`deviceUsed`).

## Not built (refused by name)

A grade inside a mask (`local`), stabilising and denoising (`fix`),
the studio's finish steps (`finish`), skin protection in a look, and
the audio of a clip that is ramped, held, reversed or not at 100%.
