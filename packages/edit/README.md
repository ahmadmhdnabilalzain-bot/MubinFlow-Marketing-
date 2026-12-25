# @payroll/marketing-edit: an edit suite an agent can work

> **Direction (LEDGER 4av):** FFmpeg is not the editor's engine for
> the finished cut and grade; professional editing software, driven
> by a program, is. This package is the editor's eyes and its plan
> (the timeline, looking, takes, angles, beats), the forms the
> timeline leaves in (OTIO, FCPXML, EDL), a small finishing-engine
> interface, and FFmpeg behind it as the **draft engine** only.

A film is often not one clip. This package gives an agent an editor's
bench as data it can write and results it can look at: a timeline
document, tools to look at footage before cutting, to choose between
takes, to cut, to correct colour and light, to repair, and to render
stills, then a draft, then the final. The draft engine runs on FFmpeg
(as programs) and the studio. Proved on made-up footage the studio
rendered itself.

Names exported start `MarketingEdit`, `marketingEdit` or
`MARKETING_EDIT_`.

## What is where

- `timeline.ts`: the edit as a document (zod).
- `layout.ts`, `speed.ts`: clips in whole frames; speed and ramps.
- `ff.ts`, `probe.ts`, `stats.ts`: FFmpeg runs; source and frame
  measures.
- `shots.ts`, `look.ts`: shot changes, contact sheets, shot measures.
- `audio.ts`: the clap, the offset between angles, the beat grid.
- `takes.ts`: takes side by side; the recorded choice.
- `cut.ts`: trim, split, order, remove, multi-camera, beat cuts.
- `grade.ts`, `lut.ts`: grades, match, auto-exposure, look as a LUT.
- `fix.ts`: shake measure, stabilise, denoise.
- `conform.ts`, `mix.ts`: each clip to its frames; the sound mix.
- `compose.ts`, `render.ts`: the studio composition; stills, draft,
  final.
- `review.ts`, `bench.ts`: before and after for every change.
- `refuse.ts`: what needs a model or service, refused plainly.
- `tools.ts`, `service.ts`: the three proposed tools and their service.
- `otio.ts`, `fcpxml.ts`, `edl.ts`: the timeline written and read in
  OpenTimelineIO, FCPXML 1.10 and CMX3600 forms.
- `cdl.ts`, `interchange.ts`: a grade as ASC CDL; the view a round
  trip must keep.
- `finishing.ts`: the finishing-engine interface and the draft engine.

## Decisions

- **OpenTimelineIO: the shape, not the library.** OTIO is Apache-2.0.
  Its core is C++ with Python bindings; there is no maintained
  JavaScript library, and a Python runtime in the host is a cost this
  does not need. The timeline follows OTIO's model (a stack of tracks
  of clips with a source range, a media reference, a time warp and
  transitions between clips) and `toOtio` writes `Timeline.1` JSON a
  person's editing program can read. Grades, masks, stabilising,
  titles and sound tracks do not travel; the file says so.
- **No new dependency.** `zod` (already in the repository) and the
  studio. FFmpeg and ffprobe are run as programs, as the studio does.
  Stabilising uses FFmpeg's `vidstab` filters when the host's FFmpeg
  has them (the library is GPL: a host decision), else `deshake`.
- **One picture track.** The picture is one sequence (V1), any number
  of sound tracks, titles as studio layers. More picture tracks
  (picture in picture) are not built.
- **Frames are the unit.** Every clip is conformed to exactly its
  frames at the canvas size and rate; the same timeline and files
  make the same bytes (proved: equal SHA-256 from two folders).

## Finishing engines

`FinishingEngine` (`finishing.ts`): `conform`, `change` (any change to
a clip, shown before and after), `grade`, `stabilise`, `render`
(stills, draft, final). `draftEngine` is FFmpeg's and carries
`tier: "draft"`; every render answer names the engine and says
`draft: true`. Its grade, stabilising and denoising are for checking
the edit and for stills and drafts: they are not offered as finished
work. An engine for professional software (DaVinci Resolve Studio's
scripting interface is the likeliest; scout SF decides) is a new file
that implements the interface and is passed to `createMarketingEdit`
as `engine`; nothing else changes. It would take the timeline and
what a conform needs, and give back the same measures and frames.

