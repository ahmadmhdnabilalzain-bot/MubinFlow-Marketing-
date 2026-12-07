# Tools

Read when you drive an engine, a probe, or the edit suite. Tool names
and menu labels move with versions; read the installed manual before
you rely on one [unverified].

## DaVinci Resolve Studio (finishing engine)

- Use: the grade of record: correction, match, look, scopes, render.
  Resolve Studio is the paid edition; the vendor describes 32-bit float
  processing, its own colour science and a wide-gamut working space
  [S16].
- Settings that matter: project colour management (set the input
  interpretation per clip, the timeline working space, the output
  space); render tags; bit depth of the render.
- Hand-offs: CDL per shot; LUT files; an edit list that carries CDL
  as `ASC_SOP` and `ASC_SAT` lines; the project file in the grade
  folder.
- Limits: a CDL carries no contrast pivot, masks or curves; scripting
  access depends on the edition and version [unverified]. Names of
  scripting calls are not listed here; read the installed version's
  scripting document.
- Pitfalls: a viewer gamma that differs from the platform; a render
  tagged differently from the timeline; a LUT applied on top of a
  conversion that already did its job.

## Blender (second engine)

- Use: a second engine for colour checks and for graded render
  passes; its colour management uses OpenColorIO with ACES available,
  a working space, and displays and views [S7][S6].
- Settings that matter: the display and the view transform (set both
  before comparing); the scene's working space; the colour space of
  each image and movie clip; the output colour settings.
- Limits: compositor nodes give correction and masks, not a CDL file
  as such; write the CDL numbers into a grade node set and name the
  space [unverified].
- Pitfalls: leaving a creative view transform on in a delivery render;
  comparing the two engines' viewers by eye.

## The edit suite (the editor's eyes and its draft engine)

- What it gives: a look measure per shot (luma, range, balance,
  saturation, skin share, sharpness, grain); a match from one shot to
  another; an exposure start; a grade written as ASC CDL and a look
  written as a 17-point `.cube`; stills, a draft and a final render.
- Its FFmpeg engine is `tier: "draft"`: its grades are for checking
  the edit and for stills; do not deliver them as finished work.
- A finishing engine (Resolve Studio's scripting interface is the
  likeliest) would take the same timeline and return the same measures.
  Until then, say the engine in the `grade-pass` header.

## FFmpeg and probe tools

- `lut3d` applies a `.cube` with a chosen interpolation; `haldclut`
  applies a Hald table [S8]. `zscale` and `tonemap` convert transfer
  and tone-map HDR; the tone map warns about sources without mastering
  data [S8].
- Probe the master: ffprobe shows colour primaries, transfer and
  matrix, and the range tag. Done when it names BT.709 for all three
  [S3].

## Scopes

Waveform, parade, vectorscope and histogram in the engine; sample from
the source frame; record the sample box.

## Provenance

Content Credentials follow the C2PA standard [S15]. Whether a render
through an engine keeps or drops a manifest is not known here
[unverified]; record whether the master carries one, and tell the Film
Editor.
