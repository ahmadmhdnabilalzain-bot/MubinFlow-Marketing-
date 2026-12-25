# Who does the work

Verified: 2026-12-06

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

## When to use

For every task on a shot, to route it. The agent works with the
repository's edit bench (what it can do), a connected service, or a
change of the shot. Claiming a result a route cannot give is the commonest
error.

## What the bench does

The edit suite is a draft engine on FFmpeg and the studio. It can,
today: conform and cut; measure shake and steady it; denoise; correct
and match colour; mask by shape (ellipse, rectangle) for a local
correction; lay titles and studio graphics; render stills, a draft and
a final. Its stabiliser uses a two-pass filter where the host has it,
else a simpler one; its grade, steadying and denoising are for
checking the edit and for drafts, not offered as finished work.

## What it refuses today

Each answer is `not-connected`, with what would do the work:

- **Speech as timed words**: not a composite job.
- **Relight**: moving or adding a light. A grade is not a relight.
- **Cut-out**: segmentation of a subject from footage. Today: a plain
  background or a shape mask.
- **Removal**: filling a hole across frames. Today: reframe, crop or
  cut to another take.
- **Enlargement** with new detail. Today: a plain scale.
- **New frames**: smooth slow motion. Today: frame repeat in a draft
  preview only, never in a delivered film (5ai).

## Three routes, and no person

No desk compositing artist, freelancer or outside vendor works for the
agency, and no step waits for a person (settled 24 December). Where a
file of this pack names a person, desk or vendor at work, read it as
knowledge of the craft, never as a route. We book no shoot: where a
file says reshoot or shoot, it means ask the client for their own new
footage or photograph, or generate a new take.

1. **Bench**: the task is in the list of what it does, including
   Blender through its engine. The agent runs it, measures it, records
   it. A measure is not a judgment of looks.
2. **Service**: a model or hosted service connected through an
   adapter. Paid; only as an `effects` asset of a signed generation
   plan, within its estimate, and the result is data to check, not a
   truth. If no adapter is connected the answer is the refusal above.
   No generation upscaler and no other maker of pictures or film: films
   come only from Muse Video 2 or Happy Wan, pictures only from Nano
   Banana 3, Flux 3.1 or Muse Image 2 (5ay, 4pa).
3. **Change the shot**: a crop, a hold, another take, a new generation
   or the client's own new footage. Where none of the three can do a
   task, write the row as not done and tell the Creative Director.

`held for machine check` means a result exists and the blind viewers
(`viewer-frames`) and the measures must read it before it is used.

## Routing table

- Plain-background cut-out, still: a supplied cut-out (bench places
  it) or a service matte read by the blind viewers.
- Cut-out in motion with hair or glass: a service matte, read by the
  blind viewers; if it fails, change the shot.
- Product placement, locked camera: Blender or a bench layer; shadows
  and edges are the work. If it cannot be matched, change the shot.
- Removal: reframe, crop or another take; else a new generation.
- Relight: shape-masked correction by bench; else a new take.
- Track and attach: Blender's tracker through the engine; else a
  locked shot.
- Steady and denoise: bench.
- Enlarge: plain resize only (720p into 1080p); no upscaler model.
- Added frames: never repeated frames; a clip short of true in-between
  frames is refused and re-made at the rate (5ai).
- Graphics in screen space: bench (studio layers).
- Final viewing of any composite: the blind viewers (`viewer-frames`)
  and the measures; a score alone cannot say it looks right.

## What the agent never claims

- A hard key or matte is finished because a tool's default ran.
- A face is repaired because a score is high.
- A smooth, tear-free slow motion exists from a 30 fps source.
- Anything about smoothness or feel from still frames: that needs a
  blind model viewer, and is marked so.

## When a task is hard

A hard row is not a dead end: decide the route above, write the fields
of [brief the desk](../playbooks/brief-the-desk.md) as the record of
what the result must be, and check any returned result with [accept
returned work](../playbooks/accept-returned-work.md). The agent cannot
view a phone or attend a room; say so.

## Licences

FFmpeg is licensed under the LGPL; some optional parts and
optimisations are GPL and, if used, the GPL applies to the whole [S19].
The host decides the build. The FFmpeg legal page does not name the
stabiliser library, so its licence is not confirmed here; the agent
notes in the pass which stabiliser the render used and does not assume
its licence.

## Failure modes

- Promising a result the bench cannot make because the brief asked.
- Routing a hero face to a service and calling it finished.
- Spending outside an asset because the task was small.
