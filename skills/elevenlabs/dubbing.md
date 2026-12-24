# Dubbing

Verified: 2026-12-14 (overview page re-read)

Dubbing translates audio or video into other languages with the original voices
carried over and the background kept [S44]. The product's code holds a dubbing
call (create, poll, fetch; see [adapter and gaps](adapter-and-gaps.md)).
A dubbing job is scoped with the client first (languages, duration,
price); this file says what to ask and what it costs.

## Models and what they allow

- Dubbing v2 (`dubbing_v2`, in alpha): the default. Fixed per project at
  creation; neither the project nor a target can change it later [S38].
- Dubbing v1: legacy; same languages as Eleven v3; no dialect tags
  [S44]. Dubbing Studio (transcript editing, speaker reassignment,
  per-clip regeneration) exists only on v1 and is in maintenance mode,
  45 minutes and 1 GB at most [S44].
- Transcript editing, regeneration, bring-your-own transcript and
  bring-your-own translations through the API are Enterprise only
  [S44][S38][S39][S40].

## The API flow (v2)

1. `POST /v1/dubbing/project` (multipart) with `file` (audio or video up
   to 3 GiB) or `source_url` (public HTTP or HTTPS), not both [S38].
   Optional: `source_language` (BCP-47; omit to auto-detect),
   `model_id`, `keyterms` (up to 1,000, each up to 50 characters and five
   words), `reference` (up to 500 characters, echoed back),
   `webhook_ids` (up to 3), `target_language` (queue the first language
   now), and Enterprise `transcript` [S38].
2. The call returns at once with the project `queued`; it becomes
   `ready` after transcription. Creation charges for at least one
   language before any output exists; that charge prepays the first
   target and each extra language is billed separately [S38].
3. `POST /v1/dubbing/project/{id}/language` with `target_language` (for
   example `fr` or `es-MX`) and optional `voice_settings` for every
   speaker. This call produces audio and is billed per generation
   [S39].
4. Wait by webhook (`dubbing_project_ready`, `dubbing_project_failed`,
   `dubbing_language_completed` with download URLs,
   `dubbing_language_failed`); delivery is best effort and can repeat,
   so handle events idempotently [S38][S39]. Polling is the fallback.
5. Also listed: list, get and delete projects, list, get and delete
   language targets, source and target transcript endpoints, and
   regenerate target [S47].

## Languages

90+ languages; v2 accepts a region tag only where a dialect is listed. Arabic
has one dialect tag, `ar-EG`; English `en-AU`, `en-CA`, `en-GB`, `en-US`; Hindi
`hi` and Urdu `ur` are listed [S44]. No Gulf dialect tag exists: Arabic dubbing
is `ar` (`ar-EG` only if the client asks for Egyptian), and the attested-usage
voice step decides whether it suits a UAE audience [S44][judgment].

## Limits and behaviour

- Up to 32 unique speakers, overlap detected [S44].
- App upload: 1 GB and 180 minutes; API: 3 GB a file [S44].
- Concurrency: 3 dubbing jobs on every self-serve plan, 10 on
  Enterprise, counted per model and per workspace; the error is
  `too_many_concurrent_requests` [S44].
- Output video is a preview, usually 1080p, audio at most stereo; for
  production, download the dubbed audio and lay it under the original
  video [S44].
- Cloning strength (v2, app): 0 to 10, default 7; higher keeps more of
  the original voice and accent but can sound less natural [S44].
- Watermark: Dubbing v2 has no toggle; free-tier dubs are watermarked,
  paid are not; the watermark discount existed on v1 only [S44].
- Failed v2 jobs are not charged; stuck jobs are cancelled and resubmitted
  [S44].
- Realtime dubbing is not available [S44].

## Price

Dubbing v2 USD 2.20 a minute per target language, billed per source
minute per target language: ten minutes into three languages is 30
minutes. Dubbing v1 automatic USD 0.33 a minute with a watermark, 0.50
without; Dubbing Studio USD 0.50 and legacy [S11].

## When to use it

- A finished ad or explainer needs the same voices in another language: yes,
  with consent for every cloned voice and the attested-usage check [S14].
- A voice-over made here only needs another language: re-generate from a
  translated script instead; it is cheaper and gives script control
  [judgment].
- Not for broadcast masters: use the audio, not the video [S44].
- The UAE relevance: Arabic, Hindi, Urdu and English versions of one spot, each
  put through the attested-usage check (see
  [arabic-and-gulf.md](arabic-and-gulf.md)).

## Traps

- Starting a v2 project to "try" a language: creation prepays at
  least one language before any output exists; scope languages first.
- Expecting to fix a mistranslated line through the API: transcript
  editing and regeneration are Enterprise only; on a plan it is a new
  paid language run, or a re-generated voice-over from a corrected
  script.
- Handing the preview video to a client as the master: it is a 1080p
  preview with at most stereo sound; lay the dubbed audio under the
  original video.
- Treating `ar-EG` as Gulf Arabic: it is the only Arabic dialect tag;
  decide by the Gulf reader panel, not by the tag.
- Raising cloning strength to 9 or 10 for "the same voice": more of
  the original accent and less natural delivery; 7 is the default.
- A webhook handled twice: delivery is best effort and can repeat;
  key events by project and language.

## Choosing

- One 30-second spot into Hindi and Urdu with the same actors: dub,
  after consent for each cloned voice, then a transcript check per
  language (cost is minutes times languages).
- One voice-over made here, needing English and Arabic: re-generate
  from two scripts; dubbing adds a transcription and a cost for no
  gain.
- A 90-minute interview in three languages: split by language and
  check the 3-concurrent-job limit; ask the owner before the spend.
- A film that needs line-by-line control: not this tool on a plan;
  Enterprise only; on a plan, re-generate from a corrected script.
- Free tier: watermarked; never for client work.
