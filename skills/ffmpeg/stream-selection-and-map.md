# Stream selection and -map

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: any file with more than one video, audio, subtitle or data
stream, any join, and any time the output has the wrong track.

## What FFmpeg picks when you say nothing

Without `-map`, FFmpeg takes one stream of each type: the video with
the highest resolution, the audio with the most channels, the first
subtitle stream [S1][S18]. Ties go to the lowest index. Attachments,
data and extra streams are dropped. The moment any `-map` is given,
the automatic choice is off entirely and only mapped streams appear
[S18].

Rule: map explicitly in every job file, one `-map` per output stream,
even when it matches the default. An explicit map is the record of
what you meant.

## The syntax

`-map INPUT:SPECIFIER`, counted from zero. `0:v:0` is the first video
stream of the first input; `1:a:0` the first audio of the second;
`0:a` all audio of the first input; `0:3` the stream with index 3;
`-map 0 -map -0:s` takes everything except subtitles; a trailing `?`
(`0:a:1?`) makes a stream optional so a missing stream is not an
error [S18][S1].

```sh
ffmpeg -i in.mp4 -i b.mp4 -map 0:v:0 -map 1:a:0 -c copy swap-audio.mp4
ffprobe -v error -show_entries stream=index,codec_type \
  -of csv=p=0 swap-audio.mp4
```

The probe prints `0,video` and `1,audio`: the picture of the first
file and the sound of the second.

```sh
ffmpeg -i in.mp4 -map 0:v:0 -map 0:a:5? -c copy opt.mp4
```

This does not fail although `in.mp4` has no sixth audio stream: the
`?` made the map optional. Without the `?` it would stop with `Stream
map '0:a:5' matches no streams` and exit 234.

## Stream copy of several streams

`-c copy` copies every mapped stream. `-c:v libx264 -c:a copy` copies
audio and re-encodes video. A specifier after the flag (`-c:a:1 aac`)
picks one stream of that type in the output, counted from the output
side [S1].

Trap: `-c:a:1` counts output audio streams, `-map 1:a:0` counts input
streams. Mixing the two sides gives the wrong stream the wrong codec.

## Which one is the video?

Phone clips often carry a second video stream: an embedded cover
image, a depth map or a timed-metadata track. Without a map FFmpeg
may pick it by size. Check first:

```sh
ffprobe -v error -show_entries \
  stream=index,codec_type,codec_name,width,height,disposition \
  -of csv=p=0 in.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=index \
  -of csv=p=0 in.mp4
```

Rule: probe, then map `0:v:0` only if index 0 of type video is the
film. If a cover image is flagged `attached_pic`, map by index
instead (`-map 0:0`). `-map 0:v:0` counts video streams, and an
attached picture is a video stream, so it can take the slot of the
film [judgment].

## Two inputs, one output

A music bed or a voice-over joins a silent picture:

```sh
ffmpeg -i in.mp4 -i b.mp4 -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac \
  -shortest vo-on-picture.mp4
```

`-shortest` ends the output when the shortest mapped stream ends [S1].
Trap: `-shortest` with filters that add padding can still run long;
trim the audio with `atrim` or `apad=whole_dur=` and check the
duration afterwards.

## Language and default tags

```sh
ffmpeg -i in.mp4 -map 0 -c copy -metadata:s:a:0 language=ara \
  -disposition:a:0 default tagged.mp4
ffprobe -v error -select_streams a:0 \
  -show_entries stream_tags=language -of csv=p=0 tagged.mp4
```

The probe prints `ara`. Use ISO 639-2 three-letter codes: `ara` for
Arabic, `eng` for English. A player picks the default stream by the
disposition flag; one default per type [judgment].

## Decision rules

- Rule: map everything you want, name every input index, and prefer
  `v:0` and `a:0` forms to raw indexes except for the cover-art case.
- Default: `-map 0:v:0 -map 0:a:0?` for a normal film where audio
  may be missing.
- Depart when: building a multi-language master: map each language
  track and tag each one (playbook-bilingual-captioned-master.md).
- Trap: a mapped stream that FFmpeg cannot place in the container
  (an `mov_text` subtitle in WebM, for example) stops the job; the
  error names the stream, so read it.

## Advanced: default flags when you add a track (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`; disposition options per the
ffmpeg manual [S13900].

- Test: a film with its own audio plus a second audio input mapped
  in, `-disposition:a:1 default`. The probe showed `default=1` on
  both audio streams: the setting adds a default and clears none.
  With `-disposition:a 0 -disposition:a:1 default` the first stream
  read 0 and the second 1. Clear first, then set.
- A player chooses the track flagged default; with two flagged, the
  first wins in most players, so a "commentary" or "Arabic" track
  you meant as default may not play.
- Stream copy of every stream (`-map 0 -c copy`) also copies data
  and attachment streams some containers refuse; map the types you
  need by name.
- Order of `-map` is the output order; players with a track menu
  show that order, so put the main language first.

Trap: judging a multi-language file by the first track's name. Probe
`disposition` and `language` on every audio stream before hand-off.

## Choosing

- A normal film: `-map 0:v:0 -map 0:a:0?`; not `-map 0`, which
  drags along streams you did not mean to ship.
- A multi-language master: one map per track, language tags, one
  default; not whatever order the inputs came in.
- Replacing the audio of a file: `-map 0:v -map 1:a -c copy`; not a
  re-encode of the picture.
