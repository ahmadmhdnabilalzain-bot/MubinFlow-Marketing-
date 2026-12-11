# The best model or tool for each kind of media (1 of 2)

Dated 2026-12-10. Owner rule (`LEDGER.md` 4db): no cheap models, no draft
ladders. For each kind of media we name the one best model or tool, the
fall-back, the route we have and the access we lack. Part 2 is
`best-tools-2.md` (sound, upscaling, 3D, editing, captions, grading, and
the access list). The jobs come from `standard.md`, `capability-gaps.md`
and `capability-gaps-2.md`.

## How the picks were made

- Evidence, in this order: public blind boards (Artificial Analysis,
  read 2026-12-10 through the page text; the pages carry no as-of date,
  only "(c) 2026" and release months up to Dec 2026); the host's own
  catalogue purpose lines (Higgsfield, read 2026-12-10); makers' pages;
  vendor roundups, which are opinion and are marked "vendor".
- A model is the best when its Elo interval clears the next one, or when
  it is tied at the top and fits our job (9:16, from a still or a
  reference, a last frame, sound in the same pass, a route we hold).
  Where intervals overlap, the tie is said, not hidden.
- Quality is the only test. Price is reported and never ranks. A model
  that a catalogue calls "lower-cost" or "draft" is judged on its board
  row like any other, and is used only where that row earns it.
- Boards test open prompts. They do not test Arabic, a real product held
  true, 9:16 or a person in Gulf dress. Where our job is outside the
  board, the pick is marked "judgment" and the first client use carries
  one proof clip (`launch-gate.md`).
- Samples viewed or heard with Gemini through the relay (flash, low
  media resolution), providers' own published files, 2026-12-10: see
  "Viewed samples" in part 2. Cost about USD 0.10 of the USD 3 cap.
  A provider's showcase is its best case: it can fail a pick, it cannot
  prove one.
- Size rule (`LEDGER.md` 4dc): no 4K generation or upscale unless the
  brief asks in writing; prices are quoted at delivery size.
- Prices are the day's list prices; Higgsfield's price is always the
  host estimate for the exact request, never a table.

## Routes we hold

- Higgsfield: pictures, film, 3D, upscaling, speech, music and effects
  models in its catalogue (read-only list checked 2026-12-10).
- ElevenLabs: direct (speech, music, effects, dubbing, Scribe).
- Gemini through the relay: includes `gemini-nano-banana-3`,
  `gemini-omni-1.2-flash`, `lyria-3.5`, `lyria-3-pro-preview`,
  `gemini-3.8-flash-tts` in its model list on 2026-12-10. A listed model
  is not a tested one.
- RunPod: GPUs for open models and Blender. Our own Blender and edit
  code: renders, composites, captions, grading, cuts.
- fal: held. A fal.ai key is saved on the environment (`LEDGER.md`
  4do); the host is reachable through the proxy. Read-only so far; no
  paid generation (4cy).
- Not held: OpenAI, Suno, Kling or Runway direct. Topaz is dropped
  (4do).

## 1. Still image

Board (text to image, Artificial Analysis, 2026-12-10, 95% interval):
GPT Image 2.6 Sunburst (max) 1266 (1253-1279); Flare 1227; GPT Image 2.5
Sunburst 1227; Nano Banana 3 1212 (1198-1226); MAI-Image-2.7 1206;
FLUX 3.1 Image 1186; Kling Image 4.0 1178; Nano Banana 2.1 1171.
Board (editing): MAI-Image-2.7 1217; GPT Image 2.6 Sunburst (max) 1211;
Flare 1207; GPT Image 2.5 Sunburst 1205; Nano Banana 3 1189; Seedream 5.5
1157 (rank 11). The first four editing rows overlap: a tie.

### 1a. Product, place, food, interiors (photographic stills)

- Best: GPT Image 2.6 Sunburst, quality max, at delivery size, through
  Higgsfield
  (`gpt_image_2_6`). Alone at the top of text to image: its interval
  does not touch the second. Tied at the top for editing.
