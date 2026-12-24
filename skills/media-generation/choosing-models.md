# Choosing a model and a mode

Verified: 2026-12-23

Pictures are Nano Banana 3, Flux 3.1 or Muse Image 2 through fal and
film is Muse Video 2.0 or Happy Wan; no other generator is a route
(LEDGER 4ud, 4pc, 4pa, 4zm). The list is `org/gen-models.json`. Their
fields are in `generation-specialist`, `frameworks/model-facts.md`;
take a field from there, never from memory. ElevenLabs models are in
voice.md and sound-and-music.md.

## Step 1: choose the route, not the model

Fill the route table first (route-decision.md); this step reads it.

1. Does the shot need the real product, real food, real premises or
   a real person? Then it starts from the client's own photo, or it
   is not generated (fallbacks.md).
2. Can a still carry the piece? Make a still. A still fixes the look
   before motion is paid for. [judgment]
   For a pack with print, the first choice is plate and composite
   (still-requests.md).
3. Does the piece need motion the camera of a template cannot fake?
   Only then generate video, and from a still when the model allows.

Done when the sheet states route and reason in one line.

## Step 2: choose by shot type

- A still of any kind (a product on a clean background or in a scene, a
  portrait, a plate): through fal, made by the generation specialist
  (LEDGER 4pc, 4ud, 4sg). The picture model per use is in
  `org/craft-handover.json` (`pictureModels`): people to Muse Image 2,
  casting views and other work to Nano Banana 3.
- Short clip from a still: Happy Wan image to video, with the end
  frame when the ending is fixed (2 to 45 seconds, up to 1080p).
- Clip between two chosen frames: Happy Wan with the last-frame field;
  Muse Video 2.0 takes a start picture in its image-to-video mode (720p)
  and has no end frame field
  (https://fal.ai/models/meta/muse-video-2/image-to-video/api, read
  2026-12-24). Judge the first frame against the picture.
- Clip from text alone: Muse Video 2.0 text to video (4 to 30
  seconds, 720p), or Happy Wan text to video. Use only where no still
  can exist.
- Multi-shot sequence: both film models take several shots in one
  take (Happy Wan up to 45 s, shot by shot with time ranges). Use one
  take when one cast and world must hold through it; make separate
  calls and cut them in the edit when a face or product must be exact
  in each shot, or a fault would cost the whole take
  (video-from-image.md, sequences).
- Clip that must follow reference images, video or audio: Muse Video
  2.0 (up to 20 pictures, 5 videos, 5 audio files) or Happy Wan (up to
  50, 10 and 10).
- Lip-moving speaker: speech is made in the shot by Muse Video 2 or
  Happy Wan with the recorded voice, or the voice is off screen; no
  lip-sync tool moves a mouth on a finished clip. Method:
  `generation-specialist`, `playbooks/speech-to-camera.md`.

## Step 3: what each family does badly

Check the shot against this list; if it hits two, change the shot.
These are craft judgments from practice unless tagged. [judgment]

- Hands and fingers: wrong counts, merged fingers, in every family.
  Show them when the shot needs them and check count, joints and
  contact; hide them only after failed takes.
- Crowds: faces repeat, people merge; one or two is safest, up to
  five if far enough apart to read; a larger crowd stays distant or is
  made in parts.
- Fast action: motion smears and limbs break. Ask for slow, gentle,
  continuous movement over sprints and big jumps.
- Product labels and packaging text: always wrong in text-only
  requests; real text only survives when it comes from the client's
  photo, and even then it may drift in motion. A test also saw
  invented text added to 8 of 9 packs [S17633] (reported).
- Exact colours: give the HEX in the request (Google advises it
  [S17630] (official)), then measure; the colour of record is fixed in
  the renderer or the grade. No source gives a tolerance.
- Counting: "exactly four cups" fails; show one or an unfixed few.
- Long takes: coherence falls with length. Ask for the shortest
  length that serves, inside the model's own range.
- Physics and liquids: pouring, steam and splashes look plausible
  only in short close shots.
- Real places and landmarks: generic look-alikes. Use a photo.
- Gulf dress and culture: models default to stereotypes. Describe specific,
  plain garments and settings. Whether the result is culturally right for a UAE
  audience is judged by the Gulf reader of the reader panel
  (`packages/reader-panel`), not the agent (judging.md). No generated
  person wears Emirati national dress (film-method.md).

## Step 4: mode inside a model

- Resolution is a tier of the model: Muse Video 2.0 makes 720p only;
  Happy Wan reaches 1080p. Take the master from
  `skills/platform-specs/delivery-ceilings.md` and the smallest tier
  that reaches it; a 720p shot may be enlarged to 1080p by a plain
  resize, with no upscaler. A film is 1080p or 720p only, never 4K.
- Nano Banana 3 sizes: draft at 1K or 2K; make the master at the
  smallest tier that reaches the destination; upscale last, a still
  only when print or a crop needs 4K or 8K; a film never past 1080p
  [S17630] (official) [S17631]
  (official). A test saw no gain from 4K to 8K [S17633] (reported). Fields:
  `generation-specialist`,
  `frameworks/makers-picture-nano-banana.md`.
- Sound: both models can make native sound. Happy Wan has an `audio`
  field (default on): set it in every request. Muse Video 2 has no such
  field: ask for sound, or none, in words;
  generated sound is a separate decision (sound-and-music.md).
- A model's preview or alpha name (for example "2.0 Alpha") signals
  change; avoid for the single-shot-must-land case unless it is the
  only one that takes the references you need. [judgment]

## Decision rule when two models fit

A still: the one whose own guide covers your input type, then the
cheaper by estimate, then the one the client's last accepted piece
used (continuity). [judgment] A film shot: no model is fixed to a kind
of shot; take what the kept results favour
(`org/film-model-results.json`), and where they do not settle it, run
one small costed test of the exact movement (film-method.md).

## Failure modes

- Choosing by name recognition: a famous model on a task its guide
  does not describe.
- Choosing 4K because it exists: films are never 4K.
- Using a text-to-video model for a product shot: see rule 3.

## Choosing

- The brief names a real product or person: not this file; the route
  table decides first (route-decision.md), and a model is chosen only
  for a route that generates.
- A still will do: the picture model for its kind (LEDGER 4zm) through
  fal, at the size ordered.
- Motion from the client's photograph: image to video on either model,
  chosen by kept results; hold the first frame as the client's
  photograph. An end frame needs Happy Wan.
- Two film models fit: kept results, else the small test; price decides
  only between equals.
- A shot that hits two weaknesses in step 3 is changed, not retried
  with a better model; a better model moves the odds, not the rule.
- Never choose 4K or a Turbo or Pro tier for the name; the estimate
  chooses it, and a film is 1080p or 720p only.
