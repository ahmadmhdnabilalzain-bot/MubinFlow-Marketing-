# The best model or tool for each kind of media (2 of 2)

Dated 2026-12-10. Part 1 is `best-tools.md` (method, still image, Arabic
type, film). Same rules: quality only, price reported and never ranks,
"judgment" where no board covers our job.

Later rulings replace several picks (`org/settled`): video by Muse Video 2
or Happy Wan only, no upscaler, no generated music in a client piece yet.

## 4. Voice-over

Board (Artificial Analysis Provider Voice, 2026-12-10, no Arabic board,
8 voices each): Qwen-Audio-3.1-TTS-Plus 1355 (1337-1373); Eleven v4
Turbo 1347 (1333-1361); Eleven v4 1341 (1328-1354); Fish Audio S3 Pro
1337; StepAudio 3 1308; Sonic 3.6 1296; Gemini 3.8 Flash TTS 1286.
The top four overlap: a tie.

### 4a. English

- Best: Eleven v4 (not Turbo: Turbo is the one-voice real-time variant),
  direct on ElevenLabs. Tied top, up to 10 voices a take, 10,000
  characters, audio tags. List price USD 0.08 per 1,000 characters
  (checked 2026-10-22, vendor).
- Fall-back: Eleven v4 Turbo, same route, same band. Trigger: v4 fails
  the attested-usage voice test twice on one script.
- Higher on the board, not held: Qwen-Audio-3.1-TTS-Plus. Access:
  Alibaba Cloud Model Studio account and key. Higgsfield lists a
  smaller "Qwen Audio 3.0 TTS Flash", not the board's model; do not
  treat the two as one.

### 4b. Gulf Arabic

- Best: Eleven v4 with a chosen Gulf voice, read by the `arabic-editor`
  and the gulf-reader's attested-usage check before any client use
  (transcript word for word, accent rated per country, two blind reads;
  no native listener exists, `LEDGER.md` 4cx). Judgment: no board
  tests Arabic, and the search of 2026-12-10 found no Gulf test of any
  model. Listed Arabic voices on other routes: Seed Audio 1.5 (`ar`,
  Higgsfield), Inworld Nour and Omar (`ar`, game pipeline only).
- Fall-back: Gemini 3.8 Flash TTS (dialect claim in `skills/gemini/
  arabic-and-gulf.md`; board 1286, 55 below the top). Use it only if v4
  fails on dialect; name the reason.
- No generated voice speaks Emirati dialect in an advertisement.
- Limit: names, numbers, dates and place names are tried on the real
  script first (the single test advice found).

## 5. Lip-sync and dubbing

- Video is made only by Muse Video 2 or Happy Wan (4pa). No lip-sync tool
  moves a mouth on a finished clip: speech is made in the shot with the
  recorded voice, or is off screen. Footage already cut takes a new voice
  as voice-over (ElevenLabs dubbing, `ara`, for the sound only).
- Proof: one 15 s Arabic clip, mouth read on ayn, ha, qaf, emphatic
  consonants.

## 6. Music

Boards (Artificial Analysis music arena, third-party mirror, undated,
read 2026-12-10). Instrumental: Mureka V8 1167; Suno V5 1159; Lyria 3 Pro
1119; Eleven Music v2 1063. Vocals: Suno V5 third at 1096; Lyria 3 Pro
1082; ElevenLabs not in the rows shown.

- Best on the board: Suno V5 or Mureka V8. We hold neither.
- Best we can reach: Lyria 3 Pro (`lyria-3-pro-preview`, and
  `lyria-3.5`, both in the Gemini relay's model list; generation not yet
  tried). It leads ElevenLabs by 56 Elo on instrumental.
- No generated music goes into a client piece until the plan that covers
  agency use is in place (README); film, TV and radio use licensed library
  music. Once it is: Lyria 3 Pro for instrumental beds, ElevenLabs Music
  for lyrics that must clear.
- Access needed for the best: a Suno API or enterprise plan, and its
  commercial and advert terms read; or Mureka's API. Not signed up.
- Limit: music v2.5 is not on the board rows read. Judgment.
- Price: ElevenLabs music about USD 0.15 a minute (pack figure, earlier);
  Lyria price not read.

## 7. Sound effects

- Best: ElevenLabs sound effects (`skills/elevenlabs`), mixed in our
  edit code; Higgsfield's Mirelo text-to-audio is "game pipeline only".
- Fall-back: the audio of the shot itself (Muse Video 2 or Happy Wan),
  isolated with ElevenLabs audio isolation.
- No public board for effects was found. Judgment.
- Price: about USD 0.12 a minute (pack figure, earlier).

