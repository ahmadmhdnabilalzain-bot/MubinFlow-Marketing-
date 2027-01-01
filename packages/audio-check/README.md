# audio-check

Reads a finished voice or spot back, with no person listening. Given an
audio file and its script (English or Arabic) it transcribes the audio
with an open speech-to-text model run locally, compares the two word by
word, and measures loudness against a target.

- **Read-back.** Whisper weights through `@huggingface/transformers`
  (Apache-2.0), read from `packages/audio-check/.cache/` and never
  committed. Nothing is downloaded unless `--download` is given. Both
  sides are normalised first: Arabic marks and letter forms, digits of
  every script, numbers said in words, punctuation and case. The report
  lists missing, extra and changed words with their times.
- **Loudness.** Integrated loudness and true peak (EBU R128) through
  ffmpeg's `ebur128` filter, against a target given in the input.
- **Verdict.** `passed`, `failed` or `unsure`; `failed` wins over
  `unsure`. A word error rate up to 0.08 passes, above 0.25 fails, and
  between is unsure (both limits can be set). No transcript (weights
  absent) or a measurement that did not run is `unsure`, never a pass.
  A line that fails is avoided or left out by the caller; this package
  does not rewrite it.

```
pnpm --filter @payroll/marketing-audio-check check -- spot.wav \
  --script script.txt --lang ar --lufs -16 --tp -1 [--tol 1] [--json]
```

Exit code 0 only on `passed`. In code: `checkAudio(input, { transcriber })`;
the `Transcriber` port lets tests hand in recorded answers. The weights
test skips with a reason when `.cache/Xenova/whisper-small` is absent.
Arabic number words are handled for 0 to 999 in simple forms; anything
the normaliser cannot fold shows up as a difference, which pushes the
verdict toward `unsure` or `failed`, the safe side.

## Frozen stems

`freezeStems(files)` records the hash of each approved stem,
`changedStems(lock, files)` names any that changed or is gone, and
`equalLoudness(a, b, dir)` brings two versions to one loudness so they
can be compared (LEDGER 5ap).
