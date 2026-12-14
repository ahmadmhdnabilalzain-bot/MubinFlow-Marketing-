# Higgsfield cookbook, part 2: film and motion models

Verified: 2026-12-10, from repository files, not the live catalogue

Use when you plan a shot. Part of the [cookbook](higgsfield-cookbook.md).
Our own Seedance 2.5 prompt anatomy is
[film prompt anatomy](film-prompt-anatomy.md); camera words are in
[camera and motion words](camera-and-motion-words.md). This part adds the
modes, limits, edit lanes and failure habits the repositories record.

## Seedance 2.5 (`seedance_2_5`): the default film model

- Use: any film that is not an ad; multi-shot, held identity, image to
  video, edits, extension; 4 to 30 seconds [S80][S83].
- Four modes, chosen before the prompt is written: `t2v` (words only, no
  media at all), `omni_reference` (any images, videos, audio; start and
  end frames live here), `video_edit` (one master video, a scoped
  change), `video_extension` (more footage before or after a clip, with
  `extension_mode` forward or backward, required in that mode only)
  [S83].
- Fields: resolution 480p, 720p (default) or 1080p; duration default 5;
  audio on by default; bitrate standard or high; ratio auto, 21:9, 16:9,
  4:3, 1:1, 3:4, 9:16 [S83]. No genre field; put the genre in the style
  clause.
- Locked fields: `video_edit` ignores duration and ratio and bills the
  source's length (a 20-second master costs 20 seconds for a small
  change); `video_extension` keeps the source ratio; a first-frame job
  keeps the first image's ratio, so first and last frames must match
  [S83].
- Reference counts: images plus start and end frames at most 30; all
  materials at most 50; the vendor's stable range is one to eight
  subjects in images; over that, expect several attempts [S83].
- Roles in prose: say what each reference is for and what it is not for
  ("image 2 gives the coat; not the room"). Grade each: keep fully, keep
  named parts, move named traits onto a named target, or loose mood only
  [S83][unverified].
- Staging a long clip: state the end state of each beat in the prompt;
  two incompatible jobs in one clip (physics plus performance) are two
  prompts joined in the edit [S83].
- Brackets for sound: round for music, angle for effects, braces for
  speech with a language line for non-Chinese speech, corner marks for
  subtitles (we never use the subtitle mark) [S83].
- First attempt choices: a text-to-video attempt for a scene with no
  product; omni with a start image for a product, then the clip carries
  the image [S80].
- Fails and fixes: see part 4 (faults).

## Seedance 2.0 (`seedance_2_0`): when 2.5 is not the tool

- Use: native 4K in standard mode (fast mode stops at 720p), the genre
  hint, the older 12-asset surface; 4 to 15 seconds [S80][S83].
- Audio reference goes through the media role `audio`, not through the
  output-audio flag; passing the flag is an error; non-MP3 audio files
  fail without a message [S80][S83].
- Lip-sync on 2.0: three to eight seconds, close framing, one speaking
  face, locked camera, no head-motion words, no ambient or music words
  [S83]. Seedance 1.5 Pro is the budget option with the best lip-sync
  reported [S83].

## Kling 3.0 family

- Kling 3.0 (`kling3_0`): 3 to 15 s; 16:9, 9:16, 1:1; std, pro or 4k;
  sound on or off; start and end frames; multi-shot; good for a person in
  focus and held identity [S80][S83].
- Kling 3.0 Turbo (`kling3_0_turbo`): 720p or 1080p; text or one start
  frame only; the quick cheap pass [S80].
- Kling 2.6: one start frame; cinematic physics; sound toggle [S83].
- Motion transfer: Kling 3.0 Motion Control takes 3 to 30 s from a
  reference video; most failures are upstream (the reference clip, the
  character image, orientation or scene-source settings), not the prompt
  [S83].
- Do not put "dolly in" and "dolly out" in one shot; use the exact preset
  name, not a description of the move [S83].

## Veo 3.1 and Veo 3.1 Lite

- Veo 3.1 (`veo3_1`): 16:9 or 9:16; 4, 6 or 8 s only; quality basic,
  high or ultra; one start image; natural environments, stable
  realism [S80][S83]. Lite: batch and volume. Verify ratio and length
  before submitting; the set is closed [S80].
- Fix: a wrong length or ratio is a validation error; the command line
  moves it to the nearest allowed value and prints a note: read the note
  [S80].

## Wan, MiniMax, Grok, Gemini Omni, Flux 3 Video

- Wan 3.0 and Prime: 2 to 30 s or smart duration (billed as 10 s); 480p
  to 1080p; native audio; start and end frames, or references, never
  both in one call; a "thinking" switch trades time for adherence [S83].
  Wan 2.7: 60 fps, first and last frame; Wan 2.6: stylised, cheap [S80].
- MiniMax Hailuo 2.3: strong physics and fluid motion, no audio; H3: key
  frames or references, up to four takes per call [S83].
- Grok Video 1.5 (`grok_video_v15`): needs one start image (or image
  references, not both); 2 to 15 s; 480p to 1080p, no 1080p with
  reference media; bold stylised motion [S80][S83].
- Gemini Omni Flash 1.1: `mode` is required (text, image, reference or
  edit); edit takes the source length up to 30 s; do not mix frame slots
  and reference slots [S80][S83].
- Flux 3 Video: 5 to 20 s, 2:1 ratio, continuation, audio [S83].
- All of these are "only when named or when cheap and fast is the ask"
  [S80]. Check the live page; several rows were marked not yet rated [S83].

## Cinema Studio 4.0 (`cinematic_studio_video_4_0`)

