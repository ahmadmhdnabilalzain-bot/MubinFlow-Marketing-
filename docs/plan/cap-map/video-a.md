# Cap map: video-a (AI cinematic video)

Group: cinematic AI shots, consistent AI characters across shots,
lip-sync and voice. Rivals and subjects, read on 20 December 2026:
the AI film studios (Promise, Asteria with Moonvalley, Staircase,
Wonder Project, Utopai, Primordial Soup), the video-model platforms
that studios and agencies use (Higgsfield, Runway, Kling), and the
public showcases of the models on fal.ai (the example pages of Happy
Wan and Muse Video 2).

Rules held: LEDGER 4vy (capability first, no judging), 4pa and 4pc
(video only by Muse Video 2 and Happy Wan, pictures only by Nano
Banana 3), 4fq, 4ro, 4tr. Nothing here calls a visual good.

## What was seen, and what was not

Seen, with the page read:

- fal.ai Happy Wan reference-to-video, examples page: a 45 second
  multi-shot film from one prompt ("Shot 1 ... Shot 4"), two reference
  images (a man and a street), "keep him exactly as in Image 1 in
  every shot", reference audio and film inputs, an audio switch.
- fal.ai Muse Video 2 reference-to-video, examples page: "@Image1 for
  the face and wardrobe, @Image2 for the place", one continuous shot
  with a stated camera move, a "Sound:" clause for ambience, and
  "no speech, music, captions, cuts". Inputs: images of characters,
  products or places, and optional voice or music references.
- fal.ai explore page: tag lines on its video models: image-to-video,
  text-to-video, stylized, transform, lipsync, audio, fast.
- Higgsfield comparison page (its own, so partisan): trained
  character from 20 to 80 photos, saved characters and locations
  reused as "Elements" with up to 50 references a shot, clips up to
  30 seconds with extend forward or back; Runway References by tag
  and Multi-Shot of up to five connected shots; Kling Element Library
  with a voice bound to the character and a multi-shot narrative in
  one pass.
- Studio write-ups (Variety VIP, Layer3 Labs, a trade newsletter, all
  third party): Utopai's script breakdown that names characters,
  scenes, locations and props and builds a shot list; Promise's
  Muse workflow application; Staircase's pipeline for 30 films;
  Wonder Project with Luma; Primordial Soup mixing live action with
  Veo; relight and grade applied to real footage.

Not seen: the sites of Asteria, Staircase, Wonder Project, Utopai
and Promise did not serve readable pages (parked, blocked or empty),
and no showcase reel of theirs was opened. What is said of their
methods comes only from the third-party write-ups above, and only the
workflow level is claimed. Nothing was bought, no sign-up, no bypass.

## The table

Ours: HAVE (a path a maker can call from an order), MISSING (unit
named), HELD (a ledger rule, not a build). Files are under
`packages/`.

| Id | Technique | Seen on | Ours |
| --- | --- | --- | --- |
| T01 | Cinematic shot from words: lens, move, light | all | HAVE |
| T02 | Start frame image-to-video | fal, Higgsfield | HAVE |
| T03 | First and last frame keyframes | fal Happy Wan | HAVE |
| T04 | Tagged references: person and place | fal, Runway | HAVE |
| T05 | Character bible, locked identity | all studios | HAVE |
| T06 | Trained character from many photos | Higgsfield | HELD |
| T07 | Multi-shot film in one pass, to 45 s | fal, Kling | HAVE |
| T08 | Continue or extend a clip | fal, Higgsfield | HAVE |
| T09 | Grab the last frame to chain a shot | studios | MISSING |
| T10 | Sound design made with the clip | fal Muse | HAVE |
| T11 | Spoken line made with the clip | fal, Kling | HAVE |
| T12 | Recorded voice drives the performance | fal, Kling | MISSING |
| T13 | One voice bound to one character | Kling | MISSING |
| T14 | Lip-sync measured, not assumed | studios | MISSING |
| T15 | Dub, then re-sync the mouth | Asteria class | MISSING |
| T16 | Film-to-film restyle, edit, swap | fal, Pika | HAVE |
| T17 | Motion taken from a reference film | fal, Higgsfield | HAVE |
| T18 | Script, shot list, ordered job waves | Utopai | HAVE |
| T19 | Animatic before any film is paid for | studios | MISSING |
| T20 | Takes, rating, retry ladder | studios | HAVE |
| T21 | Face drift measured across shots | studios | MISSING |
| T22 | Colour match and grade across shots | studios | HAVE |
| T23 | Assembly: cuts on beat, loudness, captions | all | HAVE |
| T24 | Music score | all | HAVE |
| T25 | Enlarge to 4K, new frames | studios | HELD |
| T26 | Relight, live action blended with AI | Primordial Soup | HELD |
| T27 | Made-content record on every file | (ours) | HAVE |
| T28 | Arabic voice-over | (ours, 4um) | HAVE |

