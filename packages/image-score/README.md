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
- `aesthetic` scorer (optional): the licensed head above.
- `imagereward` scorer (optional, `requirements-model.txt`): prompt fit
  after ImageReward. Weights download on first use; tests never call
  it.

## Weights and licences (checked first)

- ImageReward code and weights (`zai-org/ImageReward`): Apache-2.0.
  Used, for prompt fit.
- Aesthetic head `sac+logos+ava1-l14-linearMSE.pth`, distributed
  inside christophschuhmann/improved-aesthetic-predictor, whose
  LICENSE is Apache-2.0; the weights come under it. Used.
- CLIP ViT-L/14 image backbone (OpenAI), via open_clip_torch: MIT.
  Used.

**What the aesthetic score means.** The head was trained on AVA and
on LAION-derived data (SAC and logos). It scores average liking: how
much people on average like a picture. It does not score brand fit,
and a high score is not a reason to pass work.

The `aesthetic` scorer: `python3 py/score.py --download` fetches the
head into a cache folder outside the repository
(`IMAGE_SCORE_CACHE`, default `~/.cache/mubinflow/image-score`) and
keeps it only if its SHA-256 matches the pinned value. Nothing is
downloaded unless asked. Install `py/requirements-aesthetic.txt` in
a venv and set `IMAGE_SCORE_PYTHON` to that venv's python. When the
weights or packages are absent, `aesthetic` returns the statistics
scorer's numbers and marks them `scorer: "heuristic"` with
`fallback: "weights-absent"` (or `"packages-absent"`).

## Use

```ts
const scored = await scoreFiles(files, { prompt });
const { kept, dropped } = screen(scored, { minAesthetic: 3 });
```

A picture with no score is kept and ranked last, never dropped.

Tests: `pnpm --filter @payroll/marketing-image-score test` (vitest and
Python `unittest` on generated fixture images with recorded scores).

One optional test runs the real head when `IMAGE_SCORE_PYTHON`
points at a venv with the weights; otherwise it is skipped.