### The two professional engines (phase 4)

- **Blender** (`src/blender.ts`, `engines/blender/`): working and
  proved with frames; see `docs/finishing-blender.md`. Needs Blender's
  Python (`packages/studio/three-d/scripts/install-blender.sh`).
- **Blender on a rented machine** (`packages/edit-remote`): the same
  engine run on a RunPod pod per edit.
- **DaVinci Resolve Studio** (`src/resolve.ts`, `engines/resolve/`):
  written against the scripting document and proved against a recorded
  stand-in only; see `docs/finishing-resolve.md`.

Both answer `engine`, `draft` and a `report` (device, version). The
timeline gained `reframe` on a clip (a window into the source) and
`duck` on a sound item; the draft engine crops a reframe and does not
duck. `mix.ts` now reads each leg from its own input (one input read
by three legs stalled FFmpeg).

## Interchange

The timeline leaves in the forms professional software reads:

- **OTIO** (`toOtio`, `fromOtio`): clips with source range and media
  reference, a time warp for speed, transitions; the whole timeline
  is also in `metadata.mubinflow`, so it reads back identical. An
  edit made in other software (a trimmed clip) comes back through the
  OTIO fields.
- **FCPXML** (`toFcpxml`, `fromFcpxml`): assets, asset-clips at their
  offsets, time maps for speed, transitions; grades and the look
  as metadata (FCPXML has no CDL element). It reads what it writes;
  other tools' files are read only for their plain parts.
- **EDL** (`toEdl`, `fromEdl`): CMX3600 events with source and record
  timecode, the standard pair for a dissolve, `M2` for speed, the
  clip name and source file as comments, and each grade as `ASC_SOP`
  and `ASC_SAT`. An EDL has no frame size: the canvas is given.
- **Grades as ASC CDL** (`toCdl`, `fromCdl`): slope (gain with
  exposure and white balance folded in), offset (lift), power (inverse
  gamma), saturation. Contrast about mid-gray is not in the CDL; it
  travels beside it as its own field and is named as not carried.
- **The look as a named LUT**: the `.cube` path in OTIO and FCPXML
  metadata.

`viewOf` is what a round trip must keep: each clip's source, in and
out in frames, speed, the join named with its length, the grade as CDL,
and the look. Tests write, read back and compare for all three.

## The timeline

`canvas`, `sources` (an id and a file), `tracks`: one `video` track of
clips and any `audio` tracks of items, `grade` and `look` for the
whole film, `layers` (a studio component, when, how long, its props),
`finish` (studio finish steps, such as `vignette`) and `decisions`.
A clip has `source`, `in`, `out` (seconds of the source), `speed`
(percent), `ramp`, `reverse`, `hold`, `grade`, `local` (a grade in a
mask), `fix` (`stabilise`, `denoise`), `audio` (level, fades, mute),
`join` (a studio join into this clip, overlapping the one before)
and `at` (a position; omitted, it follows the last clip).

## Looking, choosing, cutting, colour

- **Look** (`lookAt`): size, rate, length, sound, loudness (EBU R128),
  shot changes (hard cuts, from thumbnail steps; a slow dissolve is
  not found and the answer says so), a contact sheet at chosen times,
  and for each shot exposure (luma percentiles, clipped and crushed
  shares), colour balance (gray-world, `warm`, `cool` or `neutral`),
  saturation, skin-coloured share, sharpness and grain.
- **Speech as timed words: refused.** No recogniser is installed. What
  would do it: Whisper (code and weights MIT) as a host program
  (whisper.cpp or faster-whisper), or a hosted service. It can be in
  the product as a host install, not in this package: weights are 75 MB
  to 3 GB. Until then the bench measures loudness and silence only.
- **Takes** (`compareTakes`): one sheet, one row a take, the same
  frames of each, the same measures (sharpness, exposure, shake,
  loudness). The bench does not choose; `choose` records which and why.
