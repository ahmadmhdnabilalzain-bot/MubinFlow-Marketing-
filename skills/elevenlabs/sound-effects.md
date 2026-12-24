# Sound effects

Verified: 2026-12-14 (reference re-read)

`POST /v1/sound-generation` turns text into a sound effect, an ambience
or a short musical element [S7].

## Parameters

- `text` (required): the description.
- `model_id`: `eleven_text_to_sound_v3` or `eleven_text_to_sound_v2`; the
  default is v2, deprecated and removed 2027-03-01. Name v3 [S7][S6].
- `duration_seconds`: 0.5 to 30 on the API reference (the overview says
  0.1; keep 0.5). If unset, the model guesses a length [S7][S6].
- `loop` (default `false`): a smooth loop. The overview describes
  looping for effects "longer than 30 seconds" by repeating a 30-second
  clip; the v3 models page says set `loop` to `true` for smooth
  looping [S6][S1].
- `prompt_influence` (0 to 1, default 0.3): higher follows the prompt
  more literally and varies less [S7].
- Query `output_format` (default `mp3_44100_128`) as in speech; the
  overview says mp3 for all effects and 48 kHz wav for non-looping ones
  [S7][S6].

Cost: the overview states 40 credits a second when a duration is set
[S6]; the pricing page lists USD 0.12 a minute [S11]. Both are the same
basis only if a credit price is known; use the dollar figure for
budgets and count whole minutes [S11][judgment].

Concurrency: Free 4, Starter 4, Creator 6, Pro 6, Scale 8, Business 8
[S1].

## What v3 does better

Follows several instructions in one prompt, handles prompts with music
or vocals, sounds more natural, and clips less on gongs, chimes and
whistles. Results vary by prompt, so compare on your own prompts before
switching [S1][S6].

## Prompting

Describe action, setting and atmosphere, not a category: "Rain against a
window in a quiet apartment" beats "rain" [S6]. Patterns that work on
the pages:

- Simple: "Glass shattering on concrete".
- Sequence: "Footsteps on gravel, then a metallic door opens".
- Musical: "90s hip-hop drum loop, 90 BPM"; "Atmospheric synth pad with
  subtle modulation". Either one is generated music: no client piece
  carries it before the music plan is in place [judgment].
- Wording matters: "a couple arguing in French" worked better than
  "fighting"; an exact repeat count ("triangle hit 4 times") is not
  always followed [S6].
- Terms that help: impact, whoosh, ambience, one-shot, loop, stem, braam,
  glitch, drone [S6].

## Recipes for marketing pieces

1. Product whoosh for a logo reveal: "Short airy whoosh rising into a
   soft glass tick", 1.0 s, no loop [judgment].
2. Café ambience under a voice-over: "Quiet specialty coffee shop, low
   chatter, espresso machine hiss, ceramic cups", 20 s, `loop: true`,
   lowered 18 to 24 dB under speech in the mix (an ambience level, not the
   music rule of 12 to 18 dB) [judgment].
3. UI tap for an app demo: "Single crisp soft tap on glass screen", 0.5
   s [judgment].
4. Arrival chime for a lift or door: "Gentle two-note chime, warm,
   no reverb tail", 1.5 s [judgment].

Make one take from a precise prompt; a second only for a named cause,
such as masking speech [judgment].

## Checks

- Duration within 10 per cent of the request; otherwise discard [judgment].
- Peak below -1 dBFS and no clipping on bright sounds [judgment].
- A loop: place the clip back to back and measure the seam; a click or
  level step means a re-take or a short crossfade [judgment].
- No unexpected voice or music in an effect that should be plain.
- The sound pages state no AI marking or watermark; assume none and
  label by the client's policy [S6][judgment].

## Failure modes

- Prompt too broad ("explosion"): vague tail and mid-heavy sound;
  rewrite with setting and distance.
- Exact counts ignored: generate single hits and place them in the edit.
- Looping 30 s clip repeats an obvious event: remove sparse events from
  the prompt ("steady", "constant").
- `enable_logging: false` (zero retention) is enterprise only, as on
  the speech route; the reference lists regional servers (US, EU,
  India, Singapore) and none in the UAE [S14616].
- `prompt_influence` high to force a literal result also removes
  variety. The adapter does not set it, and a step takes two attempts at
  most, so put the variety in the wording of the prompt.

## Choosing

- A sound that must repeat in a loop (a café bed): `loop: true` and a
  steady prompt; test the seam. For a bed longer than 30 s, loop it in
  the edit instead of asking for more.
- A one-shot with timing against picture (a tap, a whoosh): fix
  `duration_seconds` to the frame count and place it in the edit;
  never rely on the guessed length.
- Music or vocals inside the effect: v3 (it follows several
  instructions); otherwise v2 is deprecated and goes on 2027-03-01, so
  name v3 from now on.
- A real recorded foley on hand: use it; generated sound is for what
  the client cannot record, not a swap for a library the agency
  already holds.
- Counted events ("four hits"): generate single hits and place them.
- A melody or a jingle: not this route; see
  [music craft](music-craft.md) and the music API.
