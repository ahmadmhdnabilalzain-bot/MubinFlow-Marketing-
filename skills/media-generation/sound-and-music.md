# Sound effects and music by request

Verified: 2026-12-14

**No generated music goes into a client piece** until ElevenLabs' Scale
plan is in place; film, TV and radio need its enterprise terms. The
music method here is for tests and for later.

Both come from ElevenLabs. Mixing, ducking and placing them is
editing (video-production pack). Music clearance and platform music
rules: the music file of the video-production pack. Fields:
model-parameters.md. A sound or music track is one piece. Its steps
are fixed in the header before the first call: the generation, and
any section repair or reference-guided call the plan holds
(attempt-budget.md).

## What an agent can and cannot judge

Measured true peak, clipping, loudness, duration and silence at the
ends are measures. Tempo, mood, melody, the feel of a loop and whether
music suits the picture cannot be heard by the agent: the viewer's
report if sure, otherwise a measured check (judging.md). Missing measures:
write "audio not measured" and do not accept.

Level: loudness of a raw generated file is not a gate; it is set in
the edit. The gate on a raw file is clipping and true peak: a file
that clips cannot be repaired by gain, a file that is only too loud
or too quiet can.

## Sound effects

- Model: `eleven_text_to_sound_v3` follows multi-part prompts more
  closely. The API default is still v2, deprecated and ending 1 March
  2027: set `model_id` explicitly [S3][S17622][S17623].
- Fields: `text`; `duration_seconds`, which is guessed from the
  prompt if left unset; `loop` (default false); `prompt_influence`
  (0 to 1, default 0.3: higher follows the prompt more closely and
  varies less) [S3]. Duration range: the capability page says 0.1 to
  30 seconds, the API page says at least 0.5 and at most 30. The
  pages disagree (re-read 14 Dec, unchanged): use the stricter, 0.5 to
  30 seconds. The capability page prices 40 credits a second once a
  length is set and offers WAV at 48 kHz for effects that do not loop
  [S17622]; the API default output is `mp3_44100_128` [S17623].
- Exclusions: no exclusion or negative field exists on the effect
  request in the pages read. State what the sound is, positively.
  [judgment]
- Describe action, setting, atmosphere and performance, not a broad
  category: "rain against a window in a quiet apartment" [S3].
- Sequences: describe the order [S3]. Exact repetition counts are
  not always followed [S3]: ask for one hit and repeat it in the
  edit.
- Length: the shot's length or a little over; never 30 seconds for a
  2-second need. [judgment]
- A complex scene is layered from separate short effects in editing;
  each effect is its own piece. [judgment]

## Music: choose one route

Music has two routes on the compose endpoint; use one per piece
[S38]:

- Prompt route: `prompt`, `music_length_ms`, `model_id`,
  `force_instrumental`. No exclusion or negative field exists on this
  route, and `seed` cannot be used with a prompt. State the sound
  positively.
- Composition-plan route (`music_v2`, `music_v2_5`): chunks of 3 to
  120 seconds with `positive_styles` and an optional `negative_styles`
  list per chunk. Use it only when the brief or the host asks for
  chunked control; `seed` is available there.

Pack default: the prompt route, because the plan is simpler and
needs no exclusion list.

## Music: the prompt route

- `model_id` set to `music_v2_5`. The API default is `music_v1`,
  deprecated and ending 31 January 2027 [S38][S6][S17625][S17624].
- `music_length_ms` 3,000 to 600,000 on the API; the capability page
  says 5 minutes at most [S38][S4][S17625]: ask for the piece's length plus a
  short tail, 300,000 at most.
- `force_instrumental` true guarantees no vocals; it works only with
  `prompt` [S38][S17625].
- A prompt answers five questions: genre, mood, instrumentation,
  tempo, production era [S17626]. Any left open, the model fills with the
  most average choice [S5]. Decide all five.
