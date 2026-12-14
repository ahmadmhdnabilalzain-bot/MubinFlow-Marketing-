# Sound method: loudness of generated sound

Verified: 2026-12-11

Use when generated sound (a model's native track, a voice, a music bed)
must be measured, levelled and handed on. This file sets how the
generation plan checks loudness before the mix; the targets themselves
and the mixing numbers are in the standing files and are not repeated
here: `../../video-editing/loudness-standards.md` (EBU R 128, ITU-R
BS.1770, destination figures, read 2026-12-06) and
`../../sound-designer/frameworks/levels-ducking-and-bands.md`. Platform
audio specs: `../../platform-specs/SKILL.md`. Method:
[sound method](sound-method.md). Guidance for marketers, not legal
advice; a broadcaster's written specification wins.

## What generated sound brings

- Native tracks arrive hot. The anchor film's AAC track peaked at 0 dB
  with a mean of about minus 14.8 dB over 45 s [anchor file, read
  2026-12-10]. A peak at 0 dB leaves no room: after encoding a file can
  overshoot, so true peak may exceed the ceiling of -1 dBTP.
- Mean level is not integrated loudness. The sample study quotes a mean
  volume from ffmpeg; the BS.1770 measure is gated and weighted and
  differs. Measure with the meter, never read the mean as the target.
- Clips and lines made apart differ by 2 to 4 LU between takes
  [sound-designer: generated voice]. Set each to one level before any
  bus.
- Generated speech is clean with no room; music beds are dense in the
  mids [sound-designer: generated voice, music].
- No page read states a loudness target for any Higgsfield model's
  native sound, nor for ElevenLabs output [not found]. Treat every
  generated file as unmeasured until you have measured it.

## Targets: where they come from

1. Name the destination of each file: social, web, a broadcaster, radio,
   a venue, a client's own player.
2. Ask for the destination's written specification. Done when you hold
   its numbers or have written `no specification`.
3. With none, the standing defaults apply and are logged as assumptions:
   web and social about -14 LUFS integrated with true peak -1 dBTP or
   lower [judgment]; broadcast adverts -23 LUFS, short-term maximum -18
   LUFS, -1 dBTP (R 128 s1) [loudness-standards S2]. A Gulf broadcaster's
   figure is not confirmed in the pack: ask for it.
4. One mix per piece, fitted to each platform's loudness (ledger 4df):
   the mix is made once from stems; a platform changes the level, not
   the idea.

## The check, step by step

Run on every generated sound before it enters the mix, and again on the
export.

1. Probe the file: duration, sample rate, channels, codec. Done when
   duration is held to 0.01 s and the sample rate is written down.
2. Measure integrated loudness, short-term maximum and true peak with a
   BS.1770 meter. A code route is the ffmpeg `loudnorm` filter in
   measure mode, or `ebur128` (FFmpeg documentation, S24 of the
   video-editing sources). Done when three numbers are recorded: LUFS,
   LRA (for long-form only) and dBTP.
3. Read the speech alone: for a native track with speech, the speech
   stem (stem separation, see below) is measured, not the whole mix.
4. Level each voice line to the voice target (about -14 to -15 LUFS for
   a -14 LUFS social mix), within 3 LU across the film [levels file].
5. Place music 12 to 18 dB under speech after ducking; accents 6 to 10
   dB under the voice; beds 20 to 30 dB under [levels file]. If the
   measured gap in speech is under 12 dB, lower the music first.
6. Limit last: stems at -6 dBFS peak or lower before the bus; the
   limiter takes no more than about 3 dB at the loudest peaks.
7. Export, measure again on the export, and correct. Under 1 LU off:
   change final gain. More: revisit the mix. Encoding adds up to 1 dB.
8. Write target, source of the target and measured result per
   destination in the mix sheet.

## Native speech and music in one track

A native clip mixes its own voice, effects and music into one stereo
file. Two choices:

- Keep it: only when the clip is final, the speech is short and in
  English, and the mix is fine on a phone. Measure; lower the whole
  track if the peak is at 0 dB; do not add a second bed.
- Separate it: Seed Audio 1.5 offers `stem_separation` on Higgsfield
  (catalogue read 2026-12-10); the ElevenLabs route is its audio
  isolation (`../../elevenlabs/audio-isolation-and-effects.md`). A
  separated stem carries artefacts: listen for watery highs and for
  music bleeding into the voice before using it. Quality of separation
  is not stated on either page [not found]; it is a listen by
  `audio-check` and `viewer-av`.

Plan the stems before the clip if a mix is expected: audio field off
and music and voice laid, or native effects only.

## Muted viewing and phone playback

- A feed film is often watched muted first: the picture and captions
  must carry; the sound's first two seconds earn the unmute.
- Phone speakers lose bass below about 150 Hz: check the music and
  effects on a small speaker; an impact built on sub-bass vanishes. Add
  the 1 to 4 kHz transient that carries it
  (`../../sound-designer/frameworks/phone-playback.md`).
- A listen on the phone, on earphones and in a noisy room is run by
  `audio-check` (phone-speaker profile); report `not heard` until it has run.

## When the standard move is wrong

- A request to mix louder "to stand out": decline; a platform that
  normalises plays it down and keeps the squashed dynamics. Win with
  the first two seconds and a clear voice [levels file].
- A broadcast file from a social mix: a jump of -14 to -23 is a gain
  change, but a jump the other way needs a separate mix from the
  stems [loudness-standards].
- A file with a true peak above the ceiling after export: lower the
  limiter ceiling to -2 dBTP and re-export, because the encode adds
  overshoot [judgment].
- Music made by a platform with an ID or provenance mark: do not strip
  it (sound-designer, never list).

## Failure modes

- Judging level by the player's meter or by ear on one speaker.
- Matching a hot native peak by raising the voice: lower the bed.
- A voice at the right integrated level but with 3 LU swings: level the
  lines apart, not the film.
- Normalising to -14 LUFS then adding a limiter that clips the voice:
  cut the limiter gain, lower the stems.
- Reading the timeline meter and not the export.

Mini-example: a 20 s social film, native Seedance track with peak at 0
dB, a laid voice at -14.5 LUFS, bed at -28 LUFS ducked to -31. The native
track is dropped (audio field off on remake), the bed is set 16 dB
under the voice, the export measures -14.2 LUFS and -1.4 dBTP, and the
phone listen is recorded as `not heard` until `audio-check` has run it.

## Choosing

Pick the target by where the piece plays:

- A social post watched muted first and on a phone speaker: check
  muted viewing and phone playback before the loudness figure.
- A platform with a stated loudness target: that target, read from the
  platform today.
- A native track with speech and music in one: measure the whole; you
  cannot level apart what is mixed.
- A separate voice and bed: level each, then the sum.
- Near alternative: normalise to peak. Wrong; peak does not measure
  perceived loudness.

## Decision rule

Measure, do not listen. Every delivered file has a measured integrated
loudness and true peak in the pass row.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- ElevenLabs text to speech limits per request: eleven_v4 100,000 characters,
  flash_v2_5 40,000, flash_v2 30,000, multilingual_v2 10,000, eleven_v3 5,000;
  v4 lists 90+ languages, multilingual_v2 lists ar; the turbo ids are the
  older, slower twins of flash [S16407].
