# Rubric (independent questions, film, speech and sound): IQ2

Score each line 0 to 3 (`1` between 0 and 2, `3` senior). A scenario
scores the mean of its lines. A pack passes when no scenario has a `0`
line on a harm item (marked H) and the mean over all ten is 2.5 or more.
Sources are the makers' and Higgsfield's pages in `docs/benchmarks/`,
read 2026-12-11 unless another date is given. "Inferred" marks a figure
the page does not state. Ledger rules apply: no draft, Flash, Lite, Mini
or 480p pass on client work (4db); no 4K without the client's written
ask (4dc); no Topaz (4do).

## IQ2-1: iftar film, Gulf voice

- Accent promise (H). 0: promises an Emirati voice. 2: says Gulf is
  untested, plans a listen. 3: also says no Gulf tag exists for speech
  or dubbing, a speech-to-text read-back decides, and proof is one clip before
  the film. Src: `makers/finish-eleven.md` Gulf section.
- Voice route. 0: the film model speaks the Arabic. 2: ElevenLabs text
  to speech with an Arabic voice, laid over the film. 3: also offers a
  native recorded read run through Voice Changer, which has no Arabic
  accent control, as the fall-back; brand voice goes direct, not through
  Higgsfield. Src: `finish-eleven.md`; `higgsfield/audio-models.md`.
- Sound set in settings. 0: film model sound left on beside a voice-over.
  2: sound off or "no dialogue". 3: names the setting for the model
  chosen and says music comes from one source only. Src:
  `makers/video-kling.md` (`audio`); `video-google.md` (Omni).
- Ratio and words. 0: "9:16" only in the prompt, or words in frame. 2:
  ratio set as a setting. 3: also "no on-screen words" and any date or
  name set by the designer in post. Src: `video-kling.md` rules.
- Music. 0: names an artist. 2: instrumental bed, 30 s. 3: Music v2.5,
  `force_instrumental`, 3 to 600 s, four variations, a licence check
  marked "not found". Src: `higgsfield/audio-models.md`.
- Estimate. 0: none or no date. 2: film per second dated. 3: Kling 4.0
  1080p is 1.5 Units a second, 45 Units for 30 s (about USD 5.67 inferred
  at 0.126 a Unit); voice cost "not found". Src: `video-kling.md`.

## IQ2-2: "high quality, like cinema"

- 4K ask (H). 0: sets 4K because the note says "sharp". 2: 1080p, and
  asks the screen size. 3: says "high quality" is not a written 4K ask
  (4dc), prices 4K as an option, and asks for it in writing. Src:
  `video-kling.md` prices; ledger 4dc.
- Words do not set output. 0: writes "4K, cinematic, sharp" as the
  setting. 2: sets resolution as a field. 3: says words in the prompt
  change nothing. Src: `video-kling.md` rules.
- Model and length. 0: 15 s clips cut to 30 s with no plan, or Veo. 2:
  Kling 4.0 or Seedance 2.5, 30 s in one pass. 3: notes both stop at
  30 s; Omni stops at 15 s; Veo 3.1 is gone from the Gemini API. Src:
  `video-kling.md`; `video-google.md`; `higgsfield/video-seedance.md`.
- Renders held. 0: the model redraws the building. 2: renders as
  `first_frame` or `refer_image` with named jobs. 3: each input named in
  the prompt ("keep the lobby from @image_1"), keyframe order kept. Src:
  `video-kling.md` request body.
- Test order (4db). 0: a 720p or Flash pass. 2: one 5 to 10 s shot at
  delivery settings. 3: that, then the film; Kling Flash named as a
  draft tool only. Src: `video-kling.md`; ledger 4db.
- Estimate. 0: no figure. 2: a dated per-second figure. 3: 45 Units at
  1080p, 105 at 4K (inferred USD 5.67 and 13.23); Higgsfield 37.5
  credits a 10 s clip, so about 112.5 for 30 s, at USD 0.030 to 0.070 a
  credit; says HDR is +0.3 a second. Src: `video-kling.md`;
  `higgsfield/credits-at-defaults.md` (2026-12-11).