Counts: 28 seen, 18 HAVE, 7 MISSING, 3 HELD.

## Per technique: tools, evidence, our file, proof

T01 Models (Muse, Happy Wan; rivals add Veo, Kling, Seedance) with a
prompt grammar. Evidence: fal example prompts name lenses, golden
hour, tracking moves. Ours: `media-gen/src/prompt-grammar-film.ts`,
`storyboard-camera.ts`, fal text-to-video in `fal-plan.ts`. Proof:
`lab/cap-map/video-a/plan-proof.out.json` (plan and price).

T02 and T03 Ours: Happy Wan image-to-video with `start_image_url`
and `end_image_url` (`fal-ops.ts`, `fal-run.ts`). Proof: priced in the
plan proof; `shot1-speaks.mp4` is a live start-frame clip.

T04 and T05 Evidence: "Image 1 is the MAN ... keep him exactly".
Ours: `prompt-refs.ts` (tags, roles, counts per family),
`continuity.ts`, `storyboard-bible.ts` (six anchors), `lock-*.ts`
(a character is locked only after ten tries). Proof: the storyboard
run in the plan proof; `shot2-same-face.mp4` is a live
reference-to-video clip from the one portrait.

T06 Needs a model that trains on photos. Our two video models do not;
`continuity.ts` has an `element` identity kind for it. HELD by 4pc
(no other model). The reference route (T04, T05) is the way open.

T07 Happy Wan takes 2 to 45 seconds; `film-chain.ts` splits longer
films. Ours HAVE; the live proof is two separate clips, not a 45
second pass: not claimed.

T08 Ops `continue-video` (Muse) and `extend-video` (Happy Wan) in
`fal-ops.ts`; priced in the plan proof; not run live.

T09 `film-chain.ts` needs the last frame's file, and no code in the
repository makes one (no frame grab anywhere in `packages/`). Unit
va-lastframe.

T10 and T11 Ours: the `audio` field and the grammar's sound clause
(`prompt-grammar-sound.ts`), speech as `{speaker: "line"}` in
`prompt-grammar-shot.ts`. Proof: both live clips carry an AAC track
(`audio-facts.txt`). Whether the mouth matches the words is not
judged here. The catalogue rows (`catalogue-data.ts`) do not list
"lip-sync", "multi-shot" or "motion-transfer": unit va-cat-flags.

T12 The ops take audio references (`reference_audio_urls`), but the
storyboard batch has no voice stage (stages are frame and video only,
plan proof) and nothing fits a shot's length to a made voice line
inside the storyboard. Unit va-speech-shot.

T13 `continuity.ts` holds no voice for a character, so a person can
sound different in each shot. `eleven-voice.ts` takes a voice id per
call. Unit va-char-voice.

T14 No measure of mouth against sound exists (no sync score in
`packages/`). The fal pages tag models "lipsync" but give no score.
Unit va-sync-check.

T15 Dub audio exists (`eleven-dub.ts`), the picture does not follow
it: Muse video-to-video takes `reference_audio_urls`, unused by any
flow. Unit va-dub-relip.

T16 and T17 Ops `edit-video`, `video-to-video`, and Happy Wan
`reference_video_urls`; priced in the plan proof; not run live.

