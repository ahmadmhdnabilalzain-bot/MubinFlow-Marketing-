# Generation metrics: flicker, identity, drift, seeds, reproducibility

Read when a generated clip or set must be accepted on a number as well as
on the eye, or when a redo must reproduce an earlier result. The eye pass
comes first and a clean number never raises a level
([audit the first attempt](../../playbooks/audit-first-attempt.md)).
Verified: 2026-12-14. Tags: [S#] source; [judgment] pack rule; [run here]
executed on this host (FFmpeg 6.1.1, Node 22, Python 3.11); [not run].

## What was run, and what was not

- Run here: per-frame mean luma through `signalstats`, fed to
  `scripts/flicker-index.mjs`; SSIM and PSNR through `ssim` and `psnr`; a
  seeded `noise` filter to show same seed, same bytes.
- Not run: an identity embedding (no model weights on this host); VBench
  (needs GPU and weights) [S7423]; seeds on a real diffusion pipeline
  (no GPU). Their method is given from documentation.

## 1. Flicker: a brightness jump between frames

Method: `ffmpeg -i clip.mp4 -vf signalstats,metadata=print:key=lavfi.
signalstats.YAVG:file=y.txt -f null -`, then
`node scripts/flicker-index.mjs y.txt`. The script takes the second
difference of the mean-luma series, so a slow deliberate fade scores near
zero, and reports the rms jump as per cent of mean luma.

Run here, 24 fps, 4 s, synthetic noise on grey:

| Clip | Index | Verdict |
| --- | --- | --- |
| steady | 0.002 | pass |
| slow ramp over 4 s | 0.62 | pass |
| 0.5 Hz drift, about 2 per cent | 1.05 | pass |
| 7 Hz, about 1 per cent | 2.92 | warn |
| 7 Hz, about 2 per cent | 6.50 | fail |
| 7 Hz, about 4 per cent | 13.73 | fail |

Limits warn 1.5 and fail 4.0 are [judgment] from those clips. Mean luma is
quantised to whole numbers by `signalstats`, so a very slow ramp scores a
little above zero; do not read the second decimal. Run it on a clip you
trust first and compare. VBench names "temporal flickering" and "subject
consistency" among its separate quality dimensions [S7423]; that suite
needs a GPU and is [not run].

Trap: a generated clip with camera motion or a real light change moves
mean luma; the index is a screen, not a verdict. Check the frames at the
worst spot. Trap: `signalstats` reads the whole frame; a flicker in a small
region needs a crop first.

## 2. Photosensitivity on generated video

Generated clips can strobe. Count flashes per second, not index; see
[hearing and accessibility](
../../../sound-designer/library/hearing-accessibility/index.md)
and `quality-reviewer/scripts/flash-window.mjs`. Run here: a 4 Hz square
flash gives 8 transitions per second, four flashes: fail; 2 Hz gives two
flashes: pass.

## 3. Identity and consistency

Method [not run]: take a face or product crop from each frame or each set
picture; get an embedding from one fixed model; report cosine similarity to
the reference crop. Choose a model whose licence allows the use
([licences](open-weights-licences.md)); face-recognition weights are often
non-commercial. Starting points [judgment]: report the minimum over the
set, not the mean, because one drifted frame spoils a film; set the pass
line from three real accepted pictures of the same product, not from a
number in a paper. Always pair it with an eye check of logo, label and text.
Trap: the embedding passes a face that looks like the person but is not
the person; likeness approval is a consent matter
([people and consent](../../playbooks/people-and-consent.md)).

## 4. Drift in a restyle or an extend

Restyle (video to video) and extend can drift from the source. Compare each
output frame with its source frame. Run here, on a 320 by 180 test pattern:
a blur of sigma 1 gives SSIM 0.93; a hue shift of 40 degrees alone gives
0.88 (ssim "All" averages the colour planes too, so a pure colour change
registers); a blur of sigma 3 plus the hue shift gives 0.72 and PSNR 17.8 dB.
Read the frame series (`stats_file`), not the mean: where the line falls is
where the model lost the source. Starting point [judgment]: structure-keep
jobs (a graded look over a real shoot) want SSIM at or above 0.9 on the
luma plane; a full restyle expects lower and is judged by eye. A colour
shift is intended in a restyle, so read Y alone for structure and compare
colour separately
([match a re-encoded delivery](../../playbooks/match-reencoded-delivery.md)).

## 5. Seeds and reproducibility

- A seed fixes the starting noise. The diffusers guide says: use a CPU
  `Generator` when reproducibility matters; CPU random numbers are more
  stable across machines; a GPU generator samples on-device and can
  diverge [S7404]. [not run]
- Run here: FFmpeg's `noise` filter with seed 7 twice gave the same MD5;
  seed 8 gave a different one. This shows the idea, not a diffusion run.
- In ComfyUI the seed sits in the sampler node and is saved in the output
  file's graph [S7400]. A "control after generate: randomise" setting
  changes it each run; set it to fixed before a redo.
- Rule [judgment]: a result is reproducible only with the same weights
  file, library versions, card family, resolution, steps, sampler,
  prompt and seed. Record all of them. A different card class or a library
  update can change pixels with the same seed; keep the file, not only the
  recipe.

## 6. Choosing

- Flicker index fits: a first screen of every generated clip; not a
  judge of a moving light.
- SSIM and PSNR fit: drift against a source; not a clip with no source.
- An identity embedding fits: a set of 30+ pictures of one subject; not a
  hero shot, where the eye and the client decide.
- VBench fits: comparing two models on a fixed prompt set once; not
  shot-by-shot acceptance.
- A fixed seed fits: a redo of one shot; not a promise that a new model
  version will reproduce an old look.
