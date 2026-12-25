# Running FFmpeg headless and at scale

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: unattended or batch encodes on a rented machine, parallel
jobs, logs, exit codes, error handling and reproducible commands.

## The headless defaults

Every scripted FFmpeg call starts the same way:

```sh
ffmpeg -nostdin -hide_banner -loglevel warning -y -xerror \
  -i in.mp4 -t 2 -c:v libx264 -crf 22 -c:a aac out.mp4
echo "exit $?"
```

It prints `exit 0`. `-nostdin` stops FFmpeg reading the terminal (a
job in a script or under `xargs` otherwise stalls or eats the next
input line); `-xerror` makes the first error end the run [S1].
`-y` or `-n` is chosen on purpose (command-anatomy.md).

## Exit codes and what they miss

```sh
ffmpeg -nostdin -loglevel error -i no-such-file.mp4 out.mp4 \
  || echo "missing input: exit $?"
ffmpeg -nostdin -loglevel error -i in.mp4 -vf nosuchfilter -f null - \
  || echo "bad filter: exit $?"
```

A missing input exits 254 and a bad filter 8 here: the number varies
with the cause, but any non-zero value is a failure [S1]. A decode problem alone
does not stop
the run: `-max_error_rate` sets the fraction of failing frames above
which FFmpeg exits 69; the default is 2/3, which is far too tolerant,
so a script sets `-max_error_rate 0.01` for a file that must be clean
[S1].

Rule: treat exit 0 as "FFmpeg finished", then probe the output (analysis-
ffprobe.md, judging-an-ffmpeg-output.md). A job is accepted by its
checks, not by its exit code.

## Logs and reports

```sh
FFREPORT="file=job1.log:level=32" ffmpeg -nostdin -loglevel warning \
  -i in.mp4 -t 1 -c:v libx264 -crf 22 -an out1.mp4
test -s job1.log && head -1 job1.log | cut -c1-30
```

`FFREPORT` (or `-report`) writes a full log to a file, starting with
the start time and the command line, at the level given (32 is info)
[S1]. Keep the log
and the exact command with each output. Trap: logs from parallel jobs
written to one file or the default name in the same second: give each
job its own `file=`.

## Reproducible jobs

A reproducible job writes down what produced the file:
1. The exact command, as an array, not retyped.
2. `ffmpeg -version` first line and the build options (`ffmpeg
   -buildconf` is long; the first line and `--enable-gpl` and the
   libraries used are enough).
3. The input file's hash and probe JSON.
4. The output's hash and probe JSON.

```sh
mkdir -p job
{ echo '{"cmd": "ffmpeg -i in.mp4 -t 2 -c:v libx264 -crf 22 out.mp4",'
  echo " \"ffmpeg\": \"$(ffmpeg -version | head -1)\","
  echo " \"input_sha256\": \"$(sha256sum in.mp4 | cut -d' ' -f1)\"}"
} > job/manifest.json
jq -r .input_sha256 job/manifest.json | cut -c1-12
```

Same inputs, same FFmpeg and the same options give the same file on
the same machine; across machines, thread counts and CPU instructions can
change an encode's bytes slightly without changing its quality
[judgment]. Pin the build on the render machine, and compare by
probe and metrics, not by hash.

## Threads

Encoders take threads automatically. Rule: one big job per machine
uses every core (`-threads 0`, the default); several jobs in parallel
share them, so give each `-threads N` with N = cores / jobs, or the
jobs fight and run slower than in sequence [judgment]. Filter graphs
have `-filter_threads` and `-filter_complex_threads` [S1]. x265 has
its own pool: `-x265-params pools=N` (encoding-h265.md).

```sh
ls *.mp4 | head -3 | xargs -P 2 -I{} ffmpeg -nostdin -loglevel error \
  -i {} -t 1 -c:v libx264 -crf 24 -threads 2 -an par-{}.mp4
ls par-*.mp4 | wc -l
```

The count is 3 (the sources are `a.mp4`, `b.mp4` and `in.mp4`). `-P 2` runs
two at a time. Trap: `xargs` without `-nostdin` on `ffmpeg`: the first
job swallows the rest of the file list.

## Progress for a supervisor

`-progress pipe:1 -nostats` prints `key=value` lines (frame, fps,
out_time, speed, progress) a supervisor can parse (command-
anatomy.md) [S1]. `-stats_period 5` slows the updates. A speed under 1x
for a live-rate job, or no change in `out_time` for 60 s, is a stall:
stop it and look at the log.

## Disk and temporary files

- A two-pass log (`-passlogfile`) is per job (rate-control-and-
  gop.md); an `.mbtree` file is part of it.
- ProRes and image sequences are large: check free space against an
  estimate from a 10 s sample (encoding-prores-and-masters.md).
- Write to a temporary name and rename on success, so a crashed job
  leaves no file that looks finished:

```sh
ffmpeg -nostdin -loglevel error -i in.mp4 -t 2 -c:v libx264 -crf 22 \
  -an -f mp4 out.tmp && mv out.tmp out-final.mp4 && echo renamed
```

(`-f mp4` is needed because `.tmp` names no format.)

## Decision rules

- Rule: `-nostdin`, explicit overwrite, own log per job, exit code
  plus output checks, temp name then rename.
- Default: sequential jobs with all threads; parallel only with
  thread budgets.
- Depart when: a batch of short clips: parallel with `xargs -P` and
  per-job threads.
- Trap: a job that "succeeded" at exit 0 and wrote a 0-byte or
  silent file.

## Advanced: parallel against threaded (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`, four cores, four encodes of the
same 6 s 720p source (libx264, medium, CRF 23):

| Run | Wall time |
|---|---|
| one after another, `-threads 4` each | 9.8 s |
| four at once, `-threads 1` each | 7.4 s |
| four at once, default threads | 7.4 s |

- Running jobs side by side finished 24% sooner than running them
  one by one with all cores each, because one encode cannot keep
  four cores busy.
- The outputs had the same size (3,166,625 bytes) but not the same
  bytes: x264 writes its settings, including the thread count, into
  the stream. Compare outputs with `framemd5`, not `cmp`
  [S13900].
- Cap parallel jobs at the core count; more only adds memory use.
  Use `xargs -P` or a job queue; set `-nostdin` in each.
- Memory: read `maxrss` from `-benchmark` on one job (command-
  anatomy.md) and multiply by the parallel count.

Trap: a script that starts every job at once. Ten large jobs on four
cores run no faster than four and may run out of memory.

## Choosing

- Many short files: parallel jobs, one per core, `-threads 1`; not
  one job at a time, which leaves cores idle.
- One long file: default threads; not splitting, which costs joins.
- A long file on several machines: split at keyframes, encode each,
  join with the concat demuxer (joining-concat.md); not on one box
  unless time forces it.
