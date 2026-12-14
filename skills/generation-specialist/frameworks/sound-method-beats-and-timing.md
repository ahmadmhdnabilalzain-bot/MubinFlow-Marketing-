# Sound method: beats and timing to picture

Verified: 2026-12-11

Use to place sound in time: the sound beats of a piece, the sentence
that tells a video model what is heard and when, the slots a voice must
fit, and how clips and sound join. Method and routes:
[sound method](sound-method.md). Numbers on the mix are in
[loudness](sound-method-loudness.md); the finer rules of beat grids and
pace are in the sound-designer's frameworks
(`../../sound-designer/frameworks/beat-grid-and-sync.md`,
`pace-and-breath.md`). Marked [judgment] where the number is ours.

## Sound beats

A sound beat is a moment where what is heard changes in a way the
viewer notices. A 15 s film has four to six, never one per cut.

1. **Hook** (0 to 2 s): the first sound that earns the next second. A
   voice starts 0.2 to 0.5 s after the first picture; sound at frame 0
   clips, after 1 s loses the hook [judgment; pace and breath].
2. **Turn**: the change of state in the story (a pour, a reveal, the
   product appearing). One accent, landing within 3 frames of the
   visible change.
3. **Line**: the one spoken or sung idea. One line per film beat; a
   key word on the turn.
4. **Hit**: an impact or sting. At most one accent per 3 s [sound
   designer principle 5].
5. **Silence**: the half-beat when sound stops. Use once or twice; a
   silence needs a picture that holds it.
6. **Out**: the end. Music ends on a beat or a bar line with a tail of
   0.5 to 1.5 s, or fades over 15 to 45 frames; the last word ends
   0.4 s or more before the last frame where an end card follows.

Write the beats as a row per beat: time in seconds and frames, the
picture event, the sound, the layer (voice, music, effect), and its
route (native or separate). Done when every beat has a time to the
frame and every silence is marked as chosen.

## Frames at the clip's rate

Time in frames at the clip's own rate, not at 30. The anchor film was 24
frames a second (one frame is 41.7 ms); a social export is often 30 (33.3
ms) [anchor file]. Sound a frame late reads as sync; a frame early reads
as a fault; effects sit within one frame of the event; a hit starts 1 to 2
frames early [judgment; beat grid]. Read the rate from the clip with
ffprobe before computing any frame.

Beat n of a track at tempo T sits at round(n x 60 x fps / T) frames from
the first beat. At 24 fps and 100 bpm that is 14.4 frames, so beats fall
on 14, 29, 43, 58; computed from the exact time so rounding never
accumulates [beat grid; engine test]. Ask a generated track for a tempo,
then measure the tempo you got and plan on the measured number.

## The sound sentence in a film prompt

The maker's guide: subject, action, scene, style, camera, then audio;
audio is a real input, and a layer left out is decided by the model's
default [S7][S8]. The sample study agrees: naming the sound lifted the
sound mark from 3.4 to 5.6 [S89]. Write it so.

1. Put the sound after the picture clauses, in the shot it belongs to,
   not in a single block at the end of a long prompt.
2. Say what is heard, one thing per clause: "wind over sand, a cup set
   on a brass tray, no music".
3. Use the guide's marks only for sound: music in round brackets, an
   effect in angle brackets, speech in braces [S7]. The mark for an
   on-screen caption is never used here (no words on screen).
4. In a timed prompt put sound inside its range: "0 to 4 s: ...; a low
   hum builds; 4 to 5 s: the hum stops, one second of room tone; 5 to
   9 s: ..." Time ranges are budgets in one-second steps, not edit
   points; too little in a range frees the model, too much drops a beat
   [S7][S8].
5. Name who speaks and who is only heard: who is on screen, who is a
   voice from outside the frame. Speech goes in quotes or braces, the
   line in full.
6. End with the exclusions: no subtitles, no on-screen text, and no
   music if a bed will be laid [S8][S89].
7. Describe a sound by its source and its distance: "a kettle, close";
   "traffic, far, below" [judgment]. Adjectives like "epic" give the
   model the average.
8. Frame-accurate sync cannot be asked by timestamp [S7]. Ask for the
   beat; cut the match in the edit.

Example, one 8 s shot, our words: "A single cup of coffee on a stone sill
at dawn; the camera pushes in slowly. Sound: distant call to prayer far
away, a spoon touching the cup once at 3 s, then room quiet. No music, no
speech, no subtitles."

## Voice slots

A voice is made apart and must fit a slot measured in seconds.

1. Set the slot from the shot list: start frame and end frame of the
   line, from the sound-designer's
   `pace-and-breath.md`.
