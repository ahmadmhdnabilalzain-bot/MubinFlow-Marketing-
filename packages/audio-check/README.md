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

## Voice and music apart

`separate(input, outDir, { download })` runs `py/separate.py`, a separate
Python job, and returns `{ vocals, instrumental }` stems. The code is
nomadkaraoke/python-audio-separator (MIT, pinned in
`py/requirements.txt`) running the `htdemucs.yaml` Demucs model. Weights
licence: the htdemucs weights are MIT. Weights are kept in
`.cache/separator/` (never committed) and fetched only with `download`.

- **Clean a voice-over.** Use the `vocals` stem of a client recording.
- **Duck music under speech.** `duck(music, voice, out)` side-chains the
  voice onto the music with ffmpeg; no model needed.
- **Check a track has no voice.** `checkVoiceFree(file, workDir)` splits
  it and passes only if the voice stem sits at least 25 dB below the
  track (`marginDb` to change). A silent voice stem passes.

Tests run offline: the job has a `stub` backend that splits by frequency
with numpy, and the Python tests run with
`python3 -m unittest discover -s py`. No real model is run in tests, so
separation quality of the real backend is not measured here.

**Arabic forced alignment: not added.** The common MMS aligner weights
are non-commercial. A possible alternative, an Apache-2.0 Arabic
wav2vec2 CTC model, was not confirmed or tried here, so alignment stays
as it is (Whisper word times).
