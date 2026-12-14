# Open generation: index

Unit H7 (U-open-generation-stack). Read this to find the file for a job
made on open models and rented GPUs. Verified: 2026-12-14. The hosted
route stays the default; these files say when to leave it.

## Frameworks

- [ComfyUI workflows](comfyui-workflows.md): the graph, the queue, the API
  routes, what to save, custom-node risk.
- [Conditioning](conditioning.md): ControlNet, IP-Adapter, scales, canny
  thresholds, and when a reference is enough.
- [LoRA training](lora-training.md): data and its licence, captions, rank,
  steps, the test grid.
- [Open models and hosting](open-models-and-hosting.md): the video and
  image models, GPU hosts and prices, cold start, cost per accepted clip.
- [Open-weights licences](open-weights-licences.md): the gate and the
  table, before any model is used.
- [Generation metrics](generation-metrics.md): flicker index, identity,
  drift, seeds and reproducibility.
- [Edit limits and image to 3D](edit-and-3d.md): inpaint, outpaint,
  relight, mesh drafts, upscale and interpolation.

## Playbook

- [An open-stack run](playbook-open-generation-run.md): brief to hand-in,
  gate, two worked examples (one ends the run).

Script: [flicker-index](../../scripts/flicker-index.mjs). Questions:
`evals/generation-specialist/open-generation-questions.md`.
Shared: [ffmpeg](../../../ffmpeg/SKILL.md) analysis,
[blender](../../../blender/SKILL.md), [media-generation](
../../../media-generation/SKILL.md).

## What this unit did not close

- No model, GPU or training was run; every pipeline claim is the
  documentation's. First job: time one real clip and one real LoRA and
  replace the [assumed] numbers.
- Identity embeddings, VBench and a seed test on a real pipeline were not
  run. Weight terms for TRELLIS, Real-ESRGAN and the enhancers are unread.
- The FLUX licence files were not opened (access error); the owner decides.
- Higgsfield-side gaps (T55 release watch, T65 tools outside the route,
  T68 alternatives in the plan) belong to another unit.
