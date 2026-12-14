# Tools

Read when you drive an engine, a probe, or the edit suite. Tool names
and menu labels move with versions; read the installed manual before
you rely on one [unverified].

## DaVinci Resolve Studio (finishing engine)

- Use: the grade of record: correction, match, look, scopes, render.
  Resolve Studio is the paid edition (listed at $295 on the vendor
  page, 2026-12-07); the vendor describes 32-bit float processing, its
  own colour science and a wide-gamut space [S16]. Which of its
  features are Studio only: the vendor page lists temporal noise
  reduction as Studio [S16]; deflicker is not named there [unverified].
  Check the edition before promising one.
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

## Which engine does what here

`film_finish` runs a Blender engine by default; Resolve runs only
where the host passes it (a GPU and a Studio licence have been asked
for, not given). That engine refuses a grade inside a mask and skin
protection in a look (secondary-grading). Node-tree work is specified
in resolve-node-finishing; other tools in tool-fluency.

## Blender (second engine)

- Use: a second engine for colour checks and for graded render
  passes; its colour management uses OpenColorIO with ACES available,
  a working space, and displays and views [S7][S6].
- Settings that matter: the display and the view transform (set both
  before comparing); the scene's working space; the colour space of
  each image and movie clip; the output colour settings.
- Limits: the Color Balance node has an Offset/Power/Slope type that
  takes CDL numbers, and no CDL file import [S19][unverified]. Type
  the numbers in, name the space they act in, and prove the round trip
  on a test chart.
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
- Probe the master: ffprobe reports the properties of a stream [S20];
  the fields to read are `color_primaries`, `color_transfer`,
  `color_space` and `color_range` [unverified]. Done when they name
  BT.709 for all three [S3] and the range is `tv`.
- Measure the data, not the tag: the `signalstats` filter prints YMIN,
  YLOW, YAVG, YHIGH and YMAX per frame [S8]. The page says 0 to 255;
  a 10-bit file printed 0 to 1023 codes in a test here (ffmpeg 6.1.1,
  2026-12-13), so read YBITDEPTH and convert by it; then to per cent
  of range (measures-and-tolerances). A tag of full
  range over data that sits at 16 to 235 is the mismatch to look for.
- Draft cures: `deflicker` smooths frame luminance with a moving
  average of 2 to 129 frames [S8]; `deband` removes banding and can add
  grain [S8]. Both are for checking a cure, never the delivery.

## Scopes

Waveform, parade, vectorscope and histogram in the engine; sample from
the source frame; record the sample box.

## Provenance

Content Credentials follow the C2PA standard [S15]. Whether a render
through an engine keeps or drops a manifest is not known here
[unverified]; record whether the master carries one, and tell the Film
Editor.

## `film_finish` (the host's finishing tool)

- Use: act `grade` renders frames (`times`) or a draft of the graded film for
  your grade pass. One act a call, named with a key (a retry with the same key
  acts once) and the timeline's stored file. The call answers at once with a
  job; call act `wait` with the job for its result.
- Gate: a pass needs its earlier pass signed. The host refuses a `grade`
  before the rough cut is signed off.
- Gives: a file or frames by reference, the measures, and for an export
  whether the file passed its delivery profile and the viewer (`deliverable`).
  Engine, device and machine time are the company's own: never write them in a
  document the client reads.
- Pitfall: a draft is for looking and is never a deliverable; an export is
  refused with the checker's own reasons when the file is off its profile.