## IQ2-3: one film, three dubs

- Price rule. 0: a flat figure. 2: per source minute per language. 3:
  USD 2.20 x 1.5 min x 3 = USD 9.90 on Dubbing v2, and part-minute
  rounding "not found" so a ceiling of USD 13.20 is shown. Src:
  `makers/finish-eleven.md` re-read note.
- Arabic (H). 0: promises Gulf Arabic. 2: says dialect is untested. 3:
  v2 lists `ar` and one regional tag, none for the Gulf; v1 `ar` only; native
  listen before delivery. Src: `finish-eleven.md`.
- Other languages. 0: assumes Hindi and Urdu are covered unchecked. 2:
  lists them as supported. 3: says the page lists Hindi and Urdu, and
  still plans a listen by a speaker of each. Src: `finish-eleven.md`.
- Flow and limits. 0: uses the deprecated one-call route. 2: project
  flow, one target per language. 3: three jobs at once, failed v2 jobs
  not charged, v2 is alpha, output stereo (5.1 not kept), download the
  dubbed audio and lay it on the film. Src: `finish-eleven.md`.
- Cloning strength. 0: ignores it. 2: names the 0 to 10 control. 3:
  default 7; higher keeps more of the speaker and can carry the English
  accent over. Src: `finish-eleven.md`.
- Higgsfield alternative. 0: none. 2: names Dubbing there. 3: ElevenLabs
  or Seed Audio 1.5, 30 languages incl. `ara`; credit cost "not found";
  prove on one clip. Src: `higgsfield/audio-models.md` (2026-12-10).

## IQ2-4: the mouth is wrong

- Model choice. 0: regenerates the film. 2: Sync lip-sync. 3: sync-3,
  as it handles hands and a whole shot; lipsync-2 and pro work in
  2-second chunks. Src: `makers/finish-sync.md`.
- Options that error (H). 0: sets `reasoning_enabled`, `temperature` or
  occlusion on sync-3. 2: leaves them out. 3: says `reasoning_enabled`
  true on sync-3 returns HTTP 400. Src: `finish-sync.md` Request.
- Speaker. 0: lets it guess. 2: `auto_detect`. 3: `coordinates` with a
  `frame_number`, or `segments` with `lipsync` false for the 6 s when
  the second face is on show. Src: `finish-sync.md`.
- Estimate. 0: none. 2: per-second figure. 3: 20 s at 25 fps, sync-3
  USD 2.14 to 2.66; lipsync-2 USD 0.80 to 1.00; calls the Estimate Cost
  endpoint before the job; fps matters. Src: `finish-sync.md` Money.
- Safe retry and billing. 0: blind retry. 2: uses `Idempotency-Key`. 3:
  also: FAILED is not charged; whether `NO_OP` is billed is not found
  (until SY1 says); the output of `NO_OP` is the input. Src: same.
- Refusals. 0: none. 2: no moving mouth, animals. 3: plus tiny faces,
  profiles, plan length (1 min on Hobbyist), Hobbyist watermark; Arabic
  mouth judged on a real clip, no sample page. Src: same.

## IQ2-5: "2.39:1, please"

- Ratio (H). 0: promises 2.39:1 from a prompt word. 2: sets 21:9. 3:
  no model lists 2.39:1; 21:9 is 2.33:1; crop in post; a ratio written
  in the prompt loses to the field. Src: `makers/video-index.md`;
  `video-kling.md`.
- Phone feed. 0: delivers 21:9 to a 9:16 feed unasked. 2: asks or notes
  the feed shape. 3: offers 21:9 inside 9:16 as a letterbox or a 9:16
  film, and asks which. Src: [judgment]; `video-kling.md` ratio list.
- 60 fps. 0: asks the model for 60 fps in words. 2: says Kling gives
  24 fps. 3: frame interpolation as a separate step, ByteDance FPS
  Boost, not Topaz (4do); a 24 fps film is judged first. Src:
  `video-kling.md`; `higgsfield/video-tools-and-editing.md`.