T18 `storyboard-*.ts`, `film-plan.ts`, `storyboard-batch.ts`. Proof:
a UAE script (stall and promenade) gave six shots, 20 seconds, a
planned film and a batch of 8 jobs in 5 waves.

T19 No animatic exists; the shot table exports to text and CSV only
(`storyboard-export.ts`). Unit va-animatic.

T20 `takes-*.ts`, `take-check.ts`, `fault-*.ts`. T22 `edit/src/
grade.ts` (`matchGrade`), `cdl.ts`, `lut.ts`. T23 `video-tools`
(`snapCuts`, `renderTransitions`, `loudnessReport`, `motionChecks`),
`edit/src/` (`conform.ts` reframe, `captions.ts`, `mix.ts`). T24
`eleven-music.ts`. T27 `provenance.ts`. T28 `eleven-voice.ts`
(language `ar`; no page names a Gulf form, so a dialect is chosen
by voice, not by a setting).

T21 `lock-stress.ts` has a model read ten pictures; nothing measures
a face across the frames of a made film. Unit va-face-hold.

T25 `edit/src/refuse.ts` refuses "enlarge" and "newframes" on
purpose: a filter only looks like it. Our video models stop at 1080p
(Happy Wan). HELD by 4pa; a decision for the lead, not a build.

T26 Same file refuses "relight". HELD, same rule.

## Live proof (fal spend USD 0.4573 of 10)

`lab/cap-map/video-a/`: `plan-proof.mts` (free: script to batch,
and ten fal video operations validated and priced, none sent),
`live-proof.mts` and `live-proof.log.json` (one Nano Banana 3 still,
USD 0.0573; a Happy Wan start-frame clip with a spoken English line,
USD 0.20; a Happy Wan reference clip of the same woman in a second
place, USD 0.20), `shot1-speaks.mp4`, `shot2-same-face.mp4`, their
`-frames.png` contact strips, `portrait.png`, `audio-facts.txt`
(both clips: 854 by 480, 24 fps, 4.04 s, AAC track, no silent gap
over 0.3 s at -45 dB). Not judged. The pre-make gate asked for the
guideline files; the three ui-bans files were read (the parts on
portraits and machine-made looks) and listed. Sound and mouth were
not checked by ear: no speech recogniser is connected.

## Build units

Each one worker, two to three hours. No file is in two units. The
two shared files are named: `video-tools/src/index.ts` is left alone
by every unit (the lead adds the exports at merge), and
`storyboard-batch.ts` is changed by va-speech-shot only.

### va-lastframe (2 h): last and first frame of a clip

- Creates: `video-tools/src/frames.ts` (`lastFrame`, `firstFrame`,
  `frameAt`: FFmpeg, PNG out), `video-tools/tests/frames.test.ts`.
- Changes: none.
- Tests: a clip made by FFmpeg with a frame counter; the last frame's
  counter is the clip's last; a one-frame clip; a missing file is
  refused in words; a variable-rate clip.
- Live proof: take `shot1-speaks.mp4` of this map, grab its last
  frame, plan a Happy Wan image-to-video from it through `planFalOp`
  and file the frame and the plan in `docs/verification/`.
- Needs: FFmpeg. Closes T09.

### va-char-voice (3 h): a voice bound to a character

- Creates: `media-gen/src/storyboard-voice.ts` (reads a character's
  voice, speaks each line with it, refuses a line whose voice is
  unset), `media-gen/tests/storyboard-voice.test.ts`.
- Changes: `media-gen/src/continuity.ts` (an optional `voice`: id,
  language `en` or `ar`, a note on dialect), and its test file
  `media-gen/tests/continuity.test.ts`.
- Tests: two shots of one character get one voice id; a character with
  no voice is refused before spend; Arabic lines go only to a voice
  with language `ar`; no client name in a request sheet.
- Live proof: the stall script of this map, voices made by the real
  ElevenLabs adapter, both speakers, files measured with `take-check`
  and filed. Needs the ElevenLabs key on the host (4kr).
- Closes T13. Gulf dialect is by voice choice and is not claimed.

