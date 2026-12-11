# Cut-out (matte) scripts

Our own Python beside the TypeScript in `src/matte-*.ts`. The model is
BiRefNet (ONNX, run with onnxruntime); licences are in the header of
`matte_core.py`.

- `matte.py still|film IN OUT --model PATH` cuts a subject out and
  prints one JSON line. A still gives `cut.png` (RGBA) and `alpha.png`;
  a film gives a folder of RGBA frames and, with `--encode`, a ProRes
  4444 file with alpha.
- `matte_runpod.py` is the RunPod serverless worker for a film; the
  `Dockerfile` builds its image. Nothing here starts a paid job.
- `make_standin.py` makes the stand-in photograph the tests use.
- `proof/` holds frame dumps of the stand-in cut out on the CPU.

Needs `onnxruntime`, `numpy` and `pillow`, and `ffmpeg` for film. Fetch
the model file named in `matte_core.py` (`MODEL_URL`, sha256 pinned) and
set `MARKETING_MATTE_MODEL` to its path.
