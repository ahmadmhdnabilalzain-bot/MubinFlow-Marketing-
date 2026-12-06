# Mixing

Read when balancing speech, music and effects, ducking, equalising or
compressing. The loudness targets are in
[loudness-standards.md](loudness-standards.md). Inputs: loudness per
clip, clipping data, technical data ([inputs.md](inputs.md)). Settings
are starting points. [judgment] A person confirms by ear. Output: a
mix sheet (see artifacts-sound-and-delivery.md).

## Order of work

1. Clean the voice (dialogue-cleanup.md). Done when the voice track
   alone measures a steady level.
2. Set the voice: dialogue centred, mono-compatible, average speech
   about 6 to 10 dB below full scale peak. Level clip by clip so the
   short-term loudness of speech varies by no more than 3 LU.
   [judgment]
3. Add music under the voice, then effects.
4. Duck, equalise, compress, then limit.
5. Export, measure the exported file, correct, export again.
   Done when the measured numbers sit inside the target.

## Levels for speech, music and effects

- Speech is the reference. Music under speech: 12 to 18 dB below the
  voice; 20 dB for a calm, wordy piece; 8 to 10 dB for a music-led
  advert with one line of speech. [judgment]
- Music with no speech may rise to 6 dB below the loudest effect,
  never above the speech level. Return to under-speech level 0.5 s
  before the next word.
- Effects: accents 6 to 10 dB below speech; ambient beds 20 to 30 dB
  below. Use effects to mark cuts and reveals; no more than one per
  3 seconds. [judgment]
- Dialogue must stay the priority: broadcasters complain of unclear
  speech under music and ask for the music to be mixed with care. [S23]
- A viewer who has not seen the video before and listens on consumer
  equipment is the test; if the speech needs effort, lower the music.
  [S23]

## Ducking

- Duck music by 6 to 10 dB when speech is present. Attack 50 to 100
  ms (so the first syllable is not masked); release 300 to 600 ms
  (so the music returns smoothly). [judgment]
- Drive the duck from the speech track (side-chain), or write the
  duck as keyframes from the transcript word times: lower 3 frames
  before the first word, raise 5 frames after the last.
- Dip a music band instead of the whole bed when the music is full and
  loud: cut 3 dB at 1 to 3 kHz on the music so speech sits in the gap.

## Equalisation in plain terms

- **High-pass**: removes low rumble. Voice 80 to 110 Hz.
- **Mud cut**: 200 to 400 Hz, 2 to 4 dB wide cut if the voice sounds
  boxed.
- **Presence**: 2 to 4 kHz, up to +3 dB lifts clarity; too much is
  harsh.
- **Air**: gentle lift above 8 kHz on a good recording only.
- Cut before you boost. Boost no more than 4 dB at one band.
- Music gets the opposite carve: cut 2 to 4 dB at 2 to 4 kHz so it does
  not fight the voice. [judgment]

## Compression in plain terms

Compression turns down the loud parts so quiet parts can be heard.
- Voice: ratio 2:1 to 3:1, threshold where only the louder words touch
  it for 3 to 6 dB of gain reduction, attack 10 to 30 ms, release 80
  to 150 ms. [judgment]
- Over-compressed voice sounds flat and tiring; stop at 6 dB.
- Limiter on the final mix: ceiling at the true-peak limit of the
  destination, not at 0 dBFS. A limiter that works more than 3 dB
  continuously has been asked to do the mix's job; lower the voice
  level instead.
- Loudness range is a result: heavy compression shrinks it. For
  short-form it is not used (R 128 s1). [S2]

## Mono and phone speakers

- Most phone playback is mono or near-mono and thin below 200 Hz.
  Check by summing to mono and comparing the loudness to stereo; a
  drop of more than 3 LU means phase trouble (out-of-phase pairs).
  [judgment]
- Put voice and anything essential at the centre; wide music is fine
  but check the mono sum.
- Small speakers drop bass: do not rely on low notes for the effect or
  the mood; add harmonics (a light boost at 150 to 250 Hz on the music
  stem) so the part is heard. [judgment]
- A person listens on a phone speaker before sign-off; the agent
  records `person to confirm`.

## Failure modes

- Judging level by the meter on the timeline: measure the exported
  file, because encoders add overshoot.
- Music too loud at the end of a video: the final swell sets the
  maximum short-term loudness (R 128 s1 limit). [S2]
- Fades that bury the last word: keep the voice level until the word
  ends, then fade.
- Over-processing one clip so it sounds from another room: match by
  ear and by the same chain.