- Fall-back: Nano Banana 3 (4th, 1212; 8k; masks; reaches us by
  Higgsfield and by the Gemini relay). Trigger: two failed attempts on
  the same fault (`after-a-refusal.md`), or a job GPT Image holds badly
  (a tall 1:8 strip, 8k).
- Limits: a real product, place or person is still a reference or a
  composite, not a prompt. Not tested on food steam, glass or jewellery
  by any board.
- Price: about USD 0.21 a still at max (arena figure, 2026-12-06); the
  host estimate decides.
- Not reachable and better on one board row: MAI-Image-2.7 (editing
  1217, tied). Access: Microsoft Foundry (public preview) or Vercel AI
  Gateway. Not needed while the tie holds.

### 1b. People (an invented person, a recurring person)

- Best: Soul 2.0 for a new photographic person; a Soul ID into Soul 2.0
  for a recurring one. This is the host's purpose line (only for a new
  photorealistic person from text); no public board tests it.
- Fall-back: GPT Image 2.6 Sunburst (max) with the accepted anchor as a
  reference. Trigger: Soul 2.0 fails the sheet's face markers twice.
- Limits: judgment, not a board. A Soul ID is a likeness and a paid
  step. People stay AI characters (4cq); consent rules unchanged.

### 1c. Edit of an accepted picture

- Best: GPT Image 2.6 Sunburst (max). Editing board: tied first.
- Fall-back: Nano Banana 3 with a mask (white edits, black keeps).
- Exception, host rule: an edit of a real photograph that must leave
  everything untargeted unchanged, face edits included, and a character
  sheet, go to Seedream 5.5, which the host names "only for" these. It
  is eleventh on the editing board (1157) against 1211: a known cost,
  accepted for the host's guarantee. If a plan can mask and composite
  the approved edit onto the original, that outranks Seedream.

### 1d. Vector mark, logo, icon, sticker

- Best: Recraft V4.1 (`vector` or `utility_vector`), the host's "only
  for". Fall-back: GPT Image 2.6 Sunburst with SVG output.
- Limit: the client's real logo is never redrawn; it is pasted.

### 1e. Cartoon or illustrated character

- Best: GPT Image 2.6 Sunburst (max). Nano Banana 2.1 scores 1171, below
  Nano Banana 3 (1212) and GPT Image 2.6 (1266).
- Fall-back: Nano Banana 3 for a soft or painterly style. The host
  names Nano Banana 2.1 for a new cartoon character; it stays third.
  Judgment: the board does not test illustration.

## 2. Arabic type in an image

- Best tool: our own renderer (Blender text, compositor, `arabic-editor`
  check). The brand's words, prices and legal lines are laid on, never
  asked of a model. No model board tests Arabic type; the search of
  2026-12-10 found no controlled test of GPT Image 2.6 or Nano Banana 3
  on Arabic, only user reports of broken Arabic from older models.
- Best model to attempt it, only inside `arabic-text-model-test.md`:
  GPT Image 2.6 Sunburst (max). Fall-back: Nano Banana 3.
- A pass earns one narrow permission for one model, version and setting.
  Until a pass is logged, no model carries Arabic text in client work.

## 3. Film

Boards (Artificial Analysis, 2026-12-10, with audio, interval):

- Text to video: Agnes Video 3.0 Preview 1176; Utopai X 1173; Wan 3.0
  1171 (1160-1182); MiniMax H3 (768p) 1162; Seedance 2.5 1150
  (1139-1161), range 5-12; MAGI-2 1150; Gemini Omni Flash 1.2 1149;
  HeyGen Video 1 1148; Kling 4.0 1144.
- Image to video: MAGI-2 1162 (1149-1175); Seedance 2.5 1160
  (1147-1173); Utopai X 1150; Boreal-H3 1145; Seedance 2.0 1141; Kling
  4.0 1140; Seedance 2.5 Flash 1130. MAGI-2 and Seedance 2.5 are tied.
- No-sound boards, top five as the page states them: text to video
  Utopai X, MAGI-2, HeyGen Video 1, MiniMax H3 Max, FLUX 3 Max; image to
  video MAGI-2, Utopai X, Kling 4.0, HiDream-O1-Video-1.1, Seedance 2.5.

