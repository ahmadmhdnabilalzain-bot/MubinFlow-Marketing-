# Mixing and ducking

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: putting music under a voice, summing tracks, panning and
channel work, and the FFmpeg form of the sound designer's gap and
ducking numbers.

The levels come from the sound designer's levels sheet and from
[mixing and loudness](../video-editing/mixing-and-loudness.md);
this file is the commands and what each filter does.

## amix, amerge, join

- `amix` sums inputs into one channel layout. By default it scales
  each input down by the number of inputs (`normalize=true`),
  `duration=longest`, `dropout_transition=2` s (the level of the
  remaining inputs is raised back over 2 s when one ends) and equal
  `weights` [S2][S30402]. Set `normalize=0` when you have set each
  level yourself, and `duration=first` when the voice sets the
  length.
- `amerge` stacks channels (two mono tracks make one stereo track);
  it does not sum [S23].
- `join` places named channels where you say.
- `pan` mixes and maps: `pan=stereo|c0=c0|c1=c0` copies left to both
  sides [S23].

```sh
ffmpeg -i in.mp4 -i b.mp4 -filter_complex \
  "[0:a]volume=1.0[v];[1:a]volume=-12dB[m];\
[v][m]amix=inputs=2:duration=first:normalize=0[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k mix.mp4
ffprobe -v error -show_entries stream=codec_name,channels \
  -of csv=p=0 mix.mp4
```

The probe prints `h264` then `aac,2`. Rule: set levels by `volume`
(in dB) before `amix`, and `normalize=0` so the sum does not rescale
them. Trap: `amix` with the default `normalize` makes a three-track
mix quieter by a third; an agent then lifts levels and clips.

## Ducking with sidechaincompress

Music is lowered while the voice speaks. The voice is the sidechain
key; the compressor acts on the music:

```sh
ffmpeg -i in.mp4 -i b.mp4 -filter_complex \
  "[0:a]asplit=2[vo][key];\
[1:a]volume=-10dB[bed];\
[bed][key]sidechaincompress=threshold=0.03:ratio=8:attack=80:\
release=400:makeup=1[ducked];\
[vo][ducked]amix=inputs=2:duration=first:normalize=0[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k duck.mp4
ffprobe -v error -show_entries stream=codec_name -of csv=p=0 duck.mp4
```

The example starts from an attack of 80 ms and a release of 400 ms.
Convert:
threshold is a linear level (0.03 is about -30 dBFS);
ratio 8 gives a deep duck; a
ratio near 3 gives a duck of only 6 to 8 dB for moderate speech, too
little on its own: set the bed so the gap is 12 to 18 dB [judgment].
`attack` and `release` are in milliseconds [S2].
`sidechaincompress` defaults [S30402]: `threshold` 0.125 (about -18
dBFS), `ratio` 2, `attack` 20 ms, `release` 250 ms, `makeup` 1,
`knee` 2.82843, `link` average, `detection` rms, `level_sc` 1, `mix`
1. Any option you leave out takes these, so the example above sets
four and inherits the rest.

Rules:
- Duck by measurement: render, then compare the music's level in a
  speech window with the music's level between lines, with
  `ebur128` or `volumedetect`; adjust threshold or ratio until the
  gap equals the target.
- A sidechain key is a copy of the voice (`asplit`), so the voice
  reaches the mix unaffected.
- Use a duck envelope drawn from the script (a `volume` expression
  over time) when the script times are known and exact: more
  predictable than a compressor [judgment].

```sh
ffmpeg -i b.mp4 -af \
  "volume='if(between(t,1,3),0.25,1)':eval=frame" -vn music-duck.m4a
```

Depart when: the voice has gaps shorter than the release: the music
pumps; lengthen the release or use the envelope.
Trap: ducking on a voice track that includes breaths and room noise:
the music dips on every breath; gate or clean the key first
(`agate` or `highpass`).

## Channel layouts

```sh
ffmpeg -i in.mp4 -af "pan=mono|c0=0.5*c0+0.5*c1" -c:v copy mono.mp4
ffmpeg -i mono.mp4 -af "pan=stereo|c0=c0|c1=c0" -c:v copy fromMono.mp4
ffprobe -v error -show_entries stream=channels,channel_layout \
  -of csv=p=0 fromMono.mp4
```

The probe prints `h264` and `aac,2,stereo`. A mono source for a
stereo destination is duplicated to both channels, not left on one
side (the commonest phone-clip fault). Check the mono sum of every
stereo mix: sum to mono and measure; a drop of more than 3 LU means
a phase problem (the sound-designer pack gives the rule).

```sh
ffmpeg -loglevel info -i in.mp4 -af \
  "pan=mono|c0=0.5*c0+0.5*c1,ebur128" -f null - 2>&1 \
  | grep -E "^\s+I:" | tail -1
```

## Voice-over on silent picture

Mix a voice-over onto a picture with no sound, padding the voice to
the picture length:

```sh
ffmpeg -i b.mp4 -i in.mp4 -filter_complex \
  "[1:a]apad=whole_dur=5[a]" -map 0:v -map "[a]" -t 5 \
  -c:v copy -c:a aac vo.mp4
```

`apad` adds silence to the end; `-t` caps the length. Trap:
`-shortest` with `apad` runs the whole file or ends early; give an
explicit length.

## Decision rules

- Rule: levels in dB per track, `normalize=0`, duck by measured gap.
- Default: music 12 to 18 dB below the voice, never under 12
  [judgment]; sidechain compress for variable lines, envelope for
  scripted ones. No generated music goes into a client piece until a
  plan covering agency use is in place.
- Depart when: dialogue-heavy film: ask the sound designer for a
  stem mix; FFmpeg sums, it does not mix.
- Trap: judging the mix by the numbers alone: loudness shows level,
  not intelligibility; the listening tool checks that the voice is
  clear.

## Advanced: mixing traps that tests exposed (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`; filter options from the
filters manual [S13901].

- A mono file mixed into a stereo bus lands on one side unless you
  `pan` it; test with `astats` per channel before delivering.
- `amix` reduces by input count unless `normalize=0`; after
  setting `normalize=0` add `alimiter` so a sum above 0 dBFS does
  not clip: `alimiter=limit=0.89` held the pink-noise test at
  -1.1 dBTP (ran).
- `dropout_transition` (default 2 s) makes `amix` ramp the others
  up when an input ends: a voice that ends early raises the music.
  Set `duration=first` and extend the voice with `apad` instead.
- Sidechain ducking needs the key at a level the threshold can
  see: a quiet voice (-30 dBFS and below) never crosses 0.03;
  normalise the key copy only, not the voice in the mix.
- Check the result as a duck depth in dB, measured from the music
  with the voice and without; compare to the sound designer's
  number, not to "it sounds right" on laptop speakers.

Trap: a duck that works on a script's loud lines and fails on a
whisper line. Test the quietest and loudest lines, not the average.

## Choosing

- A voice-over with a music bed, lines of varying level:
  `sidechaincompress` keyed from the voice; not a fixed `volume`
  dip, which ducks silence and misses loud lines.
- A scripted film with exact line times: a `volume` envelope;
  not a compressor, which reacts a few hundred ms late.
- Dialogue-heavy film with effects: a stem mix from the sound
  designer; not `amix`, which only sums.
- Two mono tracks that belong on two sides: `amerge`; not `amix`,
  which sums them to the same centre.
