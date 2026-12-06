# Sound effects and music by request

Verified: 2026-12-06

Both come from ElevenLabs. Mixing, ducking and placing them is
editing work (video-production pack); this file covers what to ask
for. Music licensing for platforms: the video-production pack's
music file.

## Sound effects

- Models: `eleven_text_to_sound_v3` follows multi-part prompts more
  closely and handles vocal and musical sounds better. The older
  `eleven_text_to_sound_v2` is deprecated and goes on 1 March 2027;
  always set `model_id` explicitly [S3].
- Duration: 0.1 to 30 seconds, set in the request; if left unset the
  model decides. A looping option makes a seamless loop for ambience
  [S3].
- Prompt influence: high is literal, low is more creative; use high
  for a specific effect [S3].
- Describe action, setting, atmosphere and performance rather than a
  broad category: "rain against a window in a quiet apartment", not
  "rain" [S3].
- Sequences: describe the order ("footsteps on gravel, then a metal
  door opens") [S3].
- Exact repetition counts ("hit 4 times") are not always followed
  [S3]: ask for one hit or an unfixed run, and cut the count in
  editing.
- Wording changes results: the page's own example is that "a couple
  arguing in French" worked better than "fighting" [S3]. Prefer
  neutral verbs.
- Length rule: request the length of the shot or a little over, never
  the full 30 seconds for a 2 second effect. [judgment]
- Complex scenes: build from separate short effects and layer them
  in editing. [judgment]

## Music

- Models: `music_v2_5` is the current model; `music_v1` is deprecated
  and goes on 31 January 2027; set `model_id` explicitly [S4][S6].
- Length: 3 seconds to 5 minutes; set a length or leave auto [S4][S5].
  Ask for the length of the piece plus a short tail, not more.
- Cleared for nearly all commercial uses on paid plans, including
  adverts and social video [S4]. Platform-specific music rules stay
  with the video-production pack.
- A prompt answers five questions: genre, mood, instrumentation,
  tempo, production era. Any left open, the model fills with the
  most average choice [S5]. Decide all five.
- Studio vocabulary moves real levers: "sidechained", "close-mic'd",
  "bone-dry", "tape saturation", "plate reverb" [S5]. If you lack
  the words, describe the space.
- Tempo and key: state "122 BPM" and "in A minor"; the model holds
  them precisely enough to layer [S5]. Pick a BPM that suits the
  edit's cut rhythm. [judgment]
- Arrangement: narrate in order ("start with just a shuffled drum
  loop, add a warm bass after four bars"); the word "just" marks
  silences [S5].
- Instrumental: by default most prompts include lyrics; add
  "instrumental only" for no vocals [S5]. Lyrics begin or end at
  timing cues such as "lyrics begin at 15 seconds" [S5].
- Under speech: ask for "instrumental only", moderate dynamics, no
  prominent lead melody in the speech band, sparse arrangement,
  steady tempo, and a plain intro and ending. Level and ducking
  are set in editing. [judgment]
- Loops: state bars, BPM, key and what is banned: "four bars,
  no melody, just drums" [S5].
- Audio reference: an uploaded track of about 30 seconds guides
  style, and every reference is copyright-screened; it is for music
  you have made, and not for genre transformation [S4][S5]. Use only
  client-owned audio.
- Never name an artist or a song (never-in-a-request.md); describe
  the sound.
- Composition plans and inpainting exist in the API for repairing
  one section instead of regenerating the whole track [S4]. Whether a
  section repair counts as a new attempt is for the engine; assume it
  does. [judgment]

## Native sound inside video

Seedance generates audio by default and Kling 3.0 defaults sound on
[S15][S18]. Decide per shot: switch off if the piece has its own
voice and music (the usual case), because generated sound under a
voice-over is a conflict and cannot be separated afterwards.
[judgment]

## Analysis inputs (see judging.md)

Measured loudness, peak, duration and silence at the ends. Without
them: "audio not measured", no acceptance.

## Worked request (fictional client: Tharwa Advisory)

Brief: 20-second calm instrumental bed under a voice-over for a
corporate tax reminder; one component.

- Model: `music_v2_5`; length 20 seconds.
- Request text: "Calm corporate bed, warm felt piano and soft
  string pad, 84 BPM, in D major, modern clean production, gentle
  sidechained pulse, no drums at first. Start with just piano, add
  strings after four bars. Instrumental only. Steady dynamics, no
  lead melody, plain ending on a held chord."
- Why this lands: all five questions answered, tempo and key set,
  arrangement narrated, speech-friendly.

## Failure modes

- Lyrics appearing in a bed: "instrumental only" omitted.
- A 30 second effect for a 2 second need.
- Music chosen at a tempo that fights the edit.
