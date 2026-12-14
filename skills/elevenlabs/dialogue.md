# Dialogue

Verified: 2026-12-14

Use when two or more voices speak in one file: a customer and an
advisor, a host and a guest, an overheard conversation.

## The endpoint

`POST /v1/text-to-dialogue` takes a list of `inputs`, each a `text` and a
`voice_id`, and returns one audio file [S15]. It sits beside the plain
speech route; Eleven v4 is available through it [S1].

- `inputs` (required): at most 10 unique voice ids. For reliable
  generation, keep the total text at or below 2,000 characters a
  request; longer requests can end early when streamed, or fail
  validation [S15].
- `model_id`: the page default is `eleven_v3` [S15]. Name `eleven_v4`
  when v4 is wanted [S1].
- `language_code`, `seed` (0 to 4,294,967,295), `apply_text_normalization`
  (`auto`, `on`, `off`), `pronunciation_dictionary_locators` (up to 3) as
  in speech [S15].
- `settings`: `stability` (default 0.5), `similarity` (default 0.75),
  `clone_strength` (0 to 1, professional clones tuned for v4) [S15].
- `previous_text`, `future_text`: at most 100 characters each; not every
  model supports them [S15].
- `previous_request_ids`, `next_request_ids`: up to 3 each; not every
  model supports them [S15].
- `audio_effects`, `output_format`, `enable_logging`: as in speech [S15].

Concurrency: HTTP dialogue calls count in the plan's normal concurrency
while audio is generated; open dialogue WebSockets hold a separate
session pool (Free 14, Starter 21, Creator 35, Pro 70, Scale and
Business 105) and are refused with `too_many_concurrent_requests` when
the pool is full [S1].

## Writing a dialogue script

1. Give each speaker a distinct voice that differs in pitch or pace; two
   similar voices blur on a phone speaker [judgment].
2. Open each line with a tag that sets the state: `[curious] Who is
   there?` [S15][S8].
3. Keep lines short; one idea per line; no line over 200 characters
   [judgment].
4. Overlaps and interruptions: write the interruption as a cut-off line
   ending in an em dash, and the reply as the next input; the page's
   multi-speaker examples show overlap this way [S8].
5. Count the characters of every input together. Over 2,000: split into
   scenes of whole exchanges, and join with a short room tone [S15].
6. Listen for two failure modes: a line delivered in the wrong voice's
   manner, and a pause that is too long between inputs. Fix the first by
   re-taking; the second by trimming in the edit [judgment].

## Settings the reference adds (read 2026-12-14)

From the vendor's reference [S14608]:

- `clone_strength`: the vendor recommends 0 for most uses and 0.5 as
  the fall-back if a professional clone drifts; it applies only to
  professional clones tuned for v4. A stock voice ignores it.
- Splitting a long scene: `previous_request_ids` puts the closest
  take last; `next_request_ids` puts the closest first. To re-take a
  middle exchange, pass the take before and the take after, up to 3
  each, so the join keeps its pace.
- `audio_effects` cost nothing extra. A reverb with `send_level`
  above 0, or any non-zero `pan`, makes stereo, and the call is
  refused with 400 for `ulaw_*`, `alaw_*` and `pcm_*` formats; pick
  mp3 or wav for those. An unknown effect id returns 404 naming the
  field. The catalogue is `GET /v1/audio-effects/catalog`.
- Reverb adds a tail of up to several seconds after the last word:
  trim the file, or the loop point of a video will drift.
- `output_format`: mp3 at 192 kbps needs Creator or above; PCM and
  WAV at 44.1 kHz need Pro or above.
- `enable_logging: false` (zero retention) is enterprise only; do not
  send it on the agency's plan and expect it to work.
- `language_code` is ignored for a model that does not support it,
  and is not supported on multilingual v2.

## Choosing

- A two-person phone-call ad of 20 seconds: one dialogue call, with
  the `phone` filter preset instead of an edit pass.
- A six-minute staged conversation: separate scenes of whole
  exchanges with request-id stitching; one call past 2,000
  characters ends early.
- Two speakers where one must be a cloned client voice: speech calls
  per voice, assembled, so consent per voice is recorded one by one
  ([terms and rights](terms-and-rights.md)).
- A narrator with one quoted line: plain speech with a second voice
  for the quote, not dialogue.

## When not to use it

- One narrator: plain speech is cheaper to control.
- A phone call with live callers: an agent product, not this pack.
- More than 10 voices or over 2,000 characters in one scene: build the
  scene from separate speech calls and assemble.

Cost is the same per character as speech on the same model [S11]; the
page states no extra fee for dialogue [S11].
