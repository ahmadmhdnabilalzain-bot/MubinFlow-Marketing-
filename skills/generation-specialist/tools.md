# Tools

Verified: 2026-12-06

What the Generation Specialist operates, what each is for, the settings that
matter, the limits, what a program can do through it, and the pitfalls. The
agent's own tools for paid generation are the host's; this file records what
the interface behind them does, from its own pages, so a plan fits it.

## Higgsfield: the generation interface

Pictures and film are generated through Higgsfield (`LEDGER.md` 4bd), each
job on its best model. Two surfaces: the API and the app.

### The API

- Base address and key: requests go to `api.higgsfield.ai` with the header
  `Authorization` carrying the word `Key` and then the key id and secret,
  separated by a colon; never a Bearer token; never from a browser [S21].
  The key reaches the request only through the host's secrets; the plan,
  the notes and the logs never hold it.
- Submit: one POST per workflow; the answer is `request_id`, `status_url`,
  `cancel_url`, `expires_after` (seconds the data is kept) [S15]. Use the
  addresses it returns; do not build them.
- Idempotency: send an idempotency key with every generation; a retry after
  an ambiguous timeout repeats the same key and creates no duplicate; a key
  reused with different parameters is a 422 [S16].
- Status: poll `status_url` or use a webhook; terminal states are
  `completed`, `failed`, `nsfw`, `canceled` [S15][S21].
- Cancel: only while `queued`; refunded [S15][S19]. Delete: removes a
  finished request's files at once [S19].
- Estimate: a call with the same parameters returns the price in dollars
  for your account; it is the figure for `estimate` [S19].
- Uploads: a presigned upload address valid one hour, then a public address
  to pass as `image_url`, `video_url` or `audio_url`; JPEG, PNG, WebP, GIF,
  WAV, MP4; never send the API key to the storage address [S20].
- Limits: concurrency by account and by model; bounded queue; 429 with
  `Retry-After` when full [S17][S18]. The headers on a successful reply do
  not show remaining capacity [S17].
- Retention: seven days after the request finishes; `expires_at` is in the
  reply; a shorter period can be set with a header of at least one hour
  [S19]. Billing records stay.
- Training: an account setting excludes the inputs and outputs of API
  requests from Higgsfield's training; off by default [S22]. Whether it
  also covers the app or the host's connector is not confirmed.
- Failed and moderated requests are not charged [S16]. A request that
  passes its model's timeout is marked failed and not charged; resubmit,
  and report repeated timeouts with the request id [S21].
- Media inputs are public HTTPS addresses; `asset://` references are
  rejected on the Seedance 2.5 endpoints [S10][S11][S12].
- Models in the API docs: Seedance 2.5 with five workflows [S9]. GPT Image
  2.6 and Nano Banana 2.1 are not on the API catalogue page read [S26]; their
  settings are shown in the app, and the maker's own APIs are not used by
  this product. Take field names from the host's list, and say "not found"
  in a plan rather than guess a field. The docs say absence from their
  catalogue does not prove a model is unavailable [S27].

### The app

Features that matter to this role, from Higgsfield's own notes [S24][S23]:

- Seedance 2.5 Draft Mode and Flash exist (480p or 720p). This pack does
  not use them on client work (`LEDGER.md` 4db): render once, with the
  full model, at delivery size. 4K is unproven (the API pages list none,
  the app changelog adds it) and needs the client's written request (4dc).
- Soul ID: trains a character from reference pictures; a likeness, so
  consent applies; a paid step that counts as an attempt.
- Lipsync Studio, Relight, Color Palette, Inpaint, Layers, upscale,
  reframe, Object Swap: finishing operations on approved media; each is a
  paid step the plan must declare.
- GPT Image 2.6 (the default) and Nano Banana 2.1 (new cartoon or
  illustrated characters only) in the model selector, with quality,
  resolution, background and format settings [S24][S42].

- Finishing order: content, then identity, then audio (re-voice, lip
  sync), then format (reframe), then upscale, always last: an upscale
  before a lip sync is work thrown away [S23]. Lip sync takes a video and
  an audio track and has a duration-mismatch mode (bounce, loop, cut-off,
  silence, remap); the default is bounce; use cut-off or silence [S23].