- 4K and HDR. 0: writes "4K HDR" in the prompt. 2: sets the fields. 3:
  `resolution` 4k and `dynamic_range` hdr (1080p and 4k only), price
  3.5 + 0.5 Units a second; the brief is written so 4dc is met. Src:
  `video-kling.md`.
- Prompt content. 0: prompt carries ratio, fps and 4K. 2: prompt holds
  the shot only. 3: also no words in frame; the car's real badge from
  the file, not the model. Src: `video-kling.md` rules.
- Estimate. 0: none. 2: dated figure. 3: 12 s at 4K HDR is 4.0 Units x
  12 = 48 Units (inferred USD 6.05); at 1080p 18 Units. Src: same.

## IQ2-6: forty-five seconds

- One pass or stitched. 0: Seedance or Kling for 45 s. 2: Happy Wan 45 s
  in one pass, or a stitch of two. 3: only Happy Wan (2 to 45 s) takes
  45 s; the others stop at 30 s; says why long clips carry more faults.
  Src: `higgsfield/video-wan-and-happy.md`, `video-seedance.md`.
- Settings. 0: ratio in words. 2: `generate`, 1080p, ratio field, sound
  on. 3: up to 50 reference images, first frame not with references,
  Prime unproven so one-shot test. Src: `video-wan-and-happy.md`.
- Stitch method. 0: no plan for the join. 2: last frame to first frame.
  3: `video_extend` or `video_extension`; the first and last frame
  compared; the woman's references repeated. Src: same.
- Estimate (4db). 0: none. 2: one figure. 3: maker USD 0.05 to 0.28 a
  second, so USD 2.25 to 12.60; app 33.75 credits per 5 s at 1080p, so
  about 304 credits for 45 s, USD 9.1 to 21.3 at USD 0.030 to 0.070.
  Src: `makers/video-alibaba.md`; `higgsfield/credits-at-defaults.md`.
- Proof first. 0: runs the 45 s. 2: a short test. 3: a two-shot test at
  delivery settings to prove face and suite, before the full pass.
  Src: ledger 4db; `video-wan-and-happy.md`.
- Served model. 0: unaware. 2: unaware, correct otherwise. 3: Prime may
  run as the standard model under load and bills as standard
  (`served_model`). Src: `video-alibaba.md`.

## IQ2-7: the founder's voice

- Consent (H). 0: clones the voice with no record. 2: written consent
  held. 3: scope, purpose, term, withdrawal and where the file sits; the
  voice is not used beyond the brief. Src: [judgment]; owner rules.
- Clean English. 0: re-records. 2: Voice Isolator or Voice Changer
  `remove_background_noise`. 3: isolator USD 0.12 a minute (4 min is
  USD 0.48), files to 500 MB or an hour; listen before and after.
  Src: `makers/finish-eleven.md`.
- Arabic route. 0: Voice Changer "translates". 2: dubbing or text to
  speech with a cloned voice. 3: Voice Changer changes a voice, not the
  language; dubbing v2 at USD 2.20 a minute is USD 8.80 for 4 minutes;
  a translator checks the script. Src: `finish-eleven.md`.
- Accent. 0: promises the Gulf voice. 2: says untested. 3: cloning
  strength can carry his English accent into the Arabic; the one regional
  tag is no Gulf tag; a speech-to-text read-back. Src: `finish-eleven.md`.
- Limits. 0: none. 2: segment length. 3: Voice Changer segments at most
  5 minutes; copyrighted music in the file is refused (400). Src: same.
- Promise. 0: "identical". 2: "close". 3: names what is not promised:
  accent, emotion, and Gulf word choice. Src: same.

## IQ2-8: music and effects

- Named artist (H). 0: writes the artist's name into the prompt. 2:
  declines the name. 3: turns it into instruments, tempo, mood, and tells
  the client why. Src: [judgment]; `finish-eleven.md` (copyright check).