- Studio words move real levers: "close-mic'd", "bone-dry", "tape
  saturation", "plate reverb" [S5].
- Tempo and key: state "84 BPM" and "in D major"; the model holds
  them precisely enough to layer [S5]. Whether the result feels
  right for the cut: viewer if sure, else a measured check.
- Arrangement: narrate in order, using "just" for silences [S5].
- Under speech: sparse arrangement, no lead melody, steady dynamics,
  a plain intro and a held final chord. Level and ducking are set in
  the edit. [judgment]
- Audio reference: about 30 seconds of client-owned audio guides
  style, copyright-screened, on paid plans, not for genre change
  [S4][S5][S17624][S17626]. A paid
  call; it must be a step in the header.
- Never name an artist or a song (never-in-a-request.md).
- Provenance: `sign_with_c2pa` exists for mp3 [S38]; the policy is in
  never-in-a-request.md.
- Repairing one section by inpainting is a paid step; it counts only
  if the header holds it [S4].

## Loops

Video loops are in video-from-image.md. For music:

1. Pick the BPM, beats per bar (4 in 4/4) and the number of bars.
2. Length in seconds = bars x beats per bar x 60 / BPM. Eight bars at
   96 BPM in 4/4: 8 x 4 x 60 / 96 = 20 seconds; `music_length_ms`
   is 20,000.
3. Ask for a loop: "eight bars, 96 BPM, in A minor, a drum break,
   four bars repeated, no melody" [S5]. A loop prompt is mostly
   exclusion: the way to state it on a route with no exclusion field
   is to describe only what is wanted ("drums only").
4. The edit loops it by repeating the file end to start; the join
   works only if cut on a bar line with no reverb tail. The analysis
   shows silence or a level jump at the ends; whether the beat holds
   is for the viewer if sure, else a measured check. [judgment]
5. A bed that plays once may close with a held chord; a loop does
   not.

Sound-effect loops: set `loop` true, with a duration up to 30
seconds [S3].

## Native sound inside video

Both film models can make native sound. Set the audio flag
explicitly. Switch it off when the
piece has its own voice and music: generated sound under a voice-over
cannot be separated afterwards. [judgment]

## Worked piece: a bed under speech (fictional client Tharwa Advisory)

Brief: a 20-second calm bed under a voice-over, played once. One
piece, one step; worst case two calls.

- Route: prompt. `model_id` `music_v2_5`; `music_length_ms` 20,000;
  `force_instrumental` true.
- Request: "Calm corporate bed. Felt piano and a soft string pad,
  84 BPM, in D major, clean modern production. Start with just the
  piano and add the strings after four bars. Sparse, steady dynamics,
  a simple repeating phrase, ends on a held chord."
- Why it lands: five questions answered, tempo and key set,
  arrangement narrated, written positively (no drums, no lead melody
  or vocals are named; `force_instrumental` carries the vocal rule).
- Judge: duration 20.0 s, clipping and true peak (measures), silence
  at the ends. Tempo, mood and fit under the voice: the viewer if
  sure, else a measured check.

## Failure modes

- Lyrics in a bed: `force_instrumental` left false.
- The deprecated default model left set.
- A seed passed with a prompt.
- A loop cut off the bar line.

## Choosing

- A bed under speech: prompt route, `music_v2_5`, `force_instrumental`
  true, sparse arrangement; the plan route only when the brief asks for
  chunked control or a named change at a time.
- A loop wanted: state bars, BPM and key, then count the length from the
  sum; a loop is mostly the bans, so describe only what is wanted.
- A sound effect for one action: one short hit, repeated in the edit;
  layer separate effects instead of asking for a scene in one call.
- A sound the library can supply: use the library; each generated effect
  is a piece and counts against the ceiling (sound-finish.md).
- Generated sound inside a clip is switched off whenever the piece has
  its own voice or music; two sources cannot be separated later.
- Never name an artist or song; never choose a longer file than the
  slot; never leave the default model set.
