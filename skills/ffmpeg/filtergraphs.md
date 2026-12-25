# Filtergraphs

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: writing `-vf`, `-af` or `-filter_complex`, labelling
streams, splitting one source into several branches, and debugging a
graph that will not parse.

## Simple against complex

- `-vf` and `-af` are simple graphs: one input, one output, a chain
  of filters joined by commas. They attach to one output stream.
- `-filter_complex` is a graph of any shape: several inputs, several
  outputs, branches and joins. Its inputs and outputs are labels in
  square brackets [S24][S1].

Rule: use `-vf` while the work is one picture in, one out; use
`-filter_complex` the moment a second input or a branch appears. A
chain mixes `,` between filters and `;` between chains.

Default: put the whole graph in a single `-filter_complex` string,
one chain per line in a script, and map its output labels.

```sh
ffmpeg -i in.mp4 -i logo.png -filter_complex \
  "[0:v]scale=1280:720[bg];\
[1:v]scale=120:-1[lg];\
[bg][lg]overlay=W-w-40:40[v]" \
  -map "[v]" -map 0:a -c:v libx264 -crf 22 -c:a copy ov.mp4
ffprobe -v error -select_streams v:0 \
  -show_entries stream=width,height -of csv=p=0 ov.mp4
```

The probe prints `1280,720`. Each `[name]` is an
output of one chain and the input of another; a label used twice as
an input is an error [S24].

## Branching with split

A source feeds several filters only through `split` (video) or
`asplit` (audio):

```sh
ffmpeg -i in.mp4 -filter_complex \
  "[0:v]split=2[a][b];[a]scale=1080:1920[big];[b]scale=360:640[small]" \
  -map "[big]" -an -t 2 big.mp4 -map "[small]" -an -t 2 small.mp4
```

Two outputs from one decode: faster than two commands and the two
files are the same frames. Trap: a branch left unconnected makes
FFmpeg stop with `Filter ... has an unconnected output`; every label
must be consumed or mapped.

## Order matters

Filters run left to right. Scale before overlay, crop before scale
when you cut away picture, `fps` before `minterpolate`, `format` last
before an encoder that is fussy about pixel format.

```sh
ffmpeg -i in.mp4 -vf "crop=1080:1080,scale=720:720,format=yuv420p" \
  -t 2 -an sq.mp4
ffprobe -v error -show_entries stream=width,height,pix_fmt \
  -of csv=p=0 sq.mp4
```

The probe prints `720,720,yuv420p`.

## Quoting

The shell strips one level of quotes; the filter parser strips
another; the option value a third. In practice:
1. Put the whole graph in double quotes in the shell.
2. Inside, protect `,` and `:` that belong to a value with a
   backslash or single quotes: `drawtext=text='a\, b'` [S8].
3. Wrap a file path with colons or spaces in single quotes inside the
   graph, and escape a Windows-style `C:` colon as `C\:`.
4. For anything longer than three filters, write the graph to a file
   and pass `-filter_complex_script graph.txt`; a stray newline is
   fine in a script file.

```sh
cat > graph.txt <<'G'
[0:v]scale=640:360,
 fps=30,
 format=yuv420p[v]
G
ffmpeg -i in.mp4 -filter_complex_script graph.txt -map "[v]" -t 2 \
  -an g.mp4
```

Trap: a graph that works in a terminal fails in a script when quotes
differ; test the exact string a script will pass, with `echo` first.

## Seeing what the graph does

- `-loglevel info` prints each filter's input and output format and
  every auto-inserted converter. A `scale` or `aresample` you did not
  write is FFmpeg bridging a format mismatch.
- `ffmpeg -h filter=scale` lists every option and default for the
  installed build [S2].
- Timestamps inside graphs: `setpts=PTS-STARTPTS` zeroes a trimmed
  branch; `asetpts=PTS-STARTPTS` for audio. Forgetting this on a
  `trim` branch is the usual cause of a concat that hangs (joining-
  concat.md).

```sh
ffmpeg -i in.mp4 -filter_complex \
  "[0:v]trim=2:4,setpts=PTS-STARTPTS[v];\
[0:a]atrim=2:4,asetpts=PTS-STARTPTS[a]" \
  -map "[v]" -map "[a]" trimmed.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 trimmed.mp4
```

The duration prints as 2.000000.

## Decision rules

- Rule: any filter that needs two inputs or produces two outputs
  forces `-filter_complex`.
- Default: label every stream in a complex graph, even the ones FFmpeg
  could infer.
- Depart when: a graph exceeds a screen: move to a script file.
- Trap: `-vf` together with `-filter_complex` on the same stream is
  rejected; so is `-vf` with `-c:v copy`, which cannot filter [S1].

## Advanced: graphs as files, and errors you meet (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`; option names per the ffmpeg
manual [S13900].

- A graph longer than a screen belongs in a file: `-filter_script:v
  graph.txt` for one stream and `-filter_complex_script graph.txt`
  for a complex graph both ran in this build and read the graph
  from text, with no shell quoting. (`-/filter:v`, named in newer
  manuals, was rejected here: `Unrecognized option`.) A file can be
  kept with the job and compared in review.
- An unknown filter name fails fast: exit code 8 and `No such
  filter` (command-anatomy.md).
- Name every pad (`[v0]`, `[a0]`): a graph with unlabelled pads
  fails with a message about an unconnected output.
- Put `format=yuv420p` last in a video graph so the encoder gets
  what you meant, not what a filter produced.
- `split` makes one copy per output; a branch you forget to
  consume stops the run, so every `[x]` appears once on each side.
- A filter list of this build: `ffmpeg -filters`; per-filter help:
  `ffmpeg -h filter=<name>`, which printed 58 `xfade` transitions.

Trap: shell quoting. A comma inside a filter option must be escaped
in an inline graph and need not be in a graph file; moving the graph
to a file removes that class of failure.

## Choosing

- A one-stream tweak: `-vf` or `-af`; not `-filter_complex`.
- Two inputs or two outputs: `-filter_complex` with labels; not
  chained `-vf` options.
- A graph reused across a batch: a graph file with parameters filled
  by a script; not a long shell string.