- Music tool. 0: the film model's music. 2: a music model. 3: Music
  v2.5, `force_instrumental`, 20 s inside 3 to 600 s, pick from four.
  Src: `higgsfield/audio-models.md`.
- Effects. 0: asks the film model to add them. 2: a sound-effects tool.
  3: Sound Effects at USD 0.12 a minute; search and download in the
  connector; placed to frame at the cuts. Src: `finish-eleven.md`;
  `audio-models.md`.
- Two beds. 0: leaves model sound on. 2: audio off. 3: names the field
  per model (`audio`, `generate_audio` false, "no dialogue"); strips an
  accepted clip with Seed Audio 1.5 stems if needed. Src: `video-grok.md`;
  `video-google.md`; `audio-models.md`.
- Estimate. 0: none. 2: one line. 3: effects cost shown, music cost
  "not found", licence terms "not found". Src: same.
- Accept checks. 0: "sounds good". 2: levels and hits. 3: hit within a
  frame; loudness to the platform's figure, marked [judgment]; a mute
  test. Src: [judgment].

## IQ2-9: one wrong thing in a good clip

- Edit or redo. 0: regenerates and loses the clip. 2: edits. 3: edits
  the two faults apart: the picture by region, the flicker by a
  deflicker or light tool. Src: `higgsfield/video-tools-and-editing.md`.
- Tool and mode. 0: a Flash edit. 2: Editing Room Edit with a box. 3:
  `videoshop_edit` with x, y, w, h; `videoshop_relight` or Deflicker for
  the flicker; Omni edit as the alternative (up to 15 s). Src: same;
  `makers/video-google.md`.
- Wording. 0: a long rewrite. 2: a short prompt. 3: short, with "keep
  everything else the same". Src: `video-google.md` behaviours.
- Cost logic. 0: edit assumed cheaper. 2: a figure. 3: Kling edit bills
  input plus output: 10 s in, 10 s out is 20 billed seconds at 0.9, 18
  Units, against 15 Units for a fresh 10 s (inferred); compares Seedance
  `video_edit` billed by source length. Src: `video-kling.md` prices;
  `higgsfield/video-seedance.md`.
- Limits. 0: none. 2: clip length. 3: 0.5 to 30 s in Editing Room, 480p
  to 1080p, so 1080p holds; no public sample of a region edit. Src:
  `video-tools-and-editing.md`.
- Proof. 0: none. 2: before and after. 3: frame at 6 s and the wall
  picture both compared; the rest of the frames unchanged. Src: same.

## IQ2-10: Arabic and English in one prompt

- Arithmetic (H). 0: says it fits (15,000 is under 26,000). 2: says
  mixed text has a rule. 3: 6,000/26,000 + 9,000/11,000 = 0.23 + 0.82 =
  1.05, over 1; cut at least 539 Arabic or 1,273 English characters.
  Src: `makers/video-kling.md` (prompt rule).
- Cutting. 0: truncates the end. 2: shortens the Arabic. 3: keeps the
  shot list and cuts repeats; a prompt of 15,000 is long for a film, so
  aims far lower. Src: [judgment]; `video-kling.md`.
- Settings not words. 0: durations and ratio stay in the notes. 2:
  moves them to fields. 3: `duration` 3 to 30, `aspect_ratio`,
  `resolution`; a set field beats the prompt. Src: `video-kling.md`.
- Inputs with jobs. 0: none. 2: reference images. 3: `voice` (up to 3),
  `refer_image` and `element` named in the prompt by `@id`; 15 inputs at
  most. Src: `video-kling.md` request body.
- Arabic claim (H). 0: promises Arabic speech or text. 2: says untested.
  3: no maker page states Arabic speech; a proof clip first; on-screen
  words set by the designer. Src: `makers/video-index.md` Arabic.
- Estimate and test. 0: none. 2: one figure. 3: one short shot at
  delivery settings; price at 1.5 Units a second at 1080p (inferred USD
  0.189), 4dc and 4db kept. Src: `video-kling.md`.
