# Tools

Verified: 2026-12-14

For each tool: what you use it for, the settings that matter, limits,
what a program can do through it, pitfalls. The edit suite is a bench
the lead built for the editor's eyes and plan; the finished cut and
grade are made by professional software behind a finishing engine, not
by the bench [S19]. Read the live README before relying on a bound.

## The edit suite (`packages/edit`)

Three tools are proposed and not yet in the product's contract or host
[S19]. Until they are, work as the playbooks say and write what you could
not do as `not checked: <tool>`.

### `edit_look`
- Use: measure before you cut. Up to 12 sources a call. Read the figures
  and the watching note; no contact sheet goes to a Claude seat (4ox).
- Gives, per source: size, rate, length, sound, loudness,
  shot changes, a contact sheet at the times you ask, and per shot
  exposure, colour balance, saturation, skin-coloured share, sharpness
  and grain [S19].
- Options: `align` finds the offset between recordings by sound (a clear
  match is a confidence above about 5); `beats` gives tempo (60 to 200)
  and phase; `speech` is refused.
- Pitfall: a slow dissolve is not found as a shot change, and the answer
  says so; generated clips have no clap, so `align` is for real footage.

### `edit_try`
- Use: apply one change and see before and after. One `op` a call:
  `trim`, `split`, `order`, `remove`, `beat-cut`, `takes`, `choose`,
  `grade`, `expose`, `match`, `look`, `local`, `steady`, `denoise`,
  `freeze`, `join`, `clean`, `key`, or `refuse` for a need the suite
  cannot meet [S19]. The last four:
  [edit bench steps](../video-editing/edit-bench-steps.md).
- Gives: the timeline with the op applied and both sets of measures; no frame
  sheet goes to a Claude seat (4ox).
- Pitfall: its grade, steady and denoise are for judging the edit; they
  are not finished work [S19]. Ask the `colourist` for the grade.

### `edit_render`
- Use: `stills` at chosen times (up to 12), `draft` for pace and joins,
  `final` through the finishing engine.
- Gives: a file reference, frame references, measures (frames, seconds,
  bytes, loudness, SHA-256), the plan of clips and the engine; the draft
  engine's answers carry `draft: true` and are never delivered [S19].
- Pitfall: stills and a draft render the whole film first, so budget
  them.

### Bounds
12 sources, 200 clips, 12 stills, 600 seconds, 6 takes per call; per task
20 looks, 30 tries, 6 stills, 3 drafts, 2 finals; over a piece 60, 90,
24, 12, 6. Renders count against the same ledger as other renders [S19].

## The timeline document

One picture track (V1), any number of sound tracks, titles as studio
layers; each clip has source, in, out, speed, ramp, reverse, hold,
grade, local grade, fix, audio, join and position, all in frames at the
film's rate [S19]. It follows OpenTimelineIO's model: a stack of tracks of
clips with a source range [S7][S8]. Only one picture track is built: no
picture in picture.

## Interchange

OTIO, FCPXML 1.10 and CMX3600 EDL are written and read; a grade travels
as ASC CDL and a look as a named `.cube` table [S19]. What does not
travel: masks, stabilising, titles and sound tracks in some forms; the
file says so. Always read the view a round trip must keep: each clip's
source, in and out, speed, join and grade. After any hand-over to
professional software, check it against the lock list.

## Finishing engines

- `draftEngine`: FFmpeg, tier `draft`. It has the filters this work
  needs, such as `xfade`, `setpts`, `loudnorm` and `minterpolate` [S11], and
  the suite does not offer `minterpolate` because it tears on real footage
  [S19].
