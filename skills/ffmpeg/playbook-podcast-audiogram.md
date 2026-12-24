# Playbook: podcast episode and audiogram

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: preparing a spoken-word episode for distribution, and making
a short captioned waveform video from it for social.

## Trigger

A client has a recorded episode or an interview and wants the audio
file and promotional clips.

## Inputs

The edited, mixed episode (a WAV or high-bit-rate file); the loudness
target for the destination from the sound designer; the artwork; the
clip times; the caption file.

## Steps

1. Probe the audio: rate, channels, duration. Done when they are
   recorded (analysis-ffprobe.md).
2. Level to the target: two-pass loudnorm (audio-loudness.md).
   Done when the file measures inside the target and below the true
   peak ceiling; spoken word is mono or stereo as the platform asks.

```sh
ffmpeg -i in.mp4 -vn -af "pan=mono|c0=0.5*c0+0.5*c1" -ar 48000 \
  -c:a aac -b:a 96k episode.m4a
ffprobe -v error -show_entries stream=codec_name,channels,sample_rate \
  -of csv=p=0 episode.m4a
```

The probe prints `aac,48000,1`. Mono 64 to 96 kbps AAC or Opus is
enough for speech (audio-codecs-layouts-rates.md); a stereo music-led
episode takes 128 kbps or more.

3. Cut each promotional clip by time from the episode: re-encode,
   with a 10 ms fade on each edge (cutting-and-stream-copy.md).
4. Build the audiogram: a still image, a waveform and burned
   captions, at the social ratio.

```sh
ffmpeg -loop 1 -framerate 30 -t 6 -i logo.png -i in.mp4 -filter_complex \
  "color=c=0x103040:s=1080x1080:r=30:d=6[bg];\
[1:a]showwaves=s=1000x240:mode=cline:colors=white:rate=30[w];\
[bg][w]overlay=40:700:shortest=1[v1];\
[v1][0:v]overlay=(W-w)/2:120:shortest=1,format=yuv420p[v]" \
  -map "[v]" -map 1:a -t 6 -c:v libx264 -crf 22 -c:a aac -b:a 160k \
  -movflags +faststart audiogram.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=width,height \
  -of csv=p=0 audiogram.mp4
```

The probe prints `1080,1080`. `showwaves` draws the waveform; `mode=cline`
is a centred line; `rate` is its frame rate [S2]. Rule: draw the
waveform from the final clip audio so it matches what is heard.

5. Burn the captions (subtitles-soft-and-burned.md,
   arabic-captions-libass.md): spoken word is read, so captions are
   the point of the clip. Arabic captions pass the Arabic gate.
6. Encode and check each clip (platform-handoff.md, judging-an-
   ffmpeg-output.md); loudness measured on each clip, not inherited
   from the episode.
7. Deliver the audio with chapters or metadata as the host needs:

```sh
ffmpeg -i episode.m4a -c copy -metadata title="Episode 1" \
  -metadata artist="Studio" -metadata comment="invented test" \
  episode-tagged.m4a
ffprobe -v error -show_entries format_tags=title -of csv=p=0 \
  episode-tagged.m4a
```

The probe prints `Episode 1`.

## Decision points

- Rule: speech loudness and the ceiling are the destination's, taken
  from the sound designer's sheet.
- Rule: a waveform is decoration; where the audio is quiet, the
  waveform is small; use `scale=sqrt` or a fixed gain on the
  waveform branch only, not on the audio [judgment].
- Rule: no voice or music rights gap; compliance first.

## Quality gate

Loudness and peak measured on the delivered files; caption times
checked against the audio; frame grabs; probe.

## Output

The audio file with metadata; one `video-deliverable` per clip.

## Failure modes

- A clip cut mid-word: check the edges by `astats` on the first
  100 ms and by the listening tool.
- A waveform drawn from pre-mix audio.
- Captions that lag the speech.

## Effort

Short; the transcript timing is the longest step.

## Advanced: checks added (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`. The audiogram command above
ran: `h264,1080,1080` and `aac`, with the waveform drawn from the
clip audio [S13901].

- A quiet voice makes a tiny waveform: on a sine at -30 dB the
  linear waveform's drawn height was 6 px in a 100 px box. Add gain
  to the waveform branch only (a `volume` filter on a copy of the
  audio made with `asplit`), never the audio you deliver.
- Cut at a breath or a pause: find silences with
  `silencedetect=n=-40dB:d=0.3` and cut inside one.
- Mono speech at 96 kbps AAC measured as expected; keep the
  show's loudness target from the sound designer's sheet.
- A caption file for every clip; a muted viewer has only the text.

## Choosing

- A short clip for social: audiogram with burned captions; not a
  static image with audio [judgment].
- A full episode for a host: the audio file only, with metadata and
  chapters; not a video render.
- A clip with a real recording of the guests: use the video; not an
  audiogram, which is for audio-only sources.
