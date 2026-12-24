# Playbook: live-action film

Verified: 2026-12-10 (engine note read the same day).

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead.

Read for: brand films, testimonials, interviews and event films shot
on a camera. Example client: Daleel Home Care, a 60-technician
maintenance firm; a 90-second testimonial of an annual-contract
customer, 16:9 master with a 9:16 cut.

Fits: brand films, testimonials, interviews and event films shot on a camera.

Not for: a short vertical creator film (playbook-creator.md) or a film of
generated pictures (playbook-generated.md).

## Trigger

An approved brief, a shot list and footage with its consent and
licence record.

## Engine today

- Supported: trimmed clips, reframes (one 4K source into wide, medium
  and close crops), nine joins, a global grade per clip and film,
  picture and film layers (titles, lower thirds, logo), sound strips
  with fades and ducking, export from a delivery profile.
- Not yet: stabilising and denoising, a grade inside a mask, skin
  protection in a look, audio on ramped or reversed clips
  (engine-support.md). Plan around these before asking.

## Steps

1. **Ingest and log.** List each file: duration, frame rate, type
   (constant or variable), resolution, codec, camera, audio
   channels. Done when the log has no unknown field and any variable
   rate is flagged (vse-proxies-sync-framerates.md).
2. **Check the plate.** Sample a frame from every clip: exposure,
   noise, shake, focus. Mark clips that need a stabilise or a
   denoise pass; those go to a separate job first
   (tracking-and-stabilisation.md). Done when each clip is
   `ready`, `pass needed` or `reshoot`.
3. **Sync** sound to picture by transcient, check at start and end
   (sound-in-blender.md).
4. **Assemble** the selects on the timeline from the cut list by
   frame, one timeline, one rate. Done when the timeline duration
   equals the plan within one frame.
5. **Cut**: dialogue first, then pictures that serve it; remove
   breaths and filler only when the pace needs it; keep 3 to 6
   frames of room tone either side of speech. Cutting craft lives in
   [video-editing](../video-editing/SKILL.md).
6. **Cover jump cuts**: with a reframe that changes the shot size by
   at least 15%, or a cutaway; a cut between two near-identical
   frames reads as a mistake. [judgment]
7. **Joins**: cuts for dialogue; a dissolve of 8 to 12 frames only
   across time; `dip` for chapters. No `whip` in a testimonial.
8. **Grade**: balance exposure and white balance per clip first,
   then match clips, then a film look (colour-ocio-aces.md). Skin:
   check the face in the sample frame against the reference; a look
   that turns skin orange is reduced, since protection is not
   built.
9. **Layers**: names, lower thirds, logo end card as layers made
   outside Blender; Arabic via arabic-and-uae.md.
10. **Sound**: duck music under speech, fade ends, write a stem set.
11. **Render and deliver** (delivery-and-export.md).
12. **Judge** with judging-a-finish.md.

## Decision points

- **Two-camera interview**: reframe one 4K camera for the close and
  use the second for the wide; switch on a thought or a gesture, not
  on a timer. [judgment]
- **A noisy low-light plate**: reshoot if possible; else a denoise
  job; never cover it with grain, which adds noise.
- **Handheld shake**: if the shake is part of the idea, keep it;
  else a stabilise pass costs a zoom of 5 to 8%.
- **A client who is camera-shy**: more B-roll and a tighter edit;
  consent for any new use.

## Quality gate

Every cut is on the cut list; grade matches across clips on three
sample frames; faces are not orange; lower thirds are inside the
safe zone; sound under the destination's loudness target
(video-editing `loudness-standards.md`); consent and licences on
file (compliance). Look and feel: `viewer-or-check`.

## Output

A finished master and the delivery files, plus the job note and the
judging sheet. Output format: the delivery profile.

## Failure modes

- Face appears green or orange after the film look: a look too
  strong; reduce, or grade the face on its own in a pass.
- Jump at a join: no handles.
- Voice level jumps between clips: gain keys per clip, then the
  outside mix.
- Titles clipped on a phone: the safe zone not applied.

## Effort

A 90-second testimonial: about half a day of agent time for
assembly and grade, and about 10 to 30 minutes of rented GPU
for the render. [judgment]

## Choosing

Deepened 2026-12-14.

- Two cameras for an interview: reframe the 4K close from one and
  use the second for the wide; switch on a thought, not a timer.
- A noisy low-light plate: reshoot; else denoise; never add grain
  over it.
- Handheld shake that is part of the idea: keep it; otherwise
  stabilise at a 5 to 8% zoom cost (tracking-and-stabilisation.md).
- Titles or 3D into the plate: camera solve and the compositor
  hand-off (three-d-compositor-handoffs.md); not a flat overlay on a
  moving shot.
- Near alternative: Resolve for a long interview edit
  (vse-versus-resolve-premiere.md).
