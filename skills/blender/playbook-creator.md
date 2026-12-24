# Playbook: creator-style film

Verified: 2026-12-10.

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

Read for: vertical, fast, talking-head or hands-on films with
captions, as made for Instagram, TikTok and YouTube Shorts. Example
client: Rimal Roastery; a 30-second 9:16 piece on brewing a drip bag,
with a founder on camera.

Fits: vertical, fast, talking-head or hands-on films with captions, as made
for Instagram, TikTok and YouTube Shorts.

Not for: a long brand film or a testimonial, which is playbook-live-action.md.

## Trigger

A hook line, a script or loose outline, a phone or camera original
at 4K or 1080p, and the destination.

The reason comes first: whom it is for, what it must change for them and
the scenario and script it comes from. Without these there is no film.

## Engine today

- Supported: reframe (16:9 to 9:16 by `x`, `y`, `zoom`), trims and
  speed ramps on silent clips, `whip`, `push`, `slide`, dissolve,
  global grade, picture layers (captions, stickers, logo), sound
  strips with ducking.
- Not yet: stabilising, denoising, local grades, audio on ramped
  clips, automatic captions (they are made outside, from a
  transcript). Do not ask for burned-in auto subtitles from the
  engine.

## Steps

1. **Hook and structure.** The first frame is the hook visual and
   the first 3 seconds carry the promise; write them first. Done
   when the first 3 seconds have one visual idea and one spoken line.
2. **Select.** Take only the best takes; cut breaths and filler.
3. **Assemble vertical**: a 9:16 timeline at the destination size
   (1080 x 1920); reframe wide footage to put the subject's eyes on
   the upper third; check the platform's safe zones before placing
   anything (platform-specs).
4. **Pace.** A new picture every 1.5 to 3 seconds for talking head
   with B-roll; an on-beat cut when music leads. [judgment]
5. **Joins**: mostly cuts; one `whip` or `push` for a change of
   place; no dissolves under 25 frames in a fast edit.
6. **Captions**: from a timed transcript, as layers made outside
   Blender; Arabic via arabic-and-uae.md. Two lines at most, 4 to 7
   words a line, 32 pt or more at 1080 wide, high contrast, inside the
   safe zone. [judgment]
7. **Grade**: bright, clean, slightly warmer than neutral for food;
   skin natural; consistent across clips.
8. **Sound**: speech first, music 12 to 18 dB under speech, never under 12, one
   sound effect at each major visual beat; check on a phone speaker.
9. **Deliver** to the destination's ceiling (delivery-and-export.md).

## Decision points

- **Original at 1080p vertical**: do not zoom beyond 110% in the
  reframe; above that the image softens. Capture larger (4K) for punch-ins;
  deliver 1080p.
  [judgment]
- **Loop**: the end can match the start frame for replays; plan it.
- **Trend sound**: needs a licence; hold: the client holds the licence
  (compliance).
- **Retime for energy**: ramp silent B-roll only.

## Quality gate

First 3 seconds checked; captions inside the safe zone on three
sample frames; captions equal the transcript as strings; sound check;
file under the ceiling. Hook strength is `viewer-or-check`.

## Output

A 9:16 master and platform exports, with the caption file.

## Failure modes

- Face hidden under the platform's interface: safe zone ignored.
- Captions lag speech: a timing offset; align by waveform.
- Over-edited: every cut a different effect; reduce joins.
- Soft vertical crop from a 1080p wide: reframe too deep.

## Effort

A 30-second piece: 2 to 4 hours of agent work and minutes of GPU.
[judgment]

## Choosing

Deepened 2026-12-14.

- A creator clip with a hook and B-roll at 4K: reframe and cut in
  the Blender sequencer or FFmpeg; not a full 3D scene for a talking
  head.
- A punch-in beyond 110% on a 1080p vertical: ask the client for a larger
  re-take; not a bigger zoom, which softens.
- A loop for replay: plan the end to match the first frame; not a
  fade, which breaks the loop.
- Trend sound: client's licence first (compliance); not a track
  from a library the client has not cleared.
- Near alternative: a template editor on the phone, when the job
  is one clip and no finishing.
