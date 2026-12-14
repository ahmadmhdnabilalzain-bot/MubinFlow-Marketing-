# Choosing a model and a mode

Verified: 2026-12-14

Higgsfield lists 67 video and 17 image catalogue entries across 22
video families (re-counted 14 Dec [S17621]); what an account can use
varies, so use the host's list of
models before naming one [S13][S14]. Models change quickly: pick
from the families below and take the fields from the host's list or
model-parameters.md. ElevenLabs models are in voice.md and
sound-and-music.md.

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

- Product on a clean background, or product in a scene: an image
  model that edits from the client's photo. Marketing Studio Image
  takes up to 16 reference images for editing and 1k, 2k or 4k
  tiers [S22][S17607]. Grok Image takes up to ten references and
  returns one image [S14][S17616].
- Portrait, fashion or editorial look with no real person's
  likeness: Soul 2, which offers seven aspect ratios, 720p or 1080p
  and a seed [S21][S17606]. A trained character reference is a likeness: see
  references-consistency.md.
- Abstract background, texture, mood plate: any image model; choose
  the cheapest that reaches the needed size. [judgment]
- Short clip from a still: Seedance 2.0 image to video (4 to 15
  seconds, 480p to 4k, optional last frame) [S15][S17600], or Kling 3.0
  image to video (3 to 15 seconds, optional last frame) [S19][S17604].
- Clip between two chosen frames: Kling O3 first and last frame, or
  Kling 3.0 / Seedance 2.0 with the last-frame field [S20][S19][S15].
- Clip from text alone: Seedance 2.0 text to video [S16] or Kling
  3.0 text to video [S18]. Use only where no still can exist.
- Multi-shot sequence in one call: Kling 3.0 takes 1 to 6 shots of
  1 to 15 seconds each [S18][S17603]. The call is one step and one attempt,
  whatever the number of shots; the result is judged as one clip
  (video-from-image.md, sequences).
- Clip that must follow reference images, video or audio: Seedance
  2.0 reference to video (up to 9 images, 3 videos, 3 audio files)
  [S17], Kling O3 references [S34].
- Lip-moving speaker: no Higgsfield endpoint for a talking avatar
  was confirmed on the pages read; treat as not available and take
  the fallback unless the managing director names a model.

## Step 3: what each family does badly

Check the shot against this list; if it hits two, change the shot.
These are craft judgments from practice unless tagged. [judgment]

- Hands and fingers: wrong counts, merged fingers, in every family.
  Keep hands out of frame or small and still.
- Crowds: faces repeat, people merge; keep to three figures or
  fewer, or show backs and silhouettes.
- Fast action: motion smears and limbs break. The Seedance guide
  itself advises slow, gentle, continuous movement over sprints and
  big jumps [S23].
- Product labels and packaging text: always wrong in text-only
  requests; real text only survives when it comes from the client's
  photo, and even then it may drift in motion.
- Exact colours: brand colours drift. Do not rely on a model for a
  brand colour; fix it in the renderer or the grade.
- Counting: "exactly four cups" fails; show one or an unfixed few.
- Long takes: coherence falls with length. Seedance caps a call at
  15 seconds [S15][S17600]; ask for the shortest length that serves.
- Physics and liquids: pouring, steam and splashes look plausible
  only in short close shots.
- Real places and landmarks: generic look-alikes. Use a photo.
- Gulf dress and culture: models default to stereotypes. Describe specific,
  plain garments and settings. Whether the result is culturally right for a UAE
  audience is judged by the Gulf reader of the reader panel
  (`packages/reader-panel`), not the agent (judging.md).

## Step 4: mode inside a model

- Kling 3.0 has Standard, Pro, 4K and Turbo workflows [S33][S17620]. Take
  the lowest that reaches the destination size; 4K only when the
  client's brief asks for it in writing. Which costs more than which: read the
  estimate, never assume. [judgment]
- Seedance resolution is a tier, `480p` to `4k`, default `720p`
  [S15]. Take the master from
  `skills/platform-specs/delivery-ceilings.md` and the smallest tier
  that reaches it; never 4k unless the client's brief asks for it in writing.
- Sound: Kling 3.0 defaults native sound on; Kling O3 first and
  last frame defaults it off [S18][S20][S17605]. Seedance defaults audio on
  [S15][S17600]. Set the flag in every request; generated sound is a separate
  decision (sound-and-music.md).
- A model's preview or alpha name (for example "2.0 Alpha") signals
  change; avoid for the single-shot-must-land case unless it is the
  only one that takes the references you need. [judgment]

## Decision rule when two models fit

Take the one whose own guide covers your input type, then the
cheaper by estimate, then the one the client's last accepted piece
used (continuity). [judgment]

## Failure modes

- Choosing by name recognition: a famous model on a task its guide
  does not describe.
- Choosing 4K because it exists, not because the brief asked in writing.
- Using a text-to-video model for a product shot: see rule 3.

## Choosing

- The brief names a real product or person: not this file; the route
  table decides first (route-decision.md), and a model is chosen only
  for a route that generates.
- A still will do: an image model, the cheapest that reaches the size.
  Soul 2 only for portrait or fashion looks with no real likeness.
- Motion from the client's photograph: Seedance 2.0 image to video when
  the destination is a master up to 1080p and sound is a separate
  decision; Kling 3.0 when a multi-shot sequence from one start image
  is wanted. Cinema Studio only for a 480p or 720p draft: its page lists
  nothing above 720p [S17608].
- Two models fit: the one whose own guide covers the input, then the
  cheaper estimate, then the series' earlier model.
- A shot that hits two weaknesses in step 3 is changed, not retried
  with a better model; a better model moves the odds, not the rule.
- Never choose 4K or a Turbo or Pro tier for the name; the estimate and
  the brief's written ask choose it.