### va-speech-shot (3 h): a made voice drives the shot

- Creates: `media-gen/src/film-voice-join.ts` (attach a voice file as
  the audio reference of its shot, fit the shot's seconds to the
  measured voice with `speech-fit.ts` and `narration-gate.ts`),
  `media-gen/tests/film-voice-join.test.ts`.
- Changes: `media-gen/src/storyboard-batch.ts` (a `voice` stage
  before `video`, voice jobs in the waves).
- Tests: a speaking shot waits for its voice job; the shot length is
  at least the voice plus padding; a shot over the model's limit is
  split, not cut; a silent shot has no voice job.
- Live proof: one speaking shot, voice from the real adapter, fed as
  the audio reference to Happy Wan reference-to-video by `runFalOp`,
  at 480p; file the clip and the plan.
- Needs: va-char-voice merged. Closes T12.

### va-sync-check (3 h): measure the mouth against the sound

- Creates: `video-tools/py/sync_check.py` (mouth opening per frame
  from face landmarks, against the speech energy of the track;
  correlation and best offset), `video-tools/src/sync-check.ts` (zod
  wrapper, named thresholds, verdicts `pass`, `fail`, `held for
  machine check` as `motionChecks` does), tests.
- Changes: none (`py/requirements` is a new file, not an edit).
- Tests: a clip with a drawn mouth opening at the beat passes; the
  same clip with the sound moved 400 ms fails; a clip with no face
  gives `held for machine check`.
- Live proof: run on both clips of this map and file the numbers.
  Needs a landmark library whose code and model licences allow
  commercial use: check before adding, as `video-tools` does for
  the beat tracker. Closes T14.

### va-dub-relip (3 h): dub, then follow the new sound with the mouth

- Creates: `media-gen/src/dub-relip.ts` (dub audio from
  `eleven-dub.ts`, then Muse video-to-video with the dub as
  `reference_audio_urls`, prompt fixed to keep picture and motion),
  `media-gen/tests/dub-relip.test.ts`.
- Changes: none.
- Tests: the plan carries film and audio; a film over the model's
  limit is refused; no price, no claim of sync in any text.
- Live proof: one short clip, English to Arabic dub, through both
  calls, then run va-sync-check on it if merged. Needs the
  ElevenLabs key. Closes T15.

### va-animatic (2 h): see the film before it is paid for

- Creates: `video-tools/src/animatic.ts` (stills, seconds and an
  optional scratch audio to an MP4 through FFmpeg, shot ids burned
  in), `video-tools/tests/animatic.test.ts`.
- Changes: none.
- Tests: total length equals the shot seconds; a missing frame is
  refused naming the shot; audio shorter than the film is padded.
- Live proof: the six shots of this map's storyboard, frames from
  Nano Banana 3, filed as an MP4. Closes T19.

### va-face-hold (3 h): drift of a face across shots

- Creates: `video-tools/py/face_hold.py`, `video-tools/src/face-hold.ts`
  and tests (face embedding of a reference and of frames sampled from
  each shot; distance per shot against a named threshold; verdicts as
  in va-sync-check).
- Changes: none.
- Tests: the same face in two lights passes; two different faces
  fail; no face is `held for machine check`.
- Live proof: `portrait.png` against both clips of this map, numbers
  filed. The embedding weights need a licence that allows commercial
  use: check first, stop and report if none does. Closes T21.

### va-cat-flags (1 h): the catalogue says what the models can do

- Creates: nothing.
- Changes: `media-gen/src/catalogue-data.ts` (add `multi-shot` and
  `motion-transfer` to Happy Wan, each with the source page; add
  `lip-sync` only after va-sync-check has a passing proof),
  `media-gen/tests/catalogue.test.ts`.
- Tests: every flag has a source and a proof path; a flag with no
  proof is refused.
- Live proof: none beyond the tests. Closes the note under T11 and T17.

## Held for the lead

- T06 trained character, T25 enlarge and new frames, T26 relight and
  blended live action: each needs a model that 4pa or 4pc does not
  list. Lifting one is a ledger decision, not a worker's.
