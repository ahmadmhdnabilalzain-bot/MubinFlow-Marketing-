# Dialogue

Verified: 2026-12-10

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

## When not to use it

- One narrator: plain speech is cheaper to control.
- A phone call with live callers: an agent product, not this pack.
- More than 10 voices or over 2,000 characters in one scene: build the
  scene from separate speech calls and assemble.

Cost is the same per character as speech on the same model [S11]; the
page states no extra fee for dialogue [S11].
