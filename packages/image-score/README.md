# image-score

A cheap screen for pictures. It scores each candidate picture, puts
them in order and drops the clear failures before the quality reviewer
sees them.

**A score never passes work.** `screen()` always returns
`passes: false`. It orders candidates and removes obvious failures
only; the quality reviewer still judges every picture that is kept.

## Parts

- `py/` is a separate Python job (`score.py`), pinned in
  `requirements.txt`, run offline in tests. TypeScript calls it with
  `scoreFiles()`; tests hand in recorded output through the `Runner`
  port.
- `heuristic` scorer (the default): plain image statistics (sharpness,
  contrast, colourfulness, exposure) into 0..10. It is not a model and
  gives no prompt fit. It catches blank, flat, blurred and badly
  exposed pictures; it cannot tell a good picture from a busy one.
- `imagereward` scorer (optional, `requirements-model.txt`): prompt fit
  after ImageReward. Weights download on first use; tests never call
  it.

## Weights and licences (checked first)

- ImageReward code and weights (`zai-org/ImageReward`): Apache-2.0.
  Used, for prompt fit.
- CLIP ViT-L/14 backbone (OpenAI): MIT. Not needed yet.
- improved-aesthetic-predictor code: Apache-2.0. Method only.
- improved-aesthetic-predictor head weights: no licence stated.
  **Not used.**

The head was trained on AVA, SAC and LAION-logos data, and no
commercial licence is stated for its weights. Because that cannot be
confirmed, the aesthetic score here is the `heuristic` stand-in
behind the same interface. If a head with a clear commercial licence
is found, it is added as another entry in `py/scorers.py`.

## Use

```ts
const scored = await scoreFiles(files, { prompt });
const { kept, dropped } = screen(scored, { minAesthetic: 3 });
```

A picture with no score is kept and ranked last, never dropped.

Tests: `pnpm --filter @payroll/marketing-image-score test` (vitest and
Python `unittest` on generated fixture images with recorded scores).
