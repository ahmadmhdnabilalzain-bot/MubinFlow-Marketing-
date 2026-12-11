# The best model or tool for each kind of media (2 of 2)

Dated 2026-12-10. Part 1 is `best-tools.md` (method, still image, Arabic
type, film). Same rules: quality only, price reported and never ranks,
"judgment" where no board covers our job.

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
- Limit: names, numbers, dates and place names are tried on the real
  script first (the single test advice found).

## 5. Lip-sync and dubbing

- Best (footage already cut): Sync Lipsync 3 through Higgsfield (modes
  bounce, loop, cut_off, silence, remap; speaker detection).
- Best (voice swapped to Arabic over a finished film): ElevenLabs
  dubbing (`ara`), then Sync Lipsync 3 on the result.
- Fall-back: Seed Audio 1.5 video translation (`ar`). Judgment: the
  pages read are vendor roundups and none ran an Arabic clip. Proof:
  one 15 s Arabic clip, mouth read on ayn, ha, qaf, emphatic consonants.

## 6. Music

Boards (Artificial Analysis music arena, third-party mirror, undated,
read 2026-12-10). Instrumental: Mureka V8 1167; Suno V5 1159; Lyria 3 Pro
1119; Eleven Music v2 1063. Vocals: Suno V5 third at 1096; Lyria 3 Pro
1082; ElevenLabs not in the rows shown.

- Best on the board: Suno V5 or Mureka V8. We hold neither.
- Best we can reach: Lyria 3 Pro (`lyria-3-pro-preview`, and
  `lyria-3.5`, both in the Gemini relay's model list; generation not yet
  tried). It leads ElevenLabs by 56 Elo on instrumental.
- Pick: Lyria 3 Pro for orchestral, cinematic, jazz and instrumental
  beds; ElevenLabs Music v2.5 for a bed with lyrics we must clear (the
  only tool in one review trained on licensed data: vendor, unverified)
  and for the grid-sync flow the pack already documents. Fall-back
  for each is the other.
- Access needed for the best: a Suno API or enterprise plan, and its
  commercial and advert terms read; or Mureka's API. Not signed up.
- Limit: music v2.5 is not on the board rows read. Judgment.
- Price: ElevenLabs music about USD 0.15 a minute (pack figure, earlier);
  Lyria price not read.

## 7. Sound effects

- Best: ElevenLabs sound effects (`skills/elevenlabs`), mixed in our
  edit code; Higgsfield's Mirelo text-to-audio is "game pipeline only".
- Fall-back: Seedance 2.5 native audio on the shot itself, then
  isolated with ElevenLabs audio isolation.
- No public board for effects was found. Judgment.
- Price: about USD 0.12 a minute (pack figure, earlier).

## 8. Upscaling

Only when the brief asks for it in writing (`LEDGER.md` 4dc); a 4K
upscale is never a default. Picks below apply once it is asked.

### 8a. Image

- Best: GPT Image 2.6 Sunburst at the size asked for a generated still; for
  a supplied photograph, the Higgsfield image upscaler. Nano Banana 3
  also lists 8k. Fall-back: Nano Banana 3 at 4k or 8k.
- Limit: no public blind board for image upscalers was found; judgment.
  A client photograph is never regenerated; the upscale is compared to
  the original at 100 per cent.

### 8b. Video

- Best: SeedVR2 for generated film. Evidence: one clip only. fal's
  four-way comparison of one 720p fox clip viewed SeedVR second, with
  natural softness and low artefacts; Bytedance's upscaler last (heavy
  sharpening, haloing). A vendor roundup says SeedVR2 can over-sharpen
  clean generated clips; the viewed clip did not show it. Route: fal
  (held, 4do) or a RunPod GPU.
- Challenger: FLUX 3 upscale (the faithful, precise setting), listed
  on fal and in Higgsfield's upscale page. Not yet viewed by us; the
  proof is queued in `launch-gate.md` (SeedVR2 against FLUX 3).
- Dropped: Topaz, by the owner's decision (`LEDGER.md` 4do). It is not
  a pick, a fall-back or a route. Not Bytedance's upscaler either.
- Judgment remains for faces and type: the viewed clip had no original
  beside it. Proof: one of our clips, before and after at 100 per
  cent, hands and type checked.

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
3. Agnes, Utopai X, Boreal-H3, HeyGen Video 1: film models above or beside
   Seedance 2.5 on the board; none was found in our catalogue. Ask
   Higgsfield whether they are coming before any direct account.
4. Microsoft Foundry or Vercel AI Gateway: MAI-Image-2.7, tied top on
   picture edits; not needed while GPT Image 2.6 holds the tie.
5. OpenAI direct key: not held. Higgsfield reaches the maker's
   models, so no gap today. A fal.ai key is held (4do).

## Open (not done in this unit)

- Viewing done for seven kinds (see "Viewed samples"); not done for the
  kinds listed there as not viewable.
- Generation tests that would settle the judgment rows: Wan 3.0 text to
  video; Rodin against the plate; Sync Lipsync 3 in Arabic; Lyria 3 Pro
  against ElevenLabs Music v2.5 on the same brief; Gulf voices.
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
  2.1 1171 eleventh, behind GPT Image 2.6 Sunburst 1266. Kept as the
  still fall-back; Nano Banana Pro is older and not used.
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
- Pick for BG3: Sync Lipsync 3 on cut footage; Intone from a still;
  voice from Eleven v4. Fall-back: Seedance 2.5 audio reference. All
  judgment until the proof: one 15 s Arabic clip, mouths read on ayn,
  ha, qaf and the emphatic consonants, judged by the gulf-reader's
  attested-usage check. Viewed sync.so demos covered Hindi and French,
  not Arabic.
- Not reached: OmniHuman 1.5, VEED Fabric, HeyGen Video 1. A vendor
  roundup says ElevenLabs can apply Sync 3 or OmniHuman 1.5 itself;
  not confirmed on our key.