- Seedance 2.5, Flash, Draft Mode and 4K are listed as not offered in one
  named region; the UAE is not mentioned [S24]. Read the host's model list.

Pitfalls: the app's surface and the API's differ (4K, variants, settings);
read the host's list for the surface in use. Do not assume a feature in one
is in the other.

## The host's analysis

The product gives the reviewer sampled frames, shot boundaries, technical
data, a timed transcript of speech and measured loudness, and the viewer's
report: a model that has taken the finished file, picture and sound
(`media-generation`). Your accept rows ask only for what these can show or a
person can confirm. You never state that you watched or heard a result.

## ElevenLabs: voice, sound effects, music

Voice, sound effects and music stay with ElevenLabs (`LEDGER.md` 4be); the
craft is in [media-generation](../media-generation/SKILL.md) and the Sound
Designer's pack. For speech to camera the voice is made first (Route A).

## What no tool here does

- Reads a model's mind: you cannot see a seed on most models [S23].
- Guarantees a label, a count, a timing or a likeness.
- Removes a provenance mark; never attempted.

## Choosing

Pick the tool by the asset and the job:

- A picture, a film or a variant: the Higgsfield interface, with the
  plan's route and estimate; the model comes from `choose-the-model`.
- A voice, a sound effect or a music bed with Arabic or exact lines:
  ElevenLabs, tested on the exact line first.
- A check of a result (frames, boundaries, transcript, loudness): the
  host's analysis; it reads data, not taste.
- A finish (cut-out, relight, colour): the named role's pack; not
  a generation.
- Animated vector for a page: Lottie (`library/d35/vector-animation-
  lottie.md`); exact text variants by code
  (`library/d35/code-rendered-video-remotion.md`).
- Near alternative: another vendor's tool. Only through
  `frameworks/tools-outside-the-route.md` with a reason in the plan.

## Decision rule

Name the tool and the call in the plan. A call the plan does not name
is not made. A tool the page says does nothing (the last section) is
not promised to a client.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Limits and queue: concurrency is set per account and per model; a request
  over it is still accepted and waits as queued. The waiting queue is a
  multiple of concurrency and each output of a batch counts alone; when full,
  a new request is refused with 429 and Retry-After, and nothing is created or
  charged. A 503 with code admission_control_unavailable is retryable
  [S16400].
- Billing: only successful requests are charged; failed and nsfw are not, and
  a reserved amount is refunded. Cancel works only while every job is queued,
  and is refunded. Funds added to the balance expire one year later. Estimate
  with the same parameters first [S16401].
- Errors: 400 fix the request; 401 stop; 403 balance; 404 not found for the
  account; 409 still running; 422 validation or key reuse; 423 model blocked;
  429 wait Retry-After; 500 and 503 retry with backoff and jitter. Poll from 2
  s up to 10 s with a total deadline; keep the X-Correlation-ID with the
  request_id [S16403].
- Inputs: a presigned upload URL lasts one hour; allowed types are JPEG, PNG,
  WebP, GIF, WAV and MP4, and the type must match the one the URL was made
  for; never send the API key to the storage URL. The Authorization header
  carries the key id and secret; the old hf-api-key headers still work
  [S16404].
- Veo 3.1 preview models (veo-3.1-generate-preview and the fast and lite ones)
  were shut down on 22 October 2026 in the Gemini API; Google points to Gemini
  Omni Flash (gemini-omni-1.2-flash), 3 to 15 s with native audio [S16406].
- Kling 3.0 image to video: prompt shots as shot n, seconds, words; 1 to 6
  shots, each at least 1 s, summing to the total, 512 characters a shot; up to
  3 Elements written @name, no name inside another; first frame at least 300
  px, up to 50 MB, ratio 1:2.5 to 2.5:1; a last frame needs a first; 720p,
  1080p or 4k, 3 to 15 s, audio native or off [S16410].
- ElevenLabs text to speech limits per request: eleven_v4 100,000 characters,
  flash_v2_5 40,000, flash_v2 30,000, multilingual_v2 10,000, eleven_v3 5,000;
  v4 lists 90+ languages, multilingual_v2 lists ar; the turbo ids are the
  older, slower twins of flash [S16407].
