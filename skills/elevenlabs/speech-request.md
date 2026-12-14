# The speech request

Verified: 2026-12-14

`POST /v1/text-to-speech/{voice_id}` returns audio bytes [S2]. The key
travels in the `xi-api-key` header (the adapter does this; no key
appears in this pack).

## Path and query

- `voice_id` (required): an id from the account's voice list. A voice
  that is not the caller's gives `voice_not_found` or
  `voice_access_denied` [S9].
- `output_format` (default `mp3_44100_128`): codec_rate_bitrate. Allowed
  today: mp3 at 22,050/24,000/44,100 Hz with 32 to 192 kbps; opus at
  48 kHz, 32 to 192 kbps; pcm and wav from 8,000 to 48,000 Hz; `ulaw_8000`
  and `alaw_8000` [S2]. mp3 at 192 kbps needs Creator or above; pcm and
  wav at 44.1 kHz need Pro or above [S2].
- `enable_logging` (default `true`): `false` is zero-retention mode,
  enterprise only; it also switches off history and request stitching
  [S2].
- `optimize_streaming_latency`: deprecated; do not set it [S2].

## Body

- `text` (required): what is said. One request holds up to the model's
  limit (see [models-and-limits.md](models-and-limits.md)); an over-long
  text gives `text_too_long` [S9].
- `model_id`: always name it. The page default is
  `eleven_multilingual_v2` [S2].
- `language_code`: ISO 639-1, or ISO 639-3 where no two-letter code
  exists. It enforces the language and the number reading. A model that
  does not support the code ignores it, and the page says the parameter
  is not supported on the Multilingual v2 models [S2][S1].
- `voice_settings`: overrides the stored settings for this request only.
  Fields in [voice-settings.md](voice-settings.md) [S2].
- `pronunciation_dictionary_locators`: up to 3, applied in order; each
  is `pronunciation_dictionary_id` and an optional `version_id` (latest
  when absent) [S2]. See
  [normalisation-and-pronunciation.md](normalisation-and-pronunciation.md).
- `seed`: integer 0 to 4,294,967,295. Best effort at the same output for
  the same text, settings and seed; determinism is not guaranteed [S2].
- `previous_text`, `next_text`: neighbouring text that steers the
  prosody of this clip [S2].
- `previous_request_ids`, `next_request_ids`: up to 3 ids of earlier or
  later generations. Best results come from the same model across the
  clips. If both text and ids are sent, the text is ignored [S2].
- `apply_text_normalization`: `auto` (default), `on`, `off` [S2].
- `use_pvc_as_ivc`: use the instant version of a professional voice; may
  raise expressiveness and cut latency [S2].
- `audio_effects`: filter preset, distance 0 to 1, reverb environment,
  background noise bed, `send_level` 0 to 1, `pan` -1 to 1. Reverb and a
  non-zero pan make stereo, and are refused (400) for ulaw, alaw and pcm
  outputs. Effects do not change the price [S2]. Ids come from
  `GET /v1/audio-effects/catalog` [S2].
- `apply_language_text_normalization`: deprecated, Japanese only [S2].

## What the answer is

A 200 returns the audio file. A 422 returns `detail` with the invalid
field in `loc` [S2]. Other statuses carry `detail` with `type`, `code`,
`message`, `request_id` and `param`; keep the `request_id` in every log
line, because support asks for it [S9].

The pages state no billed figure in the answer; cost is therefore taken
from the price table, not from the response [S11][S2].

## Splitting a long script

1. Cut at sentence ends, never inside a number or a name, into pieces
   under the model's limit; keep each piece near 500 to 1,500 characters
   [judgment] so a re-take is cheap.
2. Pass `previous_text` and `next_text` for each piece so the join keeps
   its rhythm [S2].
3. Generate with one voice, one model and settings that do not change
   between pieces; vary only `seed` when re-taking.
4. For a re-take of a middle piece, pass the neighbours' request ids as
   `previous_request_ids` and `next_request_ids` [S2].
5. Join with a 150 to 300 ms overlap crossfade [judgment] and compare
   loudness across joins; a jump of more than 1 LU between pieces means
   a re-take [judgment].

## Streaming and timestamps

The index lists a streaming endpoint (chunked transfer) and a
WebSocket for real-time use [S3][S1]. Marketing files are made whole,
not streamed. If character-level timing is needed for captions, use
forced alignment on the finished file, see
[transcription-and-alignment.md](transcription-and-alignment.md).

## Checks before a paid call

- The model id is named and offered by the adapter.
- Characters counted after normalisation and tag insertion; tags count
  as characters [judgment: the pages do not say, so count them].
- The voice is permitted for this client (see
  [terms-and-rights.md](terms-and-rights.md)).
- The line has been read aloud by the agent as a person would say it:
  numbers spelled, names marked, no stage directions left as speech.

## Choosing

- Captions for a spot made here: `.../with-timestamps` returns
  `alignment` (per character of the original text) and
  `normalized_alignment` (of the normalised text) with the audio, so
  no second pass; use forced alignment only on audio made elsewhere
  [S14617].
- One call or pieces: one call when the script is under the model's
  limit and a re-take of the whole costs less than the stitching;
  pieces of 500 to 1,500 characters when a client will revise by
  paragraph.
- Neighbour text or request ids: `previous_text` and `next_text` when
  the pieces are made in one sitting; request ids when re-taking a
  middle piece after the neighbours are approved. If both are sent the
  text is ignored, so send one kind per call.
- Seed: fix it for any A/B between settings; change it only to get
  alternatives, never to chase determinism.
- Format: mp3 44.1 kHz 128 kbps for social and web; wav or pcm only
  for an edit that will be re-encoded (Pro tier); `ulaw_8000` only for
  telephony.
- Not suited: streaming, which is for live callers.

## Traps

- Naming no `model_id`: the default is Multilingual v2, which lacks
  tags and `language_code`.
- Sending `previous_request_ids` from a different model: continuity
  suffers; keep one model across clips.
- Logging the key or the voice id with a client name: keep ids and
  request ids, never the name.
