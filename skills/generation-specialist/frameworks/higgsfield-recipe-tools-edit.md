# Recipe: Higgsfield editing tools, motion transfer, finishing, audio

Verified: 2026-12-10

Use when a shot is nearly right (edit it), a performance must move a
character (transfer), a file must be bigger or reframed, or a voice must
be changed. Facts: `docs/benchmarks/higgsfield/video-tools-and-editing.md`,
`image-tools-and-studios.md`, `audio-models.md` [S92]; samples:
`samples-video-tools*.md` [S89]; our comparisons:
`docs/benchmarks/higgsfield-tools.md`.

Example details are not defaults.

## Motion transfer and replacement (Genjutsu, Isekai, Restyle)

- Inputs: one source video (4 to 30 s) and images of what goes in (up to
  49 for motion control, 30 for replace, 10 people for Isekai); 480p to
  1080p. Consent: photos of people only with their agreement, on file.
- Prompt moves in the best clips: "Replace ONLY the main character in the
  original video with the character in @Image 1" (reference tag);
  full replacement of face, hair, body, clothing and accessories
  ("leave none of the original"); preserve choreography, camera motion
  and props; lock the background actors and lighting; "keep identity
  across wide and close angles"; frame-by-frame sync of motion; retain
  the art style when the source is 3D or 2D (do not make it
  photoreal) [S89].
- The method at work: the edit is a spec of what stays and what
  changes. Spec: change one subject (the barista) to the person in
  image 1 (face, hair, proportions, apron); holds: the other customer,
  the counter, the light, the camera move, the identity in every cut,
  the original sound. Grammar rule 4.8: say what stays first, then
  the one change, then what must not bleed in. Dialect: the tool takes
  a reference tag for the image; the source clip sets length and ratio.
- Faults: finger warping on fast hands; a black frame at a transition;
  hand and prop clipping; light shifts between shots (shader look in
  stylised clips). Fix: shorter clips, fewer fast hand moves, one
  replacement at a time.
- Pick when: a performance we hold moves our character; a product swap
  in a locked shot. Never for: people without consent.

## Reference-mode lane (when every other pixel must hold)

- Seedance edit bills the whole master's length and ignores duration
  and ratio, so price a 12 s master as 12 s however small the change
  [S92]. When the change is a colour or one object and every other
  pixel must hold, offer a second lane beside edit: reference to
  video, with frames of the accepted master and the changed item as
  references, each with a role [judgment; planned free, no proof clip].
- It regenerates the clip, so nothing is guaranteed: accept rows name
  frame 0 and the last frame as unchanged against the master, and
  `viewer-frames` checks both. Keep the accepted master; if neither lane
  holds, cut the changed region as a composite in the edit.
- Tell the Account Manager the cost is the source length, not the
  size of the change.

## Editing Room (clips 0.5 to 30 s)

- Edit (`videoshop_edit`): say what changes and what stays; the
  optional box is four fields, `x`, `y`, `w`, `h`, each a fraction of
  the frame (x, y the top-left corner [judgment]); draw it round the
  sign you want gone. 480p to 1080p, so 1080p holds. No public sample
  of a region edit was found: prove it on our own failed shot, before
  and after (video-tools-and-editing.md, read 2026-12-11).
  Relight (`videoshop_relight`; flicker goes to Deflicker): place 1
  to 4 lights or give an image; nudge brighter, darker, warmer,
  cooler. Camera move: a move preset or an angle (azimuth, elevation,
  shot size); `edit` render stays closer to the clip.
- Omni edit, the alternative: Kling 3.0 Omni Edit takes a source video,
  text and up to 4 images (`std`, `pro`, `4k`); Gemini Omni Flash edit
  works on video up to 15 s and does best with short prompts and
  "keep everything else the same" (`makers/video-google.md`; re-read
  before quoting). A 4k setting needs a written ask (4dc).
- Kling edit billing: input plus output. At 1080p an edit with input
  video is 0.9 Units a second, and the billed seconds are the output
  twice over when input is no longer than output. A 10 s clip in and
  10 s out is 20 billed seconds, 18 Units, against 15 Units for a
  fresh 10 s at 1.5 (`makers/video-kling.md`, read 2026-12-11; Unit
  money value inferred). Seedance edit is billed by source length, so
  edit is not cheaper than a redo: say so to the Account Manager.
- Limits: clips 0.5 to 30 s; cut a longer film first.
- Order: try the edit before a redo; keep the original and the edit as
  proof. If the edit changes the face or the hands, redo the shot.

## Enlarge, frame rate, HDR, reframe

- Upscale after acceptance, to the delivery size only (4dc): ByteDance
  upscale on Higgsfield, or the fal.ai routes in
  `docs/benchmarks/makers/finish-upscale.md` (FLUX 3 faithful, Crystal,
  ByteDance). Topaz is dropped (`LEDGER.md` 4do). An upscaler adds
  detail it invents, so it can add faults the accepted shot did not
  have: after it, run the fault check again on the enlarged file,
  never carry the earlier pass over. Look at hands, teeth, text,
  edges and skin at 100 per cent; a fault means keep the 1080p
  master and say so. FPS Boost (ByteDance)
  for smoother motion; Hyperion SDR to HDR; Reframe to 9:16 with an
  anchor frame. Check each shot for flicker and for redrawn text.

## Cut-out and relight of stills

- Default: our route, Bria RMBG through its API
  (`makers-finish.md`), stays the cut-out default. The host remover
  is a candidate: swap only when it beats ours on the same real
  product, on a dark and a light ground, at 200 per cent.
- Image Background Remover and the transparent-background options of
  GPT Image 2.6, Seedream and Nano Banana 3: test on the real product
  (edge, shadow, glass); no public proof exists [S92][judgment].
- Outpaint to a new ratio; FLUX.2 Pro Outpaint to widen by pixels.

## Voice and sound

- ElevenLabs direct for brand voice-over and Arabic; Eleven v4 dialogue
  for several speakers; Seed Audio 1.5 for stems, translation and
  dubbing (Arabic listed, untested); Music v2.5 with `force_instrumental`
  for a bed. Read back every Arabic output by speech-to-text and the panel.
- Name sound in the video prompt (5.6 against 3.4 on sound where named) and
  add the bed after the picture is accepted.

## Lip-sync and talking heads

- Intone (one or two characters, voices 2 to 30 s, up to five shots) and
  Sync Lipsync 3 (segments, speaker detection). Arabic mouth shapes have
  no public sample: name it a risk in the plan, check mouth, teeth and the
  throat sounds on the delivery clip, and make no proof clip.

## Choosing

Pick the lane by how much of the clip is right:

- Nearly right, one thing wrong: the Editing Room (0.5 to 30 s).
- A performance must move a character: motion transfer (Genjutsu,
  Isekai, Restyle), with the rights of both sides read.
- Every other pixel must hold: the reference-mode lane.
- Too small, wrong frame rate, wrong ratio: enlarge, rate, reframe.
- A still needs cut-out or relight: that section; for a hero, use
  the compositor pack.
- A voice must change, or the lips must follow: the voice and
  lip-sync sections (`playbooks/talking-head-lip-sync.md`).
- Near alternative: regenerate the clip. Right when the fault is the
  subject; wrong for a local fault.

## Decision rule

Edit when more than 80 per cent of the clip is accepted; regenerate
when less [judgment]. Log the clip's first and last 10 frames after
any edit.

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
