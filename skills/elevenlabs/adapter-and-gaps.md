# The product's adapter

Verified: 2026-12-14 (against `packages/media-gen`)

The product calls ElevenLabs only through `packages/media-gen`: three
adapters (`eleven-voice.ts`, `eleven-music.ts`, `eleven-sound.ts`), one
shared poster (`eleven-common.ts`), model data (`eleven-models.ts`) and
a price table (`prices-eleven.ts`). It sends the key in the `xi-api-key`
header and never shows it. No relay address or key is written here.

## What it does today

Speech (`kind: voice`):
- Models offered: `eleven_v4`. `eleven_v4_turbo` is recognised but
  refused until its request limit is found on a page. Multilingual v2 is
  refused because `language_code` is not supported on it.
- Request: `POST /v1/text-to-speech/{voice}?output_format=mp3_44100_128`
  with `text`, `model_id`, `language_code` (`en`, `ar`, `hi` or `ur`)
  and, if set, `seed`.
- Refuses: any format but mp3; a missing voice; a language other than
  English, Arabic, Hindi or Urdu; the form `gulf`; text over 10,000
  characters.
- Estimate: characters times USD 0.00008.

Music (`kind: music`):
- Models: `music_v2_5`, `music_v2`; `music_v1` is refused (removed
  2027-01-31).
- Request: `POST /v1/music?output_format=mp3_48000_192` with `prompt`,
  `music_length_ms`, `model_id`, `force_instrumental` and
  `sign_with_c2pa: true`.
- Refuses: a format other than mp3; no length; under 3 or over 300
  seconds; a `seed` (not allowed with a prompt).
- Estimate: USD 0.15 per whole minute, rounded up.

Sound (`kind: sound`):
- Model: `eleven_text_to_sound_v3`; v2 refused (removed 2027-03-01).
- Request: `POST /v1/sound-generation?output_format=mp3_44100_128` with
  `text`, `duration_seconds`, `model_id` and `loop` when asked.
- Refuses: not mp3; no length; outside 0.5 to 30 seconds; a seed.
- Estimate: a flat USD 0.12 a call, whatever the length.

Shared behaviour: a 401 or 403 is reported as a key problem, naming the
secret and not its value; any other non-2xx is reported as the status
plus `code: message` with the key scrubbed; a 2xx that is not audio is a
refusal; an empty body after a 2xx is reported as charged; an exception
with no answer is reported as "charge unknown". There is no retry on
any failure by design, because a retry may double the charge. Cost is by
table, never from the response.

## What it also does (code read 2026-12-14)

The code in `packages/media-gen/src` moved on after the first reading
of this file. Read that day, it holds besides the three adapters above:

- `eleven-settings.ts`: voice settings (stability, similarity boost,
  style, speed, speaker boost, clone strength), checked against the
  ranges the pages give and refused when outside them.
- `eleven-pron.ts`: pronunciation dictionaries made from rules, and
  rules added to one; a rule is an alias or an IPA phoneme rule. An
  alias is the safe rule for a name, as the file's own note says.
- `eleven-long.ts` and `eleven-join.ts`: a long text split at sentence
  ends, each part asked with the earlier parts' request ids (at most
  3) and the next text, then joined without clicks: wav and pcm get a
  short fade at each seam, mp3 parts are cut at frame edges; opus,
  mu-law and a-law parts are refused for joining.
- `eleven-formats.ts`: output formats by deliverable (social mp3,
  wav 44.1 or 48 kHz for a master or a picture editor), refused when
  the plan tier does not allow them (mp3 192 kbps needs Creator, pcm
  and wav at 44.1 kHz need Pro).
- `eleven-convert.ts`: voice isolation and the voice changer, from a
  file by reference; the length in seconds is asked for because the
  price is per minute.
- `eleven-dub.ts`: dubbing in three calls (create, poll, fetch), v1 or
  v2, one language a call, the minimum charge of one language in the
  estimate; the output is a signed lossless audio file and subtitles.
- `stt-scribe.ts`: speech to text with `scribe_v3`, word times and
  speaker labels; `ar` is asked and no Gulf form exists.
- `route-eleven.ts`: the router's checks (price table age, client
  leave, key from Secrets, estimate held to the caller's cap).

## What it cannot do yet

Speech: no `eleven_v4_turbo` (its request limit is not found), no
`eleven_v3`, Flash or Multilingual v2; no Gulf-form selection; no
language but `en`, `ar`, `hi` and `ur`; no `apply_text_normalization`
and no `audio_effects`; no character timing from `with-timestamps`.

Not called at all: the dialogue endpoint, voice design and remix, voice
cloning, forced alignment, Studio and agents, and sound `prompt_influence`.

Music: no composition plan, no finetune id, no audio reference, no
inpainting, no wav or other formats, no tracks over 300 seconds, and no
`prompt` plus `seed`. Sound: no wav, no seeds.

Cost is by table, never from the response. Request ids from errors are
carried in the error text, not as fields.

## How to plan around the gaps

1. Anything the adapter refuses is an explicit change request to the
   product; never route around the adapter by hand-calling the
   platform with a key.
2. Need dialogue, audio effects or text normalisation control:
   record the need as a gap and use script edits (spelling, tags,
   punctuation) in the meantime; see the prompting and normalisation
   files. Settings, dictionaries and stitching exist in the code now:
   use them through the router, never by hand.
3. Need Gulf Arabic: the adapter refuses form `gulf`; deliver `ar` (standard
   form) and put it through the attested-usage voice step before release (see
   [arabic-and-gulf.md](arabic-and-gulf.md)).
4. A music track beyond 300 seconds or a stem: not possible; build from
   several tracks.
5. Voices: the adapter takes a voice id the provider gave; the agent
   cannot list or audition voices. The client names the voice id (their
   brand voice or a shortlisted one); the agent does not pick by ear.
6. Price drift: `prices-eleven.ts` was read on 2026-12-06; the pack's
   figures are from 2026-12-10. If they differ, report the delta.

## Wiring a new feature (for the change request)

A request for a new capability names: the endpoint and page, the fields
needed, the refusal rules, the price row and how cost is known, and one
test with a mocked HTTP answer. The adapters keep every model name and
its page as data in `eleven-models.ts`.

## Choosing

- A capability the code holds (settings, dictionaries, long text,
  isolation, changer, dubbing, Scribe): run it through the router; the
  router holds the price check and the cap.
- A capability the code lacks (dialogue, design, effects): a change
  request with the page, the fields, the refusals, the price row and a
  mocked test; meanwhile the nearest script edit.
- A price that differs from the pack's: report the delta; the table
  (`prices-eleven.ts`, read 2026-12-06) is the one the router uses.
- Not suited: hand-calling the platform with a key to get round a
  refusal; a refusal is a rule the owner can change, not a bug.

## Traps

- Planning around a feature the adapter does not call; check "What it
  cannot do yet" before promising it to a client.
- Assuming the adapter lists or creates voices; it takes an id only.
- Changing the adapter for one client job; that is a change request,
  not a workaround.
- Reading a code observation as a vendor fact; the vendor's own page
  decides what the service allows.
