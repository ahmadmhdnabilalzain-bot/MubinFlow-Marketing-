# Audio codecs, layouts and sample rates

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: choosing the audio codec and bit rate for a delivery, the
sample rate and channel layout, and why a file sounds different after
an encode.

## Defaults

- Delivery to a platform or a browser: AAC-LC stereo, 48 kHz,
  128 to 192 kbps (the platform-specs [encoding
  settings](../platform-specs/encoding-settings.md) has the stated
  figures; YouTube recommends 384 kbps for stereo).
- Masters and archives: PCM 24-bit at 48 kHz in `.mov` or `.wav`, or
  FLAC in Matroska.
- Web audio: Opus in WebM or Ogg; excellent at 96 to 128 kbps stereo
  [S4][S38].
- Video rate is 48 kHz; 44.1 kHz is for music masters, and a
  video file with 44.1 kHz audio is resampled by many platforms
  [judgment].

Rule: 48 kHz everywhere in video work; resample once with
`aresample=48000` at the start of a job [S9].

## The native AAC encoder

FFmpeg's built-in `aac` encoder is the default AAC encoder, and the
wiki now ranks it as the highest-quality AAC encoder available in
FFmpeg [S17]. `libfdk_aac`'s licence is incompatible with the GPL, so a
build with it cannot be distributed; it is not in this build [S17][S6].
Constant bit rate with `-b:a` (the encoder is very close to, not exactly,
CBR); its VBR (`-q:a`) is experimental and not guaranteed to be better
[S17].

```sh
ffmpeg -i in.mp4 -vn -c:a aac -b:a 192k -ar 48000 -ac 2 a192.m4a
ffprobe -v error -show_entries stream=codec_name,sample_rate,channels,bit_rate \
  -of csv=p=0 a192.m4a
```

The probe prints `aac,48000,2,166555`: the measured rate sits below
the 192k setting because this tone is easy to code; a speech or music
file lands near the setting.
Rule: 192 kbps for stereo delivery; 128 kbps for social where the
platform recompresses; above 256 only for a master that stays AAC.
Trap: recompressing a delivery AAC file to AAC again: generations
add artefacts; copy audio (`-c:a copy`) when it is already the
delivery format and unchanged.

## Opus

`libopus` takes `-b:a`, `-vbr on` and `-application audio` (the
default is `audio`; `voip` for speech at very low rates) [S4]:

```sh
ffmpeg -i in.mp4 -vn -c:a libopus -b:a 96k -vbr on a96.opus
ffprobe -v error -show_entries stream=codec_name,sample_rate,channels \
  -of csv=p=0 a96.opus
```

The probe prints `opus,48000,2`; Opus always runs at 48 kHz inside.
Use it in WebM and for podcasts to the web; MP4 players vary in
Opus support.

## Sample rate and resampling

```sh
ffmpeg -i in.mp4 -vn -af "aresample=44100" -c:a pcm_s24le r44.wav
ffmpeg -i r44.wav -af "aresample=48000:resampler=soxr:precision=28" \
  -c:a pcm_s24le r48.wav
ffprobe -v error -show_entries stream=sample_rate -of csv=p=0 r48.wav
```

The probe prints `48000`. `soxr` is the high-quality resampler
(compiled in this build); the default swr resampler is fine for
delivery [S9]. Resample once; never up and down.

## Channel layouts

A layout names the channels: `mono`, `stereo`, `5.1`. Many files
claim a layout their data does not match; probe `channel_layout`
and `channels`. Stereo from 5.1: `-ac 2` uses default downmix
coefficients that lower the centre; for a film mix, ask the sound
designer for a stereo mixdown instead [judgment].

```sh
ffmpeg -i in.mp4 -vn -af "aformat=channel_layouts=stereo" \
  -c:a aac s.m4a
ffprobe -v error -show_entries stream=channel_layout -of csv=p=0 s.m4a
```

The probe prints `stereo`.

## Audio-only checks

- Duration of audio equals picture to within one frame.
- Sample rate 48000; layout stereo for social; no DC offset
  (`astats` shows it) and no clipping (`peak` below 0 dBFS).
- AAC priming: AAC adds about 21 ms of silence at the start (one
  frame of 1024 samples at 48 kHz is 21.3 ms); the MP4 edit list
  hides it; a copy into another container may reveal it [judgment].

```sh
ffmpeg -loglevel info -i in.mp4 -vn -af astats=metadata=1:reset=0 \
  -f null - 2>&1 | grep -E "Peak level dB|Number of samples" | tail -2
```

## Decision rules

- Rule: 48 kHz AAC 192k stereo; Opus for WebM; PCM for masters.
- Default: `-c:a aac -b:a 192k -ar 48000 -ac 2`.
- Depart when: a platform states another codec or rate; a podcast
  file (mono 96 kbps AAC or Opus is fine for speech) [judgment].
- Trap: lossy-to-lossy chains and 44.1 kHz audio inside a 48 kHz
  video pipeline.

## Advanced: codec choice by measurement (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`: the native `aac` encoder and
`libopus`, read with `ebur128` on the same 10 s of pink noise
(audio-loudness.md has the table). AAC at 96k and 128k pushed the
true peak 0.2 to 0.3 dB above the PCM file's -1.1 dBTP; Opus at 96k
stayed under it. Parameters from the codecs manual [S13902].

- Encoders are not interchangeable at a bit rate: judge with the
  listening tool and by the peak after the encode; a speech file at 96k AAC is
  acceptable, a music file is not.
- Opus runs at 48 kHz inside whatever the input; the probe line
  (`opus,48000,2`) is not evidence of a 48 kHz source.
- AAC delay: the first 1024-sample frame (21.3 ms at 48 kHz) is
  priming; an edit list hides it, and a stream copy into MPEG-TS
  can show it as a gap.
- Never apply `-ac 2` to a 5.1 film mix and ship it; the default
  downmix lowers the centre channel where the dialogue sits.

Trap: a bit-rate argument. Use `-b:a 192k` for stereo music and
`-b:a 96k` mono for speech only after the listening tool has
heard the encoded file.

## Choosing

- Social and web video: AAC-LC 192k stereo 48 kHz; not Opus in MP4,
  which some players cannot play.
- A podcast for the web: mono AAC 96k or Opus 64k [judgment]; not stereo at
  192k, which doubles the file for no gain on speech.
- A master or archive: PCM 24-bit; not AAC, which adds a generation.
- A WebM web overlay: Opus; not AAC, which the WebM format does not carry.
- Near alternative: FLAC for lossless audio-only masters that need
  smaller files than PCM.