- The house engine, by owner ruling (LEDGER 4bv): Blender driven by code
  on a graphics-card machine rented per second and stopped after each
  edit, with FFmpeg beside it. DaVinci Resolve Studio and Adobe software
  are not bought, so the agent has no seat in either and never writes
  that it used one. Free Resolve stays in reserve for a type of film a
  test shows Blender cannot finish; that is the lead's call, not yours.
  Resolve Studio's Python scripting is a Studio feature [S12], so it is
  not a route here. What a person does in Premiere, Resolve, Final Cut or
  After Effects is reached by hand-over: see
  [nle seats and routes](frameworks/nle-seats-and-routes.md).

## What is refused (`not-connected`)

Speech as timed words (a Whisper-class model), relighting, cutting a
subject out, removing an object, enlargement to cinema size and added
frames [S19]. That is the suite only: timed words come from
`packages/captions` or the voice service ([auto
captions](playbooks/auto-captions.md)). None is faked. Write the
need and the frames in Open items and name who it goes to (the
`compositor` for the cut-outs and clean-up).

## Probing and loudness

Probe every export (size, rate, duration, bytes, loudness, true peak) with
the host's probe; measure loudness on the exported file, not the mix.
The platform's or station's delivery spec decides the figure
([platform-specs](../platform-specs/SKILL.md)). The rule is in the sound
designer's loudness documents (
`../sound-designer/frameworks/broadcast-loudness-documents.md`) and its
loudness by destination (
`../sound-designer/frameworks/levels-ducking-and-bands.md`). Check true
peak on the master before the encode: encoding adds up to 1 dB of
overshoot, so a -1 dBTP ceiling after the encode means about -2 dBTP
before it [judgment]. Then measure again on the encoded file. The
FFmpeg way to measure and correct is audio loudness (
`../ffmpeg/audio-loudness.md`); sync limits between sound and picture are
in beat grid and sync (
`../sound-designer/frameworks/beat-grid-and-sync.md`).

## Captions and titles

Titles are studio layers set in Arabic-capable fonts; set text is looked at
in a render, because shaping and joining can fail in a tool [S17]. A caption
file is made from the locked cut and rebuilt after every change.

## Limits you carry

You cannot hear and you cannot watch motion; you judge from measures and
the video note (4or, 4ox). No frames go to Claude; a cropped caption still
is the one exception. State the input behind every check, or write
`not checked`.

## `film_finish` (the host's finishing tool)

- Use: act `conform` makes the rough cut's draft; act `export` makes the
  finished file through a delivery profile. One act a call, named with a key
  (a retry with the same key acts once) and the timeline's stored file. The
  call answers at once with a job; call act `wait` with the job for its
  result.
- Gate: a pass needs its earlier pass signed. The host refuses an `export`
  before the grade and sound passes exist, and a `conform` before the
  production plan (and any generation plan) is signed and its assets accepted.
- Gives: a file or frames by reference, the measures, and for an export
  whether the file passed its delivery profile and the viewer (`deliverable`).
  Engine, device and machine time are the company's own: never write them in a
  document the client reads.
- Pitfall: a draft is for looking and is never a deliverable; an export is
  refused with the checker's own reasons when the file is off its profile.

## Choosing

- **The suite's `draft` engine** fits a look at joins and pace; **the
  finishing engine** fits any final; **a person in an NLE** (by
  [hand-over](playbooks/hand-over-to-a-person.md)) fits what neither does.
- **OTIO as the master, EDL or XML as a view** fits every hand-over; the
  measured losses of each are in the [interchange
  reference](library/h9/interchange-reference.md): EDL drops audio tracks,
  XML lost a retime, and an AAF could not be written from path-only
  media.
- **Grade as ASC CDL or a named `.cube`** fits a look that travels; masks
  and stabilising do not travel.
- **Code-rendered video** (see [code-rendered
  video](frameworks/code-rendered-video.md)) fits many versions of a fixed
  layout; it is not a seat for a footage edit.
- **`not checked: <tool>`** is written when a tool is not connected; a
  look not made is never claimed.

## Traps

- Claiming a Resolve or Adobe seat the agency does not hold.
- Trusting a file because it opened: read the lock list against it.
- Using `align` on generated clips, which have no clap.
