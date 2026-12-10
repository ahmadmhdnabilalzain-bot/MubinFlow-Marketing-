# Music: the API

Verified: 2026-12-10

`POST /v1/music` composes a song from a prompt or a composition plan
and returns audio [S5].

## Models

`music_v2_5` (newest), `music_v2`, `music_v1`. The API default is
`music_v1`, which is deprecated and removed on 2027-01-31; name the
model every time [S5][S1]. v2 and v2.5 share workflows: composition
plans, audio reference and inpainting [S4][S1].

## Body fields

- `prompt`: plain text. Cannot be used with `composition_plan` [S5].
- `composition_plan`: structured plan. Cannot be used with `prompt` [S5].
- `music_length_ms`: only with `prompt`. The reference allows 3,000 to
  600,000 ms; the overview and pricing say 5 minutes maximum; the plan
  guide says 10 minutes. If omitted the model chooses a length
  [S5][S4][S11][S30]. Plan to 300,000 ms.
- `model_id`: `music_v1`, `music_v2`, `music_v2_5` [S5].
- `seed`: cannot be combined with `prompt`; reproducibility is not
  guaranteed and may change across system updates [S5].
- `force_instrumental` (default `false`): guarantees no vocals; works
  only with `prompt` [S5]. Without it, most prompts get lyrics [S20].
- `finetune_id`: a trained finetune (cost USD 1.50 each) [S5][S11].
- `respect_sections_durations` (default `true`): only `music_v1`; v2 and
  v2.5 always enforce section lengths [S5].
- `store_for_inpainting` (default `false`): keep the song so sections
  can be reused [S5].
- `sign_with_c2pa` (default `false`): signs the file with C2PA; mp3 only
  [S5]. ElevenLabs says it may mark output but does not warrant any
  watermark, and its marking does not satisfy a client's disclosure
  duty [S12].
- Query `output_format` (default `auto`): `mp3_48000_192` for v2 models,
  `mp3_44100_128` for v1. Also mp3 at 48 kHz up to 320 kbps, pcm, opus,
  ulaw, alaw [S5]. High-quality downloads (lossless wav or 192 kbps mp3)
  are for Pro and above in the app terms [S12].
- Query `enable_logging`: `false` is zero retention, enterprise only [S5].

## Detailed response

`POST /v1/music/detailed` takes the same body plus `with_timestamps`
(word times) and `with_waveform_visual`, and answers with a
multipart/mixed message of JSON metadata and the audio [S26]. Use it
when lyrics must be timed to picture.

## Composition plans (v2 and v2.5)

A plan holds `chunks`. Each chunk is either a generation chunk or an
audio-reference chunk [S5].

Generation chunk:
- `text`: an optional section name in square brackets (`[Verse 1]`),
  lyric lines, and inline directions in curly braces (`{scratching}`).
  At most 30 lines of 200 characters; section name 1 to 100 characters.
- `duration_ms`: 3,000 to 120,000 per chunk.
- `positive_styles`: English phrases. The first chunk's styles set the
  genre and tone; later chunks add nuance or change direction. Aim for
  six or seven styles in early chunks. A generic line such as "great
  production quality" is a safe addition.
- `negative_styles`: optional; leave empty unless a style must be
  avoided.
- `context_adherence`: `low`, `medium`, `high` (default `high`); how
  closely a chunk follows its neighbours.
- `conditioning_ref` and `condition_strength` (`low`, `medium`, `high`,
  `xhigh`): condition on a stretch of an earlier song. The first chunk
  matters most [S5].

Audio-reference chunk: a `song_id` (found in the response headers when a
song is generated) and a `range` in ms [S5].

Limits from the plan guide [S30]: up to 30 chunks; total 3 seconds to
10 minutes; each chunk 3 to 120 seconds; up to 50 positive and 50
negative styles a chunk. Styles must be in English; lyrics can be in
any language. Phonetic sounds go in parentheses: `(ooh)`. Short inline
cues go in curly braces: `{guitar solo}`. A vocal style for the whole
chunk belongs in `positive_styles`, not in brackets inside the text.
Copyrighted content in styles returns a `bad_composition_plan` error
with a suggested alternative [S30]. Generate a first plan from a prompt
with the plan endpoint (`POST /v1/music/plan`), edit it, then compose
[S30][S29].

A `music_v1` plan is a different shape (global positive and negative
styles and sections) and errors on other models [S5]. Never mix shapes.

## Other music endpoints

The retention page lists: `POST /v1/music/stream`, `/v1/music/detailed`
and its stream, `/v1/music/plan`, `/v1/music/stem-separation`,
`/v1/music/video-to-music`, `/v1/music/upload` and the finetunes
endpoints [S29]. Their parameters were not read for this pack
[unverified]. In zero-retention mode, `store_for_inpainting=true` is
rejected, and upload and finetunes are not eligible [S29].

## Audio reference, finetunes, inpainting

- Audio Reference: upload about 30 seconds in the app; paid plans only;
  copyright-screened; guides sound, mood, instruments and production,
  but is not a remix or genre-transfer tool [S4].
- Finetunes: trained on non-copyrighted tracks the user owns; ready in
  about 5 to 10 minutes; used inside ElevenCreative per the overview.
  Curated finetunes include "Arabic Groove" [S4].
- Inpainting: regenerate one section; improved in v2 [S4].

## Limits and quotas

- Concurrency: Free 0, Starter 2, Creator 2, Pro 2, Scale 5, Business 5
  [S1].
- Monthly generation: 11, 17, 62, 304, 1,100, 4,800 minutes for Free to
  Business [S12].
- API access: not on Free [S12]. The API is for paid subscribers [S4].
- Price USD 0.15 a minute [S11]. Whether a part minute is rounded up is
  not stated: the adapter assumes yes; measure on the first paid track.

## Failure modes

- A prompt naming an artist, song, album, publisher or label breaks the
  terms [S12]; see [terms-and-rights.md](terms-and-rights.md).
- `seed` with `prompt`: refused; drop the seed [S5].
- Plan shape for the wrong model: error; rebuild the plan [S5].
- `force_instrumental` with a plan: not allowed [S5].
- A track longer than the client needs: set a length, because an
  unspecified length is the model's choice and the price follows it.