Reached through Higgsfield: Seedance 2.5, Wan 3.0, MAGI-2, Kling 4.0,
MiniMax H3, FLUX 3 Video, Cinema Studio 4.0, Gemini Omni Flash 1.2
(also on the Gemini relay). Not reached: Agnes, Utopai X, Boreal-H3,
HeyGen Video 1 (see part 2, "Access we lack").

Rule: no Flash, Lite, Mini, Turbo or Draft variant is used for a client
shot. Seedance 2.5 Flash (1130) and Draft Mode are not used.

### 3a. Product shot from the client's photographs

- Best: Seedance 2.5, reference to video (`omni_reference`), with a role
  for every reference, delivery size, high bitrate. Tied top on image to video;
  last frame, up to 30 images, sound in the same pass.
- Fall-back: MAGI-2 (tied top; 1080p only; start and end frames). Trigger:
  the product drifts from the plate on two attempts.
- Limit: the packshot is pasted in the compositor; a frame-by-frame
  compare to the plate decides acceptance. Judgment on top of the board.
- Price: about USD 0.343 a second at 720p (earlier pack figure); the
  host estimate at 1080p decides.

### 3b. Character shot (an AI person across shots)

- Best: Seedance 2.5 `omni_reference` from the accepted character sheet.
- Fall-back: Kling 4.0 with element ids (up to seven). Trigger: face
  drift at the middle frame on two attempts.
- Limit: long chains are still a gap (G04); one subject is Close.

### 3c. Talking head (image to speaking video)

- Best: a still of the AI character, a recorded Eleven v4 voice, and
  Higgsfield Intone (one or two speakers) for the mouth; for footage
  already cut, Sync Lipsync 3. No neutral board tests lip-sync or
  Arabic mouths: judgment, proof clip first (consonants, ayn, ha, qaf).
- Fall-back: Seedance 2.5 `omni_reference` with the voice as an audio
  reference. HeyGen Video 1 ranks tenth on text to video and eleventh
  on image to video (1125) and is not held.
- Price: Sync-3 about USD 8 a minute (vendor, fal roundup, 2026).

### 3d. Crowd, two to five people, contact

- Best: Wan 3.0 for text to video (1171, third; interval 1160-1182
  against Seedance 2.5's 1139-1161, touching), Seedance 2.5 from a still.
  Judgment: no board separates crowds. Where contact or a crowd must
  hold, change the shot or build it in Blender (`design-a-shot.md`).
- Fall-back: Seedance 2.5 `omni_reference` with one reference per person.

### 3e. Aerial, drone, time-lapse

- Best: Seedance 2.5 from an accepted wide still, 1080p. Fall-back: Wan
  3.0 from words. Judgment. A real skyline needs reference photographs
  or a dated shoot; never a generated Dubai skyline claimed as real.

### 3f. Macro (food, jewellery, product)

- Best: Seedance 2.5 image to video from a GPT Image 2.6 macro still,
  at delivery size. Fall-back: Kling 4.0.
  Judgment; stones and badges are checked against the plate.

### 3g. Property walk-through

- Best: our Blender camera path over the client's own renders and
  photographs, composited, for exactness (`skills/blender`). Generative
  fall-back: Seedance 2.5 with start and end frames per room.
- Why: a generated room is a claim about the unit sold.

### 3h. CGI, 3D, towers, animated looks

- Best: Blender (Cycles) on RunPod for anything exact; Cinema Studio
  Video 3.0 (Higgsfield's "most advanced cinema-grade", up to 4k, 4 to
  15 s) for a stylised film look. Fall-back for the look: Seedance 2.5.
  Judgment; Cinema Studio is not on the public board read.

### 3i. Long film (60 s or more)

- Best: a chain of 20 to 30 s Seedance 2.5 shots from one set of
  accepted anchors, cut and mixed by our edit code. Fall-back: Kling 4.0
  (3 to 30 s). No model makes 60 s whole; a gap on one-take length.

### 3j. Text to video where no still can exist

- Best: Wan 3.0 (third on the board, 1171). Fall-back: Seedance 2.5.
  Proof clip first: no prompt guide for Wan 3.0 is read in the pack.