2. Write the script as spoken ([Arabic voice](sound-method-arabic-voice.md)
   for the Arabic rules). A 15 s film carries about 30 to 38 English
   words, a 30 s film 65 to 80; Arabic has no fixed ratio, so measure it
   against its own slot [pace and breath].
3. Make a proof of the line alone. Measure its duration to 0.01 s.
4. Within 4 per cent of the slot: nudge speed (0.96 to 1.04) or trim the
   gaps. Over 4 per cent: cut a word and remake. Never beyond speed 1.1.
   Under by more than 8 per cent: lengthen a gap at an idea break, never a
   word [pace and breath].
5. Make each line apart when the film is cut to a grid: the gap between
   lines is then set to the frame in the edit.
6. A voice line never moves to a beat; the beat or the cut moves.

## Native clips joined together

A film of several generated clips has several native tracks, each with
its own ambience, level and music guess.

- Cut on picture first; then lay one continuous bed across the joins and
  keep native sound only for effects that belong to a shot.
- A join where ambience changes is a seam: crossfade 6 to 12 frames, or
  hide it under a hit or a swell [judgment].
- Extension drifts: after one or two extensions of a clip, re-anchor
  with a fresh start frame [S23]; the extended sound drifts too, so
  re-lay its music and speech from the separate files.
- A model that makes one 45 s clip in one pass (Happy Wan to 45 s) gives
  one continuous track; check the seams between its nine shots on the
  anchor-style cuts: hard cuts on speech pauses and impacts hold best
  in the samples [samples files, cuts lines].
- Do not duplicate a clip's native music at the start of the next:
  repeated bars at a join read as a loop fault.

## Music and effects: tool facts

Read 2026-12-11 from `docs/benchmarks/higgsfield/audio-models.md` and
`docs/benchmarks/makers/finish-eleven.md`.

- Music v2 and v2.5: length 3 to 600 s (lyrics up to 120 s);
  `force_instrumental` for a bed; the tool gives four variations
  (older notes say three). Plan to listen to four and pick one.
- Licence and rights terms for Music through Higgsfield: not found.
  Mark them "not found" in the estimate and take the plan terms from
  the client's contract, never from memory.
- Music cost per minute: not found on a page read; do not quote one.
- Effects: search and download are in the connector
  (`search_sound_effects`, `download_sound_effect`), or generate with
  `eleven_text_to_sound_v3` (USD 0.12 a minute). Place each hit within
  one frame of the visible event.

## When the standard method is wrong

- A film cut tightly to a licensed track: the track is first; the
  picture is cut to its grid and the voice sits in the gaps.
- A 5 s sting: no voice, one or two sound beats, native is enough.
- A film that will be dubbed: leave a clean dialogue-free stem and keep
  the lines short; a longer language needs a slot with 10 to 25 per cent
  slack [judgment].
- Muted-first social film: captions carry the line; the sound adds
  texture and the first-second hook only.

## Failure modes

- Counting words for length instead of measuring the take.
- Writing "music builds" with no beat for the build to land on.
- Frames computed at 30 fps on a 24 fps clip: every frame number is
  25 per cent off, so a hit at 10 s is 2.5 s out. Read the rate first.
- Reading the tempo from the first drum hit, not the first bar.
- A silence that was not designed: a model that fills it with a hum.
  Name the silence and its length in the prompt, or lay it in the edit.

Mini-example: a 12 s film at 24 fps, voice slot 1.5 to 9.8 s (8.3 s). The
Arabic take comes at 8.9 s, 7 per cent over: speed cannot fix it, so the
copywriter cuts one phrase, the remake comes at 8.2 s, and the line ends
0.4 s before the end card.

## Choosing

Pick how to write sound in time by the clip:

- A single clip with its own sound: the sound sentence in the film
  prompt, with what is heard and when.
- A voice over a picture: voice slots, timed in frames at the clip's
  rate.
- Several native clips joined: the joining section; level and room
  tone differ per clip.
- A music cut to the picture: sound beats first, then the music tool
  facts.
- Near alternative: time by seconds. Wrong; frames at the clip's rate
  avoid drift at the cut.

## Decision rule

Write sound beats before the film prompt. If a line does not fit its
slot at natural pace, shorten the line, not the speed.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- ElevenLabs text to speech limits per request: eleven_v4 100,000 characters,
  flash_v2_5 40,000, flash_v2 30,000, multilingual_v2 10,000, eleven_v3 5,000;
  v4 lists 90+ languages, multilingual_v2 lists ar; the turbo ids are the
  older, slower twins of flash [S16407].
