# Command anatomy

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: writing or repairing any `ffmpeg` command. Its job is to say
where each option goes, what it applies to and what FFmpeg decides
silently when you do not.

## The shape of a command

```text
ffmpeg [global options] {[input options] -i input}...
                        {[output options] output}...
```

The rule that explains most errors: an option applies to the next file
named after it, and to nothing else [S1]. An input option sits before
its `-i`; an output option sits before its output name. A flag in the
wrong place is either ignored or applied to the wrong file, and
FFmpeg warns about an unused option only in the log.

Rule: write the command in four blocks, in this order: global flags,
each input with its own options, the filter graph, each output with
its own options and name. Reading it top to bottom then matches how
FFmpeg reads it.

Default skeleton for a file-to-file encode:

```sh
ffmpeg -hide_banner -loglevel warning -stats \
  -i in.mp4 \
  -map 0:v:0 -map 0:a:0 \
  -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p \
  -c:a aac -b:a 160k \
  -movflags +faststart \
  out.mp4
ffprobe -v error -show_entries stream=codec_name,width,height \
  -of csv=p=0 out.mp4
```

The probe prints `h264,1920,1080` and `aac` (the audio stream has no
size). If a stream is missing, the map was wrong (stream-selection-
and-map.md).

## Where an option goes

- Input options: `-ss`, `-t`, `-to` (limit what is read), `-r` (force
  an input frame rate on raw or image input), `-f` (force a format),
  `-framerate` (image sequences), `-itsoffset` (shift an input).
- Output options: codec (`-c:v`), quality (`-crf`, `-b:v`), `-map`,
  `-vf`, `-af`, `-pix_fmt`, `-movflags`, `-t` when you limit the
  output, `-shortest`, metadata.
- Global: `-y`, `-n`, `-loglevel`, `-stats`, `-progress`, `-nostdin`,
  `-filter_complex` (one graph for the whole command) [S1].

Trap: `-r 30 -i in.mp4` changes nothing useful on a normal file, it
forces how the input timestamps are read. `-i in.mp4 -r 30` converts
the output rate. Write the one you mean; to change the rate of a file
use the `fps` filter (frame-rate-conversion.md).

```sh
ffmpeg -i in.mp4 -t 2 -c copy first2s.mp4
ffmpeg -t 2 -i in.mp4 -c copy first2s-in.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 first2s.mp4
```

Both write 2.08 s: the copy keeps whole audio packets, so a copy is
never exact to the frame. `-t` as an input option limits what is
read; as an output option it limits what is written. `-to` and `-t`
are exclusive and `-t` wins when both are given [S1].

## Time syntax

A time is `HH:MM:SS.ms`, `MM:SS`, or plain seconds such as `93.5`;
`-ss 00:01:33.5` and `-ss 93.5` are the same [S8]. A negative `-sseof`
counts back from the end of the input [S1].

Default: seconds with a decimal for scripts; clock form for people.
Depart when: a frame number matters. Then convert once, in code:
frame N at 25 fps is `N/25` seconds, and a cut at a time that falls
between frames lands on the next frame boundary.

## Defaults FFmpeg picks for you

- Stream choice: one video (the highest resolution), one audio (most
  channels), one subtitle (first), unless you give `-map` [S18][S1].
- Codec: the container's default encoder, which for `.mp4` is
  `libx264` here, with `-crf 23` and `-preset medium` [S12].
- Pixel format: whatever the source has, so a 4:4:4 or 10-bit source
  gives a file many phones refuse (pixel-formats-profiles-faststart.md).
- Overwrite: it asks. With `-nostdin` or no terminal it waits or
  fails, so a script passes `-y` or `-n` on purpose.
- Metadata and chapters are copied from the first input unless
  `-map_metadata -1` or `-map_chapters -1` is given.

```sh
ffmpeg -i in.mp4 -map 0:v:0 -map 0:a:0 -map_metadata -1 \
  -map_chapters -1 -c copy clean.mp4
```

Strip metadata before a client hand-off when the source carries an
encoder name or a location tag; check with `ffprobe -show_format`.

## Logging and exit codes

- `-loglevel warning` shows what matters; `error` for scripts that
  read stderr; `info` while diagnosing; `debug` only to a file.
- `-stats` prints progress; `-nostats` silences it; `-progress
  pipe:1` prints machine-readable `key=value` blocks for a script
  [S1].
- Exit 0 means FFmpeg finished, not that the output is good: a wrong
  map or a silent audio stream still exits 0 (judging-an-ffmpeg-
  output.md).

```sh
ffmpeg -i in.mp4 -t 1 -c copy -progress pipe:1 -nostats p.mp4 \
  | grep -E "^(frame|progress)=" | tail -2
```

The last two lines are `progress=continue` and `progress=end`.

## Decision rules

- Rule: when two options conflict, the later one for the same file
  wins; when one is unknown to the build, FFmpeg stops with
  `Unrecognized option` and exit 8 (this is good: it is loud).
- Default: one output per command unless the same decode feeds
  several outputs (it then saves time; see headless-at-scale.md).
- Depart when: the source is huge and each output is slow; then run
  separate commands in parallel (headless-at-scale.md).
- Trap: `-y` on a path that is also an input. FFmpeg opens the output
  for writing while reading it and the source is destroyed. Write to
  a new name, then move.

## Advanced: exit codes, progress and unattended runs

Deepened 2026-12-14 on `ffmpeg 6.1.1-3ubuntu5`; options per the
ffmpeg manual [S13900].

All of these ran:

- A bad `-map` (stream not present) returned 234; an unknown filter
  returned 8; a missing input returned 254. A job script reads the
  code; the text of the error changes between builds.
- `-n` (never overwrite) printed `already exists. Exiting.` and
  returned 0: a script that tests only the code believes the file
  was written. Test that the output exists and probes clean.
- `-progress p.txt` writes `key=value` blocks ending `progress=end`
  (here `speed=15.2x`): a job runner reads these, not the console.
- `-nostdin` stops FFmpeg reading the terminal; always set it in
  scripts and loops, or it eats the loop's input.
- `-benchmark` prints `utime`, `rtime` and `maxrss` at the end
  (`maxrss=111540kB` here): use it to size the rented machine.
- A trailing `?` on a map (`-map 0:a:0?`) skips a stream that may
  not exist instead of failing.

Trap: `-xerror` returned 0 on a clean run; it exists to stop at the
first error, not to report one. Pair it with the exit code.

## Choosing

- One-off by hand: the skeleton above; not a wrapper script.
- A batch of many files: `-nostdin -y -progress` plus a check of
  the output with `ffprobe`; not the exit code alone.
- A file that may lack an audio track: `-map 0:a:0?`; not an
  `-an` fork in the script.
- Near alternative: a Node or Python wrapper that builds the
  argument array (no shell quoting); right once a command grows
  past one screen.
