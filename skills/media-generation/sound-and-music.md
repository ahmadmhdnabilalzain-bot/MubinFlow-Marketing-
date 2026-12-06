# Sound effects and music by request

Verified: 2026-12-06

Both come from ElevenLabs. Mixing, ducking and placing them is
editing (video-production pack). Music clearance and platform music
rules: the music file of the video-production pack. Fields:
model-parameters.md. A sound or music track is one piece; each
generation, section repair or reference-guided call is a step
(attempt-budget.md).

## What an agent can and cannot judge

Measured loudness, peak, duration and silence at the ends are
measures the analysis gives. Tempo, mood, melody, the feel of a
loop and whether music suits the picture cannot be heard by the
agent: a person confirms (judging.md). Missing measures: write
"audio not measured" and do not accept.

## Sound effects

- Model: `eleven_text_to_sound_v3` follows multi-part prompts
  more closely; v2 is deprecated and ends 1 March 2027. Set
  `model_id` explicitly [S3].
- Duration 0.1 to 30 seconds; if unset the model decides. Set it.
  Seamless looping is an option on the request [S3].
- Prompt influence: high is literal, low is more creative; use high
  for a specific effect [S3].
- Describe action, setting, atmosphere and performance, not a broad
  category: "rain against a window in a quiet apartment" [S3].
- Sequences: describe the order [S3]. Exact repetition counts are
  not always followed [S3]; ask for one hit and repeat it in
  editing.
- Length: the shot's length or a little over. [judgment]
- Complex scenes: layer separate short effects in editing.
  [judgment]

## Music

- Model: set `model_id` to `music_v2_5`. The API default is
  `music_v1`, which is deprecated and ends 31 January 2027 [S38][S6].
- Length field: `music_length_ms` from 3,000 to 600,000; the
  capability page says 5 minutes at most [S38][S4]. Ask for the
  length of the piece plus a short tail, 300,000 at most.
- Instrumental: set `force_instrumental` true, which guarantees no
  vocals [S38]; also write "instrumental only" in the prompt [S5].
- A prompt answers five questions: genre, mood, instrumentation,
  tempo, production era. Any left open the model fills with the most
  average choice [S5]. Decide all five.
- Studio words move real levers: "close-mic'd", "bone-dry", "tape
  saturation", "plate reverb", "sidechained" [S5].
- Tempo and key: state "84 BPM" and "in D major"; the model holds
  them precisely enough to layer [S5]. Whether the result feels
  right for the cut is for a person.
- Arrangement: narrate in order ("start with just a piano, add a
  string pad after four bars"); "just" marks silences [S5].
- Under speech: "instrumental only, sparse arrangement, no lead
  melody, steady dynamics, plain intro, a held final chord". Level
  and ducking are set in editing. [judgment]
- Audio reference: about 30 seconds of client-owned audio guides
  style; every reference is copyright-screened; not for genre
  transformation [S4][S5]. It is a paid call and counts.
- Never name an artist or a song (never-in-a-request.md).
- Seed exists, best effort [S38]. C2PA signing is available for mp3
  with `sign_with_c2pa` [S38]; leave it on if the host offers it.
- Repairing one section by inpainting is a paid step of the same
  piece and counts [S4].

## Loops

Video loops are in video-from-image.md. For music:

1. Pick the BPM and beats per bar (4 in 4/4), and the number of bars.
2. Length in seconds = bars x beats per bar x 60 / BPM. Eight bars at
   96 BPM in 4/4: 8 x 4 x 60 / 96 = 20 seconds. Set
   `music_length_ms` to that in milliseconds (20,000).
3. Ask for a loop: "eight bars, 96 BPM, in A minor, a drum break
   only, no melody, ends on the downbeat of bar nine" [S5]. A loop
   prompt is mainly exclusion: state what is banned [S5].
4. The edit loops it by repeating the file end to start; the join
   works only if the file is cut on a bar line and has no reverb
   tail. A person confirms the join sounds clean. The analysis can
   show silence or a level jump at the ends, not whether the beat
   holds. [judgment]
5. An ending that closes (a held chord, a stop on the bar) is for a
   bed that plays once; a loop bed does not close.

Sound-effect loops: the provider's looping option on the effect
request, with a duration up to 30 seconds [S3].

## Native sound inside video

Seedance defaults `generate_audio` true and Kling 3.0 defaults
`sound` on [S15][S19]. Set it explicitly each time. Switch it off
when the piece has its own voice and music: generated sound under a
voice-over cannot be separated afterwards. [judgment]

## Worked piece: a bed under speech (fictional client Tharwa Advisory)

Brief: 20-second calm instrumental bed under a voice-over for a tax
reminder, played once. One piece, one step; worst case two calls.

- Model `music_v2_5`; `music_length_ms` 20,000; `force_instrumental`
  true; `sign_with_c2pa` true if offered.
- Request: "Calm corporate bed, felt piano and a soft string pad,
  84 BPM, in D major, clean modern production. Start with just the
  piano, add the strings after four bars. Instrumental only, no
  drums, steady dynamics, no lead melody, ends on a held chord."
- Judge: duration 20.0 s, peak and loudness (measures), silence at
  ends. Tempo, mood and fit under the voice: person to confirm.

## Failure modes

- Lyrics in a bed: `force_instrumental` left false.
- Music model left at the deprecated default.
- A 30-second effect for a 2-second need.
- A loop cut off the bar line.
