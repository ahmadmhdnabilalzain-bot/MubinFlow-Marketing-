# Who does the work

Verified: 2026-12-06

## When to use

For every task on a shot, to route it. The agent works with the
repository's edit bench (what it can do), a person at a desk, or a
connected service. Claiming a result a route cannot give is the commonest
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

- **Speech as timed words**: not a compositor's.
- **Relight**: moving or adding a light. A grade is not a relight.
- **Cut-out**: segmentation of a subject from footage. Today: a plain
  background or a shape mask.
- **Removal**: filling a hole across frames. Today: reframe, crop or
  cut to another take.
- **Enlargement** with new detail. Today: a plain scale.
- **New frames**: smooth slow motion. Today: frame repeat for a short
  ramp.

## Three routes

1. **Bench**: the task is in the list of what it does. The agent runs
   it, measures it, records it. A measure is not a judgment of looks.
2. **Desk**: a hard matte, hand roto, a hard track, a hero face, the
   final look at a desk. The agent writes the specification, the
   frame ranges and the checks, and marks `held for machine check`;
   the blind viewers read the return.
3. **Service**: a model or hosted service connected through an
   adapter. Paid; only as an `effects` asset of a signed generation
   plan, within its estimate, and the result is data to check, not a
   truth. If no adapter is connected the answer is the refusal above.

## Routing table

- Plain-background cut-out, still: a supplied cut-out (bench places
  it) or a service matte read by the blind viewers.
- Cut-out in motion with hair or glass: person.
- Product placement, locked camera: person or bench-aided specification;
  shadows and edges are the work.
- Removal on a still plate: person (patch); on a moving plate: person
  or service.
- Relight: shape-masked correction by bench; the rest, service or person.
- Track and attach: planar track by person; the agent specifies and
  checks.
- Steady and denoise: bench.
- Enlarge and frames: service by asset; otherwise refuse and say so.
- Graphics in screen space: bench (studio layers).
- Final viewing of any composite: the blind viewers (`viewer-frames`)
  and the measures; a score alone cannot say it looks right.

## What the agent never claims

- A hard key or matte is finished because a tool's default ran.
- A face is repaired because a score is high.
- A smooth, tear-free slow motion exists from a 30 fps source.
- Anything about smoothness or feel from still frames: that needs a
  blind model viewer, and is marked so.

## Briefing and checking a person's work

A `held for machine check` row is not a dead end: write the brief
([brief the desk](../playbooks/brief-the-desk.md), [enlargement and
repair](../playbooks/brief-enlarge-and-repair.md)), choose the tool
([Nuke and After Effects](
../playbooks/hand-off-to-nuke-and-after-effects.md)), check the return
([accept returned work](../playbooks/accept-returned-work.md)), and for
a live review write what the person carries in
([client in the room](../playbooks/client-in-the-room.md)). The agent
cannot do the desk work, view a phone or attend a room; say so.

## Estimating people's time

Put hours in the pass for every `held for machine check` row, so the
Creative Director can decide: 5-second one-person roto 2 to 4 hours;
planar track 20 to 30 minutes, with occlusion 2 hours or more; hero
product placement with reflection and track 3 to 5 hours. [judgment]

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

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Nuke 17.1: SplatRender can relight Gaussian Splats with Direct, Point and
  Spot lights, with shadow Strength, Softness, Resolution, Bias, Depth
  Quality, Depth Range and Cutoff; the release index runs 14.0 to 17.1
  [S16450].
- Fusion is the node page inside DaVinci Resolve (node tree; merge, insert,
  mask, adjust, fine-tune animation), GPU accelerated, with FBX and Alembic
  import; the page lists Resolve free and Resolve Studio 21 at $295, a page
  price read today, quote it only as that [S16451].
