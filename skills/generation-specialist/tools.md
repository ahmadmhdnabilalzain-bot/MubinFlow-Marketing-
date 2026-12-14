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
person can confirm. You never state that you watched or heard a result:
write "not checked" for what cannot be seen or heard. An automated
read-back is not a listen.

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

Vendor settings read on 14 December 2026, with source ids, are in
[vendor read, December 2026](library/d35/vendor-read-2026-12.md).