- Use: when the client or Director names Cinema Studio; it has the same
  four modes as Seedance 2.5 plus camera body, lens, aperture, era, genre,
  pacing, light and palette controls; to 1080p; audio on by default
  [S80][S83]. It does not appear in the plain model list: ask for it by
  id [S80].
- The older Cinema Studio 3.0 (to 4K) is used when 4K is needed and
  the version is named [S80].
- In the app's Cinema Studio the prompt box holds 512 characters, and each
  `@` element chip uses roughly 80 to 100 hidden characters; identity goes
  in the element, motion in the prompt [S83].

## Edit lanes: change a film we already have

- One scoped change inside a master, timeline kept: Seedance 2.5
  `video_edit` (billed by the master's length) [S83].
- Replace the person or object across a plate and keep every other
  pixel: Seedance 2.5 `omni_reference` with the footage attached as a
  video reference, duration set to match the source (source at least 4 s)
  [S83].
- Swap one object for a pictured object: Genjutsu object replace
  (`hf_mult_replace_object`) [S83]. Move a performance onto another
  character: Genjutsu motion transfer [S83][S80].
- Sketch a frame at a timestamp and carry the edit through the video:
  workflow `draw_to_video` (source video, edited frame, time, a short
  instruction) [S80].
- New ratio for a finished film: workflow `reframe` (aspect and
  resolution; mode std or pro; pro takes one or two images) [S80].
- Many ad versions of one 4 to 30 second ad: Ad Multiplier, which runs on
  the Seedance 2.5 surface [S83].
- Price any workflow first: `generate cost workflow <name>`; the order
  of words matters [S80].

## Long takes (over 15 seconds in one clip)

- Seedance 2.5 to 30 s; Wan 3.0 to 30 s; Flux 3 Video to 20 s; check
  Cinema Studio 4.0's bound on its own page [S83].
- A long take costs a long retry. Our plan keeps shots to one action
  ([design a shot](../playbooks/design-a-shot.md)) and joins takes in the
  edit ([make a full film](../playbooks/make-a-full-film.md)) [judgment].

## Prompt craft for film (across models)

- Five layers: model, camera, subject, look, action; subject and action
  first, within about 20 to 30 words; short clips in 30 to 100 words; the
  heavy production briefs in the repositories run far longer and use a
  fixed block scaffold instead of a cap [S83].
- Give a subject something to do; an adjective is worth less than a verb
  [S83].
- Image to video: describe only what moves or changes; never describe the
  frame the model already holds; delete appearance text on a start-frame
  shot [S80][S83].
- One main action per clip, one or two small ones. If fast motion
  breaks, render slow and speed it up in the edit [S83].
- Name the camera move with its preset word; one dominant move per shot;
  a compound move is written as timed phases ("rises 0 to 3 s, holds,
  pushes in 4 to 8 s") [S83].
- A small physical move needs a distance and a time ("10 to 15 cm over
  7 s"); the word "zoom" is never used for a physical move [S83].
- Emotion: never "sad" or "angry"; write the breath, eyes, jaw and skin
  [S83].
- Replace "beautiful", "stunning", "epic" with a visible fact [S83].
- No negative-prompt syntax on Seedance or Cinema Studio; phrase the
  wanted state ("hands rest on the table") [S83].
- Name what must stay put when an adjacent object moves ("the magnet
  stays on the fridge; only the photo moves") [S83].
- Name the completion state as a visible fact ("the lid seats flush"); or
  open the next shot on the finished result [S83].
- A short spoken line in a long clip invites filler speech: fill the
  window with about eight words or cut the clip to the line; state the
  mouth state of every face in view [S83].
- Hook patterns for ads, by format (problem flash, the impossible
  interface, the slow reveal, flash compare, transformation): treat as
  options for the Copywriter, one per ad [S85][judgment]. Their material
  limits (nine images, three videos, three audio) are the 2.0 numbers
  [S85].

## Choosing

Pick the film model by the shot:

- Default film, text or image to video, with references: Seedance 2.5.
- A shot that 2.5 reads wrongly and 2.0 held before: Seedance 2.0,
  read the section for why.
- Cinematic moves with control: Kling 3.0 or Cinema Studio 4.0.
- Native sound in one pass: Veo 3.1, when the plan accepts its
  limits; Lite for a cheap look test.
- Change a film we hold (swap, relight, extend): the edit lanes, not a
  new generation.
- Over 15 seconds in one clip: do not; use long takes in stages with
  end states.
- Near alternative: use the newest model by default. Wrong: a new
  model is a new contract; test one asset first.

## Decision rule

Choose the model for the shot's hardest demand (contact, speech,
camera, length), not for its average quality. Log the reason in the
plan.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Limits and queue: concurrency is set per account and per model; a request
  over it is still accepted and waits as queued. The waiting queue is a
  multiple of concurrency and each output of a batch counts alone; when full,
  a new request is refused with 429 and Retry-After, and nothing is created or
  charged. A 503 with code admission_control_unavailable is retryable
  [S16400].
- Idempotency-Key: 1 to 255 visible ASCII characters, a UUID is advised. Reuse
  it only with the same endpoint, body, webhook and Hf-Expires-After; array
  order and null fields count. A changed body is 422; do not mint a new key to
  get round that. A replay returns the first request_id and may say queued
  after the job finished: read status_url [S16402].
- Inputs: a presigned upload URL lasts one hour; allowed types are JPEG, PNG,
  WebP, GIF, WAV and MP4, and the type must match the one the URL was made
  for; never send the API key to the storage URL. The Authorization header
  carries the key id and secret; the old hf-api-key headers still work
  [S16404].
