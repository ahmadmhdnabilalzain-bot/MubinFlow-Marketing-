# captions

Word-timed captions for Arabic and English, and dead-air cuts that do
not clip a word. A Python job (`py/`) transcribes and finds speech; the
TypeScript wrapper checks every answer with zod and writes the files.

## What it gives

- A word list (`WordList`: text, start, end, score) from WhisperX
  (BSD-2-Clause), which aligns each word to the sound. If WhisperX is
  missing or fails, faster-whisper (MIT) runs instead and the reason is
  kept in `fallbackReason`. `--engine` names one engine and then there
  is no fallback.
- `wordsToCues` groups words into captions: a sentence end or a pause of
  0.8 seconds ends one, and so do the length limits (fewer characters for
  Arabic). Cues never overlap and run forwards, so they are exactly what
  `packages/motion-html` `captions` reads (`{ text, start, end }`).
- `toSrt` and `toVtt`. Arabic stays in written order; players apply the
  right-to-left rules.
- Speech spans from Silero VAD (MIT), and `planCuts`: the parts to
  keep. Each span is widened to take in every word that touches it and
  given a lead (0.12 s) and a tail (0.25 s), so a cut never lands on a
  word or clips its ending. Silence shorter than 0.6 s is left alone.
- `wordErrorRate`: errors over reference words, after dropping case,
  punctuation, Arabic vowel marks and the usual alef, yeh and teh
  marbuta spellings.

## Model weights

The code licences above are not the weights' licences. The default
Whisper models are published by OpenAI under MIT; the Arabic alignment
model WhisperX downloads for `ar` is a wav2vec2 model whose licence must
be read on its model page before a client deliverable relies on it. The
Silero VAD weights ship inside the `silero-vad` package under MIT. Use
no model whose weights are non-commercial.

## Accuracy check

`accuracy/fixtures.json` holds one reference line per language and one
answer per engine; `py/accuracy.py` scores them into
`accuracy/results.json`. **The answers in the fixture were written for
the test. They are not the output of a real engine run**, so the saved
rates show that the check works, not which engine is better.
To record the real comparison, put `en-offer.wav` and `ar-offer.wav`
(clips of someone reading the reference lines) in a folder and run
`python py/accuracy.py --live <folder> --model small`; this downloads
the models.

## Run

```
python3 -m venv .venv && .venv/bin/pip install -r py/requirements.txt
CAPTIONS_PYTHON=$PWD/.venv/bin/python pnpm test
.venv/bin/python -m pytest py/tests
```

## Tests

Offline, with no model and no network. TypeScript tests read recorded
answers (`tests/fixtures`, via the `recorded` option). Python tests
replace the engines with stand-ins and score the recorded answers. The
real engines have not been run in this package's tests; the first live
run is the accuracy step above.

