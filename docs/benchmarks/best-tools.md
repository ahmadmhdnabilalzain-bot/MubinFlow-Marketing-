# The best model or tool for each kind of media (1 of 2)

Dated 2026-12-10. Owner rule (`LEDGER.md` 4db): no cheap models, no draft
ladders. For each kind of media we name the one best model or tool, the
fall-back, the route we have and the access we lack. Part 2 is
`best-tools-2.md` (sound, upscaling, 3D, editing, captions, grading, and
the access list). The jobs come from `standard.md`, `capability-gaps.md`
and `capability-gaps-2.md`.

The boards below are evidence of 2026-12-10. Later rulings replace the
picks (`org/settled`): pictures by Nano Banana 3, Flux 3.1 or Muse Image 2
through fal; video by Muse Video 2 or Happy Wan only (4pa); no upscaler.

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
- Size rule (5ay): films are 1080p or 720p, nothing past 1080p and no
  generation upscaler; prices are quoted at delivery size.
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

- Pick: Nano Banana 3, Flux 3.1 or Muse Image 2 by kind of picture,
  through fal; Nano Banana 3 where parts are lifted out. No other
  generator.
- Limits: a real product, place or person is still a reference or a
  composite, not a prompt. Not tested on food steam, glass or jewellery
  by any board.

### 1b. People (an invented person, a recurring person)

- Pick: one of the three picture models; a recurring person is made with
  the accepted anchor picture as a reference.
- Limits: judgment, not a board. An invented person is never presented as
  real staff or a customer; a real person is shown by their own photograph.

### 1c. Edit of an accepted picture

- Pick: Nano Banana 3 with a mask (white edits, black keeps).
- A real photograph keeps everything untargeted: the approved edit is
  masked and composited onto the original.

### 1d. Vector mark, logo, icon, sticker

- Pick: a symbol is generated for the brand by one of the three picture
  models (5be), never taken from a mark library and never drawn by code.
- Limit: the client's real logo is never redrawn; it is pasted.

### 1e. Cartoon or illustrated character

- Pick: one of the three picture models, by the style wanted. Judgment:
  the board does not test illustration.

## 2. Arabic type in an image

- Best tool: our own renderer (Blender text, compositor, `arabic-editor`
  check). The brand's words, prices and legal lines are laid on, never
  asked of a model. No model board tests Arabic type; the search of
  2026-12-10 found no controlled test of GPT Image 2.6 or Nano Banana 3
  on Arabic, only user reports of broken Arabic from older models.
- No picture model is asked for lettering: code lays it (5bd).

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

Rule: client video is made only by Muse Video 2 or Happy Wan (not Prime),
chosen per shot from kept results, else by a small costed test of the
exact movement. No Flash, Lite, Mini, Turbo or Draft variant.

### 3a. Product shot from the client's photographs

- Pick: Muse Video 2 or Happy Wan, from the client's photographs as
  references.
- Limit: the packshot is pasted in the compositor; a frame-by-frame
  compare to the plate decides acceptance. Judgment on top of the board.

### 3b. Character shot (an AI person across shots)

- Pick: Muse Video 2 or Happy Wan, from the accepted character sheet.
- Limit: long chains are still a gap (G04); one subject is Close.

### 3c. Talking head (image to speaking video)

- Pick: the route in `speech-to-camera.md` (generation-specialist): Arabic,
  prices and names are voiced in the edit with the mouth closed or out of
  frame; a Muse Video 2 or Happy Wan clip may make the speech in the shot
  with the recorded voice. No lip-sync tool moves a mouth on a finished
  clip.

### 3d. Crowd, two to five people, contact

- Pick: Muse Video 2 or Happy Wan from a still, one reference per person.
  Where contact or a crowd must hold, change the shot (`design-a-shot.md`).

### 3e. Aerial, drone, time-lapse

- Pick: Muse Video 2 or Happy Wan from an accepted wide still,
  1080p or 720p.
  Judgment. A real skyline needs reference photographs; never a generated
  Dubai skyline claimed as real.

### 3f. Macro (food, jewellery, product)

- Pick: Muse Video 2 or Happy Wan from a macro still made by one of the
  three picture models. Stones and badges are checked against the plate.

### 3g. Property walk-through

- Best: our Blender camera path over the client's own renders and
  photographs, composited, for exactness (`skills/blender`). Generative
  fall-back: Muse Video 2 or Happy Wan from a still of each room.
- Why: a generated room is a claim about the unit sold.

### 3h. CGI, 3D, towers, animated looks

- Pick: 3D made in advance (Blender on RunPod) for anything exact;
  Muse Video 2 or Happy Wan for a stylised film look.

### 3i. Long film (60 s or more)

- Pick: a chain of Muse Video 2 or Happy Wan shots from one set of
  accepted anchors, cut and mixed by our edit code. Muse on our road gives
  4 to 30 s; no model makes 60 s whole.

### 3j. Text to video where no still can exist

- Pick: Happy Wan or Muse Video 2, by a small costed test of the shot.
