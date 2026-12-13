# Watching and hearing film

Verified: 2026-12-10. Pages: [S4][S11][S3][S9][S17].

## What a Gemini 4 model can read

Video and audio together in one call, with sound, speech and on-screen
text; answers can cite times as `MM:SS` [S4]. All three of Carbon, Neon
and Hydrogen take text, image, audio, video and documents and return
text, with a 1,048,576-token window (`platform-map.md`) [S9][S2].

## How a film is read

- Static mode (default): frames at 1 per second, audio at 1 kbps single
  channel, a timestamp every second [S4]. Fast action can lose detail
  at that rate [S4].
- Tokens a second: about 100 at default (low) resolution, about 300 at
  high, so about 6,000 or 18,000 for a 60 s film [S4][S23]. The per-frame
  parts disagree: the video page says 66 (low) or 258 a frame; the
  media-resolution page says 70 (low and medium alike) and 280 (high);
  the tokens page also states 263 a second and audio 32 a second, the
  media page 25 [S4][S11][S23]. The per-second totals agree on all
  pages, so plan with 100 and 300 and bill from the answer's `usage`,
  never from a table [judgment].
- Length: a 1M-window model reads up to about 3 hours at low resolution
  or 1 hour at high [S4].
- Formats: mp4, mpeg, mov, avi, x-flv, mpg, webm, wmv, 3gpp [S4].
- Place the text prompt after a single video part [S4].

## Settings that change what the viewer can see

- `processing` on the video part:
  - `{"type":"static","fps":0.5 to 24}`: more frames for fast action,
    fewer for talk; tokens are billed for the clipped interval and
    chosen layers only [S4].
  - `start_offset`, `end_offset` as `"420s"` strings; an end past the
    film clamps; a start past it is 400 INVALID_ARGUMENT [S4].
  - `content_layers`: `frames`, `audio`, `transcript`, any mix [S4].
  - `"agentic"`: the model explores the timeline; up to 88 percent
    fewer tokens on long films, slower and costlier on films under
    five minutes [S4]. Marketing films are short: stay static
    [judgment].
- `resolution` on the part (`low`, `medium`, `high`, `ultra_high` for
  images): `high` for text-heavy frames (prices, disclaimers, legal
  text), `low` otherwise [S11].
- `media_resolution` and `processing` are independent [S4][S11].

## Choosing the setting for a job [judgment]

- Whole-film review of a 15 to 60 s ad: static, 1 fps, default
  resolution, both layers. Cost is cents.
- Check small print or a phone number: clip 3 to 5 s around it, `high`
  resolution, 2 fps.
- Check a fast cut, a transition or a jump: clip the 2 s around it at
  8 to 24 fps. At 1 fps the viewer cannot see a double frame, a flash
  or a judder; measure those with ffmpeg and say so (`omni-faults.md`).
- Check what is said: layer `transcript` first, then frames where the
  words matter [S4].
- Long raw rushes (10 minutes or more): agentic, background execution
  [S4].

## What the viewer cannot tell you

- Frame rate, judder, strobing and flicker at 1 fps; use computed
  measures. Flashing safety is a measured test, never a viewer
  opinion.
- Loudness in LUFS and true peak; measure.
- Whether a face or voice is a real person or synthetic; the
  documentation names SynthID detection but the pages read give no
  detector call; the check is in Google's portal or the Gemini app
  and process records stay the proof (`synthid.md`) [S1][S43].
- Truth of claims in the film (a price, a regulation): the viewer reads
  what is on screen, it does not check it.
- Arabic speech and lettering accuracy at the standard of an Arabic
  editor (`arabic-and-gulf.md`).

## Thinking on Gemini 4

- Default thinking level: Hydrogen and Neon `high`; Carbon `medium`.
  Levels: Carbon low, medium, high; Neon and Hydrogen low, medium, high,
  xhigh. `minimal` is not supported on Gemini 4 [S26][S29].
- Thinking tokens are billed and share `max_output_tokens`. If the model
  reaches the limit while thinking it stops with status `incomplete` and
  an empty or cut answer, still billed [S26].
- For viewing, start at `medium`, set `max_output_tokens` to at least
  16,384 and test; the platform advises evaluating at 65,536 so a
  limit never cuts answers, then lowering [S26][S29][judgment].

For films over 5 minutes, audio-only jobs and cost sums per hour, read
`long-media.md`; for the cost and limits of thinking, read
`thinking-and-output.md`.

## Cost control

- One viewing answers every question: ask them all in one call.
- Implicit caching needs a prefix of at least 4,096 tokens on Gemini 4
  and gives 95 percent off cached input; a 60 s film is about 6,000
  tokens, so put the film first and the questions after, and ask the
  next questions of the same film soon after [S30][judgment].
- Set `max_output_tokens`; thinking tokens bill as output [S3][S17].

## Pitfalls

1. A prompt that tells the model who made the film biases the verdict;
   the product's prompt withholds it on purpose [judgment].
2. A film sent twice is paid twice; the product caches one viewing.
3. Timestamps are `MM:SS`; a film over an hour needs `H:MM:SS`
   [unverified].

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
