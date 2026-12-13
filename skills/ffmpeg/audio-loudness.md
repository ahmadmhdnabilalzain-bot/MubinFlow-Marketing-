# Audio loudness: loudnorm and ebur128

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: bringing a file to a loudness target, measuring a file, and
checking a delivery before hand-off.

The targets are not set here. Read them from the sound designer's pack:
[levels, ducking and bands](../sound-designer/frameworks/levels-ducking-and-bands.md)
and, for broadcast and cinema, its [spatial and delivery
formats](../sound-designer/frameworks/spatial-and-delivery-formats.md)
and the destination's written spec. The pack's own rule applies:
take a broadcast target from the destination's page, not from memory.
This file is how to hit and prove a target with FFmpeg.

When you need X, read from the line of Y:
- What the numbers mean: "Four numbers".
- Measuring a file: "Measure first".
- Hitting a target: "Two-pass loudnorm".
- A script that builds the command: "The helper".
- Short-term and momentary readings: "ebur128 over time".

## Four numbers

- Integrated loudness (LUFS or LKFS), measured across the whole
  programme with gating; the number a target quotes.
- Loudness range (LRA, in LU), the spread of short-term loudness.
- True peak (dBTP), the highest level after reconstruction, which can
  exceed the sample peak.
- Momentary (400 ms) and short-term (3 s) loudness over time [S29].

EBU R 128 sets -23.0 LUFS for programme loudness with a maximum true
peak of -1 dBTP [S28]. The default targets of `loudnorm` are
different: I = -24, LRA = 7, TP = -2 [S2]. Rule: always pass all
three targets explicitly; never rely on the filter's defaults.

## Measure first

```sh
ffmpeg -loglevel info -i in.mp4 -af \
  loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null - 2>&1 \
  | sed -n '/^{/,/^}/p' > first.json
cat first.json
```

The JSON lists `input_i`, `input_tp`, `input_lra`, `input_thresh`,
`output_*`, `normalization_type` and `target_offset`. Run it on the
final mix (after music and voice are summed), never on a stem. A
steady 440 Hz tone of the test file reads -21.8 LUFS; real speech with
music varies and has a loudness range above 0. Trap: measuring in one run and applying in
another on a file that changed in between.

## Two-pass loudnorm

One pass uses dynamic normalisation, which can pump on speech. Two
passes with the measured values give linear normalisation: a gain
change and a limiter only on peaks, so the dynamics are untouched
[S2].

```sh
ffmpeg -loglevel info -i in.mp4 -af \
  loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null - 2>&1 \
  | sed -n '/^{/,/^}/p' > m.json
node -e '
const m = JSON.parse(require("fs").readFileSync("m.json","utf8"));
const f = ["input_i","input_lra","input_tp","input_thresh","target_offset"];
console.log(f.map(k => k + "=" + m[k]).join(" "));'
ffmpeg -i in.mp4 -af "loudnorm=I=-14:TP=-1:LRA=11:\
measured_I=$(jq -r .input_i m.json):\
measured_LRA=$(jq -r .input_lra m.json):\
measured_TP=$(jq -r .input_tp m.json):\
measured_thresh=$(jq -r .input_thresh m.json):\
offset=$(jq -r .target_offset m.json):linear=true:print_format=summary" \
  -c:v copy -c:a aac -b:a 192k -ar 48000 ln2.mp4
```

(`jq` is in the bench image; the helper in `scripts/` does the same
without it.) `linear=true` is the default but reverts to dynamic when
the target LRA is below the source LRA or when the gain would push
the peak above the target; the summary line `Normalization Type:`
says which happened [S2]. On the test tone the summary printed
`Linear`; on a 20 s noise test whose loudness range (11.9 LU) was above
the 11 LU target it printed `Dynamic`. Rule: check that line, and
the `Output Integrated` and `Target Offset` lines, on every job.

Always set the output sample rate: the filter upsamples to 192 kHz
internally to find true peaks and leaves the output at that rate
unless told otherwise [S2]. Here `-ar 48000`.

Depart when: a mono file to be played on stereo: `dual_mono=true`
[S2]. Trap: copying measured values from another file.

Verify on the output file, not the plan:

```sh
ffmpeg -loglevel info -i ln2.mp4 -af \
  loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null - 2>&1 \
  | sed -n '/^{/,/^}/p' | jq -r '"I=" + .input_i + " TP=" + .input_tp'
```

The result is within 0.5 LU of -14 and its true peak at or below -1.
Rule: accept within 1 LU of the target and below the ceiling;
tighter only if the destination says so [judgment]. Encoding adds up
to 1 dB of overshoot, so measure after the encode (the sound-designer
file says the same).

## The helper

`scripts/loudnorm-pass2.mjs` takes the first-pass JSON and prints the
second-pass `ffmpeg` command, and refuses a silent input or a
measurement it cannot use; see [scripts](scripts/README.md).

## ebur128 over time

For loudness through the film (does the voice sit at the right level
in each scene?):

```sh
ffmpeg -loglevel info -i in.mp4 -af ebur128=peak=true:framelog=info \
  -f null - 2>&1 | grep "Summary" -A 12 | sed -n 1,14p
```

The summary lists `I`, `LRA`, `LRA low`, `LRA high` and the true peak
[S2][S29]. For the time series, parse the per-100 ms `M:` and `S:`
lines. A short-term value above the destination's maximum short-term
in any 3 s window is a failure even when the integrated value passes
[S28][S29][judgment].

Rule: ebur128 to inspect, loudnorm to correct; they use the same
measurement, but only loudnorm changes audio.

## Decision rules

- Rule: all three targets explicit; two-pass for files; measure after
  encoding.
- Default: read the target from the sound designer's sheet; use
  `linear=true` with measured values.
- Depart when: a live stream: one-pass dynamic. A loudness target
  above -14 LUFS: decline it (sound-designer pack).
- Trap: normalising a mix that has not been mixed: loudnorm cannot
  fix a buried voice. Level the voice first (audio-mixing-and-
  ducking.md).