## 8. Upscaling

Make a still at the size needed. Upscale only a finished still, for print past
the model's largest size, last, inventing no detail; never a face or a film.
No film is made or enlarged past 1080p (5ay); a
720p shot is enlarged to 1080p by a plain resize. The rows below are what
was seen on 2026-12-10, not picks.

### 8a. Image

- A still larger than the screen needs, for print, is generated at that
  size by Nano Banana 3; a client photograph is not upscaled by a model.
- Limit: no public blind board for image upscalers was found; judgment.
  A client photograph is never regenerated; the upscale is compared to
  the original at 100 per cent.

### 8b. Video

- Seen, not used: SeedVR2. Evidence: one clip only. fal's
  four-way comparison of one 720p fox clip viewed SeedVR second, with
  natural softness and low artefacts; Bytedance's upscaler last (heavy
  sharpening, haloing). A vendor roundup says SeedVR2 can over-sharpen
  clean generated clips; the viewed clip did not show it. Route: fal
  (held, 4do) or a RunPod GPU.
- Seen, not used: FLUX 3 upscale.
- Dropped: Topaz, by the owner's decision (`LEDGER.md` 4do). It is not
  a pick, a fall-back or a route. Not Bytedance's upscaler either.

## 9. 3D from pictures

No neutral board; roundups disagree (vendor). Reachable through
Higgsfield: Hyper3D Rodin Gen-2.5 (1 to 5 images, up to 2M triangles,
PBR, 4K pack), Hunyuan3D v3, Tripo H3.1 (also multiview), Meshy.

- Best for a product or a unit from several views: Rodin Gen-2.5, tier
  High or above, PBR, 4K pack where the object is shown close.
- Fall-back: Hunyuan3D v3 Pro (500k faces default, multiview). Trigger:
  Rodin fails the shape check against the plate twice.
- Not for this: "Fast" or "Minimum" Rodin tiers, which the host tags as
  drafts, and Tripo's `standard` tier. They are not used.
- Limit: a generated mesh is a likeness; a hero product is modelled or
  scanned in Blender when shape must be exact. Judgment.

## 10. Editing, cuts and finishing

- Best: our own edit code (Blender VSE, scripted cuts, ffmpeg) for
  cuts on the beat grid, speed ramps, whips, splits, match cuts,
  loudness. It is deterministic and checked (`skills/film-editor`).
- Fall-back: Higgsfield editing room and Reframe for a reformat.
- No board exists. The standard of acceptance is `launch-gate.md` PT10.

## 11. Captions and motion type

- Best: ElevenLabs Scribe for word timing, then our captions and
  kinetic type in Blender and the compositor, so Arabic is joined, right
  to left, and checked by the `arabic-editor`. No model draws caption
  text. Fall-back: Gemini transcription for timing
  (`gemini-3.5-transcribe`, pack file `arabic-and-gulf.md`).
- Proof: PT02 in `capability-gaps.md`.

## 12. Grading