- **Angles by sound** (`alignByEnvelope`): the clap's onset in each
  recording and the offset from matching the sound envelopes
  (confidence is the match's peak over its mean; above about 5 is a
  clear match). `multicam` cuts between angles at common times.
- **Beat grid** (`beatGrid`): the rise of the sound's envelope is the
  onset strength; the tempo (60 to 200) is the lag at which it repeats
  most; the phase is where a comb of beats collects most of it.
  `cutOnBeat` moves each cut to the nearest beat within a limit.
- **Speed**: constant percent, or a ramp eased with the studio's
  curves (copied: the studio does not export `ease`), with hold and
  reverse. A clip with a ramp, a hold or a reverse has no sound.
- **Colour** (measured here; the draft engine applies it for checking
  only): exposure (stops), temperature, tint, contrast,
  saturation, lift, gamma, gain, per clip and for the whole; `match`
  brings one shot to another by the mean and spread of each channel;
  `expose` brings the median to a target without passing a ceiling on
  the 99th percentile; a look is a `.cube` table (written from a grade
  with `writeCube`, or supplied), applied with skin-coloured pixels
  kept as they were; a local correction is an ellipse or rectangle
  with a feather, inside or outside.
- **Repair** (draft engine): `steady` (two-pass), `denoise`
  (`hqdn3d`), `clean` (a voice's hum and hiss, the floor measured from
  the clip's pauses).
- **Cut, time and picture** (from the Concat survey, see
  `docs/plan/concat-gap.md`): `freeze` (a chosen effect, named: hold a
  frame mid-clip), `join`
  (a studio transition by name, refused outside its frame window),
  `key` (a colour key for footage shot on a screen, refused when no
  screen is there).
- **Before and after**: every change returns a sheet (before above,
  after below) and both sets of measures.

## Tools proposed

Not added to the contract or the host. To add them, put the three
inputs in `packages/contract/src/marketing-tools-media.ts` (re-export
from `@payroll/marketing-edit`: `MARKETING_EDIT_TOOLS` carries the zod
inputs), list `edit_look`, `edit_try`, `edit_render` in
`marketing-tools.ts` beside `media_render`, and give the host a
handler that calls `createMarketingEdit({ files, work })` with its
Files port (`local(ref)` and `keep(file, purpose)`).

All three: callable by the maker of the piece's video deliverable, in
its task (`render` also once the production plan is signed).

- `edit_look`: piece; up to 12 sources (id, ref); times (up to 12);
  `align`; `beats`; `speech`. Answers, for each source: measures,
  shots with their measures, cuts, a sheet ref; the offsets; the beat
  grid. `speech` is refused.
- `edit_try`: piece; timeline; one `op`. Answers the timeline with the
  op applied, and a report: the before and after sheet ref and both
  sets of measures.
- `edit_render`: piece; timeline; mode (`stills`, `draft`, `final`);
  times. Answers a file ref, frame refs, measures (frames, seconds,
  bytes, loudness, SHA-256), the plan of clips, and the engine that
  made it with `draft: true` for the FFmpeg engine.

`op` is one of `grade`, `expose`, `match`, `steady`, `denoise`,
`local`, `look`, `takes`, `choose`, `split`, `trim`, `order`,
`remove`, `beat-cut`, `clean`, `key`, `freeze`, `join`, or `refuse` (a
need from the list below).

Bounds (`MARKETING_EDIT_LIMITS`): 12 sources, 200 clips, 12 stills,
600 seconds, 6 takes; per task 20 looks, 30 tries, 6 stills, 3
drafts, 2 finals; over a piece 60, 90, 24, 12, 6. The renders count
against the same ledger as `media_render`; the host decides whether
the two share one. The final goes through the same analysis and
viewer as any final. Files are references; no path an agent names is
read. A timeline's own paths are references the Files port resolves.

## What needs more than this: refused

Each returns `{ ok: false, code: "not-connected", kind, ... }` with
what does it, what an adapter takes and returns, and what to do today.

- Speech as words: a Whisper-class model with word times. Takes a
  file, a language, a span; returns words with times.
- Relighting: a video relighting model, or a 3D re-render. Takes a
  clip, a light direction, colour, strength; returns a clip.
- Cut a subject out: video matting and tracking (SAM class), or a key
  on footage shot for it. Takes a clip and a point or box; returns an
  alpha matte.
- Remove an object: a video inpainting model. Takes a clip and a mask
  or box; returns a clip.
- Enlarge to cinema size: video super-resolution. Takes a clip and a
  target size; returns a clip.
- Add frames: frame interpolation (RIFE class). Takes a clip and a
  target rate or speed; returns a clip.

FFmpeg has `minterpolate`; it tears on real footage and is not offered.
Scout SE prices these services.

## Picture tools

Four functions, each a single FFmpeg run through `src/ff.ts`, each
measuring its own output. Export wiring is the lead's.

- `redact(in, out, { box, mode })`: blur, `pixelate` or `delogo` a
  box the caller gives (x, y, w, h, optional `from`, `to` seconds). A
  box outside the frame or empty is refused. Checks: the inside of
  the box changed and the outside did not. Nothing finds faces.
- `straighten(in, out, { degrees, fit, colour })`: rotate -45 to 45;
  `crop` zooms just enough to hide the corners, `pad` keeps the whole
  picture on a colour (RRGGBB). Size and frame rate are kept.
- `sphereView(in, out, { yaw, pitch, roll, hFov, vFov, width, height })`:
  a flat view from a 2:1 equirectangular video (`v360`). No tracking.
- `deinterlace(in, out, { mode, force })`: `idet` measures first
  (`detectInterlace`); `bwdif` in `frame` mode keeps the rate, `field`
  doubles it. A source that measures progressive is refused unless
  `force`. `idet` reads smooth synthetic footage as undetermined, and
  very fine synthetic detail as interlaced; real footage is the aim.

A missing filter in the host FFmpeg throws naming it. FFmpeg 6.1 is
the floor. Tests: `tests/picture-tools.test.ts`.

## Time tools: dead air, smart cut, audiogram

Each takes an input and an output path, returns a typed result with
its checks, and throws with a plain reason. Not yet exported from
`index.ts`.

- `dead-air.ts`: `removeDeadAir` finds pauses with `silencedetect`
  (defaults -35 dB, 0.6 s), `keepRanges` keeps speech with 0.15 s
  before and 0.2 s after, and the caller's `fillerIndices` into
  `words` drop those words (nothing guesses fillers). The join is
  re-encoded, ranges snapped to frames; it returns the kept ranges, a
  source-to-output time map and the measured length, which must match
  the kept total within one frame.
- `smart-cut.ts`: `smartCut` re-encodes only the frames to the next
  keyframe and from the last one, copies the rest, and compares the
  frame count and the first, last and join frames with an accurate
  cut. H.264 only; another codec, a variable rate, a profile it cannot
  match, a span with no whole group of pictures, or a mismatch is
  refused with the advice to use an accurate cut. The sound of the
  span is re-encoded (AAC, source rate and layout) and checked in sync.
- `audiogram.ts`: `makeAudiogram` draws `showwaves` over a colour or a
  still, at 1080x1920, 1080x1080 or 1920x1080. Loudness (`ebur128`)
  must stay within 0.5 LU and the video length within one frame of the
  sound's.

## What a host must add

A Files port; a host FFmpeg with `libx264`, `ebur128` and (better)
`vidstab`; Chromium and the studio's assets (fonts); a place for the
work folder outside the repository; the three handlers; the render
ledger; the tools in the contract, with the callers above; the viewer
and analysis the final already goes to.

## What the studio would give (not changed)

- Export `ease` (and the preset names) so speed ramps share the code.
- More joins than `dissolve`, and finish steps than `vignette`, would
  widen the edit: today a join is a dissolve.
- `headline` draws a soft plate behind its text unless `scrim: "none"`.
- Stills and a draft render the whole film, then take frames; a
  cheaper stills path would speed review of a long film.

## Proof

`pnpm --filter @payroll/marketing-edit test` renders the footage
(cached in the system temp folder), then runs the bench against it.
Frames to look at are kept in `<tmp>/edit-proof-out`.
