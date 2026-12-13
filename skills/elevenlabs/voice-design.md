# Voice design and remix

Verified: 2026-12-10

Voice Design makes a new voice from a written description. It is a provider-app
tool: choose by the automated listening check, then record the id (see
[voices.md](voices.md)). The adapter does not call it.

## Design: `POST /v1/text-to-voice/design`

Returns a list of previews, each with a `generated_voice_id` and a base64
mp3 sample [S41].

- `voice_description` (required): the description.
- `model_id`: `eleven_multilingual_ttv_v2` (default) or `eleven_ttv_v3`
  [S41].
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
- `reference_audio_base64` and `prompt_strength`: only with
  `eleven_ttv_v3`; 0 is almost no prompt influence, 1 almost no
  reference influence [S41].
- `remixing_session_id`, `remixing_session_iteration_id`: group
  previews in one session [S41].

## Remix: `POST /v1/text-to-voice/{voice_id}/remix`

Same preview result, driven by a description of the changes to an
existing voice. `guidance_scale` defaults to 2 here, not 5 [S42].

## From preview to voice

A chosen preview becomes a voice with `POST /v1/text-to-voice` using its
`generated_voice_id` [S41][S42]. The parameters of that call were not
read [unverified].

## Use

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
