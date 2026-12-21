# What Concat has that our film editor lacked

Source: the public README and feature list of the open-source editor
Concat (AGPL-3.0), read on 2026-12-21. Nothing of it was installed,
run, linked or copied; the work below is our own code on FFmpeg. "Ours"
names the file in `packages/edit/src` unless it says otherwise.

## The table

| Concat feature | Ours (file) | Gap | Value |
|---|---|---|---|
| Stabilise | fix.ts, vidstab, op steady | no | high |
| Enhance, restore | fix.ts grain only; refuse.ts | yes | low |
| Speed ramps, curves | speed.ts, five eases | no | high |
| Reverse | conform.ts | no | low |
| Freeze frame | conform.ts hold at start only | yes: built | high |
| Transitions | studio joins; no op to set one | yes: built | high |
| Effects, looks | look.ts, lut.ts, video-fx | no | high |
| Masks | grade.ts mask, op local | no | medium |
| Chroma key | none; refuse.ts says no | yes: built | medium |
| Background removal | refused, needs a model | yes | low |
| Voice isolation | audio-check separate.ts | no | medium |
| Denoise, voice cleanup | none for sound | yes: built | high |
| Loudness | loudnorm.ts, audio-check | no | high |
| Keyframes, curves | ramps only; grade not keyed | yes | low |
| Titles, shapes | studio components, captions.ts | no | high |
| In, Out, Loop animations | studio moves | no | high |
| Multi-track picture, blends | one video track only | yes | medium |
| Auto captions | packages/captions; speech refused | partial | high |
| Export codecs | H.264; HEVC, ProRes by Blender | partial | low |
| Proxies | none; draft halves the film | yes | low |
| Sound effects library | none in the editor | partial | low |
| Scriptable (MCP, API) | tools.ts edit_look, try, render | no | high |

Notes on the table. "Value" is launch value. Enhance and upscale need a
model, so `refuse.ts` names what would do them. The colour key was
refused before because a key on a real background eats the subject; it
is built only for footage shot on a screen. Voice isolation is Demucs
(MIT) in `packages/audio-check/src/separate.ts`. HEVC and ProRes come
through `deliver.ts` on the Blender engine; there is no AV1.

Gap "yes" means a launch client could ask for it and the editor could
not do it. Launch value is for a UAE small-business film made for
Instagram, TikTok, Snapchat, YouTube and WhatsApp: vertical, short,
spoken, often shot on a phone in a noisy room.

## Built here (four steps, all in `edit_try`)

1. `freeze`: runs a clip to a second, holds that frame for 0.2 to 10 s,
   runs on. Silent while held. `cut.ts`.
2. `join`: sets a join by name from the studio's own kinds, with a
   length the kind reads well at; refuses an unknown name (lists the
   set) and a length outside the kind's window. `joins.ts`.
3. `clean`: a voice clean-up (rumble off, hiss and hum down). The noise
   reducer is useless unless told how loud the noise is, so the step
   measures the clip's pauses first. `clean.ts`, `mix.ts`.
4. `key`: a colour key over a flat colour for footage shot on a real
   screen, with despill. It first measures how much of the frame is the
   screen colour and refuses below 8 percent, so it never eats a
   subject on an ordinary background. `key.ts`, `conform.ts`.

Proof: `packages/edit/tests/concat-gap.test.ts` (9 tests) and the live
run in `docs/verification/concat-gap.txt`.

## A fault found on the way

The studio's picture component pushes in 6 percent over every clip by
default, and `compose.ts` did not turn it off. Every edited clip
crept larger, and a frozen frame was not still. `compose.ts` now sets
`push: 1`, so the edit keeps the framing the editor chose. Framing
stays the job of the reframe window.

## Not built, and why

- Stabilise, speed ramp and the effect set exist already.
- Enhance, upscale and subject cut-out need a model; they stay
  refused, with the refusal naming what would do them.
- Keyframed grade and opacity, a second video track and blend modes
  are real gaps, but each changes the timeline's shape and needs its own
  unit of work. Recommended next: a second picture track (for a
  talking head over a keyed backdrop and for overlays).
- AV1 and proxies: no client has asked, platforms take H.264.
