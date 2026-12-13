# Subtitles: soft tracks and burned-in captions

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: putting captions on a film as a selectable track or in the
picture, SRT against ASS, timing, styling, and the settings that a
social platform cares about.

For Arabic, or Arabic with English, read arabic-captions-libass.md as
well; this file covers the mechanics that apply to every language.

## Soft or burned

- Soft (a subtitle stream in the file): viewers can turn it off, it
  stays sharp at any size, it can hold several languages, and it is
  the right choice for web video with a player and for masters.
  Social platforms mostly ignore soft tracks from uploads
  [judgment].
- Burned in (drawn into the picture): shows everywhere, controls the
  style, cannot be turned off, and is baked into one language and one
  size; it needs a re-encode.

Rule: burn in for any social or ad file, because many viewers watch
without sound and the platform will not display your track; keep a
soft-subtitle master for everything else. Always keep the caption
file next to the film.
Default: burned captions on the social cut, soft SRT or WebVTT on the
web master.
Depart when: the client wants a clean video plus an `.srt` for upload
to a platform that takes captions as a file (YouTube, LinkedIn, Meta
accept SRT uploads): deliver both [judgment].
Trap: burning captions into the master. A typo then costs a render of
the master; burn into each delivery only.

## SRT and ASS

SRT is plain: an index, a time range, the text. It carries no style;
the player or the filter decides font, size and position. ASS
(Advanced SubStation Alpha) carries styles, positions, per-line
alignment, colours, outlines and effects, and is what libass renders
natively [S33][S2].

Rule: SRT for exchange (a translator hands one over, a platform takes
one); ASS for any burned caption where the look matters: brand
colour, outline, position, bilingual stacking.

```sh
cat > en.srt <<'S'
1
00:00:00,500 --> 00:00:03,000
Fresh coffee, roasted every morning.

2
00:00:03,200 --> 00:00:06,000
Open daily from 7 am.
S
ffmpeg -i in.mp4 -vf \
  "subtitles=en.srt:force_style='FontName=DejaVu Sans,FontSize=28,\
PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BorderStyle=1,\
Outline=2,Alignment=2,MarginV=60'" \
  -c:v libx264 -crf 20 -c:a copy burned.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=width,height \
  -of csv=p=0 burned.mp4
```

`force_style` overrides the default style with ASS fields: colours are
`&HAABBGGRR` (alpha, blue, green, red; note the reversed order)
[S2]. `FontSize` is in the script's own height units, not pixels, and
a plain SRT is scaled from a 288-line script height; so size by
looking at a frame grab at the final resolution
(stills-and-contact-sheets.md) [judgment].

## Timing and offsets

- Burned captions use the file's times against the video's
  timestamps. After a trim by input `-ss`, the video restarts at
  zero but the subtitle times do not move: cut the caption file too,
  or seek on the output side so the filter sees the original
  timestamps (seeking-and-keyframes.md) [S10].
- Shift a caption file by a constant: `-itsoffset 2` as an input
  option before `-i en.srt`, or the filter `setpts=PTS+2/TB` before
  `subtitles`.

```sh
ffmpeg -itsoffset 1.5 -i en.srt -c:s copy shifted.srt
sed -n 2p shifted.srt
```

The first caption now starts 1.5 s later: `00:00:02,000 --> 00:00:04,500`.

Rule: caption in and out times are checked against the audio: a line
should appear within 100 ms of the first word and leave 300 ms after
the last, never overlap the next [judgment]. FFmpeg can measure the
file times; matching them to speech needs a transcript with word
times, not FFmpeg.

## Soft tracks in a container

| Container | Subtitle codec | Notes |
|---|---|---|
| MP4 | `mov_text` | text only, no ASS styling |
| MKV | `srt`, `ass` | ASS styling kept |
| WebM | `webvtt` | for web players |

```sh
ffmpeg -i in.mp4 -i en.srt -map 0 -map 1 -c copy -c:s mov_text \
  -metadata:s:s:0 language=eng soft.mp4
ffprobe -v error -select_streams s -show_entries \
  stream=codec_name:stream_tags=language -of csv=p=0 soft.mp4
```

The probe prints `mov_text,eng`. Extract a track back to SRT:
`ffmpeg -i soft.mp4 -map 0:s:0 out.srt`. Language tags use ISO 639-2
(`eng`, `ara`). Trap: mixing `-c copy` with a text codec the
container lacks: the job stops with an error naming the codec
(stream-selection-and-map.md).

## Making the caption readable

Numbers judgment: no more than two lines of about 38 characters in
Latin script, 32 for Arabic at the same font size; 17 characters a
second as the reading ceiling; a line stays at least one second
[judgment]. White or pale text with a 2 px dark outline reads on any
picture; a translucent box (`BorderStyle=3`) reads on busy pictures at
the cost of covering more. Keep captions inside the safe area for the
platform (overlays-and-logos.md).

## Decision rules

- Rule: burn for social, soft for masters, keep the file.
- Default: ASS for burn-in with a named style, SRT for exchange.
- Depart when: a platform uploads captions as a file.
- Trap: a caption file with Windows-1256 or other legacy encoding:
  the filter prints garbage; convert to UTF-8 or pass `charenc`
  [S2].
