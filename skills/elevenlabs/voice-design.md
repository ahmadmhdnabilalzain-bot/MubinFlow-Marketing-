# Voice design and remix

Verified: 2026-12-24

Voice Design makes a new voice from a written description. It is a provider-app
tool: choose by the automated listening check, then record the id (see
[voices.md](voices.md)). The adapter does not call it.

## Design: `POST /v1/text-to-voice/design`

Returns a list of previews, each with a `generated_voice_id` and a base64
mp3 sample [S41].

- `voice_description` (required): the description.
- `model_id`: `eleven_multilingual_ttv_v2` (default), `eleven_ttv_v3`
  or `eleven_ttv_v4`; name `eleven_ttv_v4` for a voice used on v4
  [S17442]. On it `loudness` is not taken (describe it in words) and
  `guidance_scale` runs 2.5 to 7.5 [S17442].
- `text`: 100 to 1,000 characters; or `auto_generate_text` (default
  false) to write a fitting sample [S41].
- `loudness`: -1 to 1, default 0.5; 0 is about -24 LUFS [S41].
- `guidance_scale`: default 5. Low gives the model freedom; high follows
  the prompt closely and can sound artificial or robotic; longer, more
  detailed descriptions are advised [S41].
- `seed`: same seed and inputs give the same voice [S41].
- `should_enhance` (default false): AI expands a short description [S41].
- `quality`: higher is better output but less variety [S41].
- `stream_previews` (default false): return ids only; stream each preview
  from the stream endpoint [S41][S48].
- `reference_audio_base64` and `prompt_strength`: not on
  `eleven_multilingual_ttv_v2`; 0 is almost no prompt influence, 1 almost no
  reference influence [S41].
- `remixing_session_id`, `remixing_session_iteration_id`: group
  previews in one session [S41].

## Remix: `POST /v1/text-to-voice/{voice_id}/remix`

Same preview result, driven by a description of the changes to an
existing voice. `guidance_scale` defaults to 2 here, not 5 [S42].

## From preview to voice

A chosen preview becomes a voice with `POST /v1/text-to-voice` using its
`generated_voice_id` [S41][S42]. Read on 2026-12-14 [S14609]:
`voice_name`, `voice_description` and `generated_voice_id` are
required; `labels` (a string map) is optional metadata and the place
for the client, the job and the date; `played_not_selected_voice_ids`
is a feedback list. The answer is the new voice with `category:
generated`. A preview id is taken from the design or remix answer, or
from the response headers when previews are generated. Until this
call is made the preview is not a voice and cannot be used in a speech
request; save the voice the same day, record its id, and keep the
description and seed with it.
- A design call can return `409`: a generation for that preview is
  already running. Wait and retry once; do not fire a second paid
  design in parallel.

## Use

The adapter cannot make these calls: plan design as a change request, or
ask the client for a voice id they designed in their own account.

1. Write the description as a casting note: age feel, register, accent,
   pace, warmth, setting ("calm Gulf Arabic woman in her thirties,
   unhurried, clear consonants") [judgment].
2. Make the previews in one call at guidance 5, then judge each by automated
   listening (audio-check, captions read-back) and by transcript on the longest
   real line; no extra paid lines.
3. Designed voices work with Eleven v4 but may be less performative than on
   earlier models [S10]. Check on v4 by automated listening and transcript
   before approving.
4. A designed voice has no consent problem, but it must not be built to
   imitate a real person; the policy forbids impersonation [S14].
5. For an accent, judge it by the reader panel (Arabic editor and Gulf reader):
   no page promises a Gulf accent from a description [judgment].

Name the language and regional variant in the first sentence; say
intonation when you mean intonation, since "accent" can shift the
dialect; leave effect words such as reverb or phone out [S17443].

## Traps

- High `guidance_scale` to "lock" the voice: above the default it
  can sound robotic; lengthen the description instead.
- A reference clip of a real person in `reference_audio_base64`: that
  is a clone by another route, with the consent and impersonation
  rules of [terms and rights](terms-and-rights.md). Use only a clip
  the agency or the client has recorded consent for.
- Judging on the short auto-generated sample: judge on the client's
  longest real line, since a voice can hold at 100 characters and
  wobble at 400.

## Choosing

- No consented voice and a brand-new character: Voice Design, with a
  seed recorded; the description is the brief.
- A voice that is nearly right: Remix at its lower default guidance
  of 2, one change at a time, not a fresh design.
- A founder's own voice for their own channel: not design; a clone
  with written consent ([voices](voices.md)).
- A library voice that already fits: use it; design only when
  casting by listening has failed twice.