- Best: our own grade in Blender's compositor with ACES (`skills/
  colourist`, `colour-ocio-aces.md`), matched to the plates and to the
  live footage. Fall-back: a LUT applied in the edit code.
- No generative model grades to a brand reference; none is used.

## Access we lack (for the owner to decide; nothing signed or paid)

1. Suno API (or Mureka): best music on the board. Terms for adverts and
   many clients to read first.
2. Alibaba Cloud Model Studio: Qwen-Audio-3.1-TTS-Plus, top of voice.
3. Other film models: not sought; video is Muse Video 2 or Happy Wan.
4. Other picture models: not sought; pictures are the three allowed.
5. OpenAI direct key: not held and not needed. A fal.ai key is held
   (4do).

## Open (not done in this unit)

- Viewing done for seven kinds (see "Viewed samples"); not done for the
  kinds listed there as not viewable.
- Generation tests that would settle the judgment rows: Muse Video 2
  against Happy Wan per shot kind; Rodin against the plate; Gulf voices.
- Re-check this file monthly and on any model release.

## Sources (read 2026-12-10)

- https://artificialanalysis.ai/image/leaderboard/text-to-image
- https://artificialanalysis.ai/image/leaderboard/editing
- https://artificialanalysis.ai/video/leaderboard/text-to-video
- https://artificialanalysis.ai/video/leaderboard/image-to-video
- https://artificialanalysis.ai/text-to-speech/leaderboard
- https://benchmarklist.com/arenas/artificial_analysis_music_instrumental/
- https://benchmarklist.com/arenas/artificial_analysis_music_vocals/
- https://elevenlabs.io/blog/eleven-v4 (launch; price from a summary)
- Higgsfield catalogue, read-only list of image, video, audio, 3D models
- Vendor roundups on upscaling, lip-sync, 3D, music: opinion only

## Viewed samples (2026-12-10)

A line below saying a pick stands records that day; the rulings above
replace it.

Providers' own published files, cut to 360p and 30 s, judged by Gemini
(flash, low media resolution). Cost about USD 0.10, six to seven calls,
cap USD 3. A viewer's praise is evidence of the showcase, not of our
jobs.

- Seedance 2.5 (six ByteDance showcase clips): identity held across cuts
  and across 18 reference photos in the concert clip; hands and faces
  steady; sound matched hits and an Italian vocal lip-sync; small
  on-screen text legible; no collapse seen. Pick stands. Not shown: a
  real product held to a packshot, Arabic, 9:16.
- Sync lip-sync 3 (six sync.so demos): mouths followed fast dialogue,
  Hindi and French audio, an occluding microphone and low light with no
  teeth or tongue faults noticed. No Arabic clip exists on the page;
  pharyngeal consonants (ayn, ha) are not settled by any of them. Pick
  stands; Arabic stays judgment.
- Eleven v4 (five ElevenLabs samples: Catalan, Spanish, three English):
  natural, wide emotion, clean. No Arabic sample exists, so Gulf Arabic
  stays judgment. Proof: one script of our own through the gulf-reader
  attested-usage check.
- ElevenLabs Music (six showcase tracks) and Lyria 3 family (five
  tracks, one from the Lyria 3 Pro post): both heard as broadcast-ready
  with realistic vocals; Lyria's vocals and arrangements sounded the
  stronger. Consistent with the board (Lyria 3 Pro above Eleven Music
  v2). Pick stands; a same-brief test settles the order for our beds.
- Rodin (Hyper3D's own showcase, labelled Gen-2, 200k faces): hard-
  surface detail and PBR looked sound, no stray geometry noticed;
  usable as a base mesh. Not shown: Gen-2.5, a real product, Hunyuan3D
  (no demo file found). Proof: our tin against its plate.
- Video upscalers: see 8b.
- Not viewable (no provider file found): crowds, aerial, macro, sound
  effects, Wan 3.0, Intone, Cinema Studio Video 3.0, image upscalers.
  These stay judgment; the proof clip for each is the gate test named in
  `launch-gate.md` or the line in its section above.

## Owner's guide candidates, tested on evidence (2026-12-10)

The guides in `claude/fm1-digest` name these as vendor claims or old
research. Each is set against the boards and the catalogue, not accepted.

- Nano Banana (images): on the board, Nano Banana 3 1212 is fourth and
  2.1 1171 eleventh. Nano Banana 3 is one of the three allowed picture
  models; 2.1 and Pro are not used.
- Veo and Google Flow (image to video): no Veo model reached the top
  twelve of either film board read; the Gemini relay lists none (it
  lists Omni Flash 1.2, 1149). Veo 3.1 here is 16:9 and 9:16 only, 4 to
  8 s, one start image. Not picked. Flow is a front end to Veo.
- Synthesia (avatars): on neither board. The guide says it has no free
  plan, so it was never tested there; HeyGen Video 1 (not held) is on
  both boards. Not picked; lip-sync evidence below stands.
- Sora and VideoPoet: Sora is a 2024 academic summary of maker claims
  and is on no board read; VideoPoet is research. Not picked.
- Wisecut (auto-edit, ducking): a vendor deck. Our edit code cuts
  silences and ducks music by rule, measured (`launch-gate.md` PT10).
  Not picked; it may be tried as a rough-cut aid only.

## Lip-sync evidence, for unit BG3

- No neutral board tests lip-sync or Arabic mouths. The audio models on
  the public boards do not move lips.
- Reachable and listed in the catalogue: Sync Lipsync 3 (modes bounce,
  loop, cut_off, silence, remap; up to 100 segments; speaker detection;
  about USD 8 a minute, vendor, fal roundup), Higgsfield Intone (talking
  head, one or two characters), Seed Audio 1.5 video translation (`ar`),
  ElevenLabs dubbing (`ara`). Seedance 2.5 takes a voice as an audio
  reference; Higgsfield's guide calls it sound-led.
- No lip-sync tool is picked (section 5). A
  mouth in a Muse Video 2 or Happy Wan clip is proved with one 15 s Arabic
  clip, read on ayn, ha, qaf and the emphatic consonants by the
  gulf-reader's attested-usage check. The sync.so demos covered Hindi and
  French, not Arabic.
