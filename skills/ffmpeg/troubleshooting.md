# Troubleshooting

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: a command that fails, or an output that is wrong, with the
first check for each.

When you need X, read from the line of Y:
- An error message: "Errors and what they mean".
- Output wrong though FFmpeg exited 0: "Wrong output".
- A first-aid kit of diagnostic commands: "Diagnostics".

## Errors and what they mean

| Message | Cause | Fix |
|---|---|---|
| `Unrecognized option` | flag unknown to this build | `-h`, version |
| `No such filter: 'x'` | filter not compiled | `-filters` list |
| `Stream map 'x' matches no streams` | wrong map | probe, add `?` |
| `Option x not found` or ignored | wrong place | option order |
| `width not divisible by 2` | odd size, yuv420p | `scale=-2` |
| `Invalid argument` at output | codec/container mismatch | change `-c` |
| `Too many packets buffered` | uneven streams | `-max_muxing_queue_size` |
| `Conversion failed!` | upstream error above it | read the lines above |
| `Discarding ID3` etc. | harmless notes | ignore |
| `Past duration too large` | timestamp oddity | ignore if short |

Rule: read the first error, not the last line. The last line,
`Conversion failed!`, is a summary; the cause is a few lines above.

```sh
ffmpeg -nostdin -loglevel error -i in.mp4 -vf "scale=101:101" \
  -c:v libx264 -pix_fmt yuv420p -f null - || echo "exit $?"
```

The odd-size case prints `width not divisible by 2 (101x101)` and
exits with 187; the cure is `scale=-2` or `scale=102:102`.

## Wrong output

- Plays in the desktop player, fails on the phone: pixel format
  (4:4:4 or 10-bit), HEVC without `hvc1`, or a level too high
  (pixel-formats-profiles-faststart.md).
- Colours wrong: tags, range, or a missing conversion (colour-tags-
  and-range.md).
- Wrong audio track: no `-map` on a multi-audio source (stream-
  selection-and-map.md).
- Picture frozen at a join: a mismatched clip, or timestamps not
  zeroed (joining-concat.md).
- Audio out of sync: variable rate, or a copy cut (timestamps-and-
  variable-frame-rate.md, cutting-and-stream-copy.md).
- File too large or too small: wrong rate-control mode, or CRF on
  a different scale (rate-control-and-gop.md).
- Captions boxes or missing letters: font (arabic-captions-libass.md).
- Logo vanished: overlay input ended (overlays-and-logos.md).
- Output 0 bytes or tiny: the job failed; check the exit code and log
  (headless-at-scale.md).

## Diagnostics

```sh
ffmpeg -hide_banner -version | sed -n 1,2p
ffmpeg -hide_banner -h encoder=libx264 | sed -n 1,3p
ffmpeg -hide_banner -filters 2>/dev/null | grep -c " zscale " || true
ffmpeg -hide_banner -encoders 2>/dev/null | grep -E -c "libx264|libx265" || true
ffmpeg -hide_banner -h filter=loudnorm | sed -n 1,3p
```

The first line gives the build, the others the encoders and filters
present; run these on the render machine at the start of a session
(test-bench.md).

Isolation steps for a bad output:
1. Reproduce on a 10 s sample of the input with `-t 10`.
2. Remove filters one by one; the fault leaves with the guilty one.
3. Run with `-loglevel debug` into a file and search the first
   warning.
4. Replace the encoder with `libx264 -crf 18` to see whether the
   fault is the source or the encode.
5. Probe the input, not just the output: the fault may be upstream.

```sh
ffmpeg -nostdin -loglevel debug -i in.mp4 -t 1 -f null - 2> dbg.log
grep -c "" dbg.log
```

## When the same command differs between machines

Different FFmpeg builds, filters and libraries change results: a
missing HarfBuzz changes Arabic shaping, an older build lacks an option.
Rule: pin the FFmpeg version for a project and record it in the job
manifest (headless-at-scale.md). Trap: testing on the desk and
rendering on a rented machine with another build; run the frame
test on the render machine first.

## Decision rules

- Rule: read the first error; isolate by removing parts.
- Default: reproduce on a short sample with `-v debug` to a file.
- Depart when: a crash or a hang (not an error): a bug report with
  the sample and the build.
- Trap: changing three things at once.

## Choosing

Deepened 2026-12-14 on `ffmpeg 6.1.1-3ubuntu5`. Exit codes seen:
bad `-map` 234, unknown filter 8, missing input 254 (command-
anatomy.md); `-n` with an existing output returned 0 and wrote
nothing [S13900].

- A failure with an error text: search the text in the manual and
  this file; not a guess at a flag.
- A wrong-looking output with no error: probe the output and the
  input and compare the four colour tags, rate and size first;
  not a re-encode with other settings.
- A command that differs between machines: compare
  `ffmpeg -version` and `-buildconf`; not the command text.
- A hang in a script: add `-nostdin`; not a longer timeout.
