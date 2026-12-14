# Stable Diffusion and Flux workflows on open weights

Verified: 2026-12-14

When you need X, read from the line of Y:
- Which Flux or SDXL file for which job: "Models and files".
- The settings that differ by variant: "Rule" and "Start".
- Can it be used on a paid job: "Licences".
- Which route for which brief: "## Choosing".

## What it is

The open image family a rented GPU can run: Stable Diffusion XL and its
inpaint checkpoints, and Flux from Black Forest Labs in several
variants. The files and the graphs differ by variant; the wrong
setting on the right model gives grey or burnt pictures. This file is
read from the vendors' pages and documentation. Ran here: `diffusers`
0.43 and a CPU build of PyTorch were installed and a tiny test
checkpoint was tried; it failed to load (its index names a Flax
component), so no pipeline ran. Nothing generated; no GPU. The ComfyUI
graph and API are in `library/open-generation/comfyui-workflows.md`
(`../open-generation/comfyui-workflows.md`).

## Models and files

- Flux [schnell] is timestep-distilled: guidance 0, 4 steps, prompt
  length capped at 256 tokens in diffusers; Apache 2.0 [S10833] [S10831].
- Flux [dev] is guidance-distilled: guidance 3.5, about 50 steps, no
  prompt-length cap in the example [S10833]. Weights non-commercial [S10830].
- Flux Fill [dev] inpaints and outpaints (example max sequence length
  512); Canny and Depth variants take a control image (example steps 50
  and 30, guidance 30 and 10); Redux makes variations from an image;
  Kontext edits by instruction [S10833] [S10831]. All under the dev
  licence [S10831].
- ComfyUI: the Flux example names the diffusion model, the text encoders
  (`clip_l` and `t5xxl`, an fp8 version for less memory), the VAE, and
  the folders each goes in; a single-file fp8 checkpoint loads with
  the usual Load Checkpoint node and CFG must be 1.0 [S10835].
- SDXL base 1.0 is a latent diffusion model with two text encoders; a
  refiner can finish the denoise; the base alone works; CreativeML Open
  RAIL++-M licence [S10836]. A diffusers SDXL inpainting checkpoint exists
  [S10834].
- Inpaint masks: white is filled, black is kept; a blurred mask softens
  the join [S10834].

## Rule

Rule: set guidance and steps per variant, never by habit.
Start: schnell 4 steps, guidance 0; dev 28 to 50 steps, guidance 3.5;
test the first picture at a small size, then raise.
Depart when: the brief has Arabic text in the picture; open Flux and
SDXL do not hold it; use the hosted route and the Arabic text test
(`playbooks/arabic-text-model-test.md`).
Trap: using dev's guidance (3.5) on schnell: burnt, over-saturated
output; the example says guidance must be 0 [S10833]. Trap: CFG above
1.0 on the single-file Flux checkpoint [S10835]. Trap: an fp8 weight to
fit a card, then comparing quality with the full file: fp8 "might reduce
quality a tiny bit" [S10835]; test both on the first brief.
[judgment: 28 to 50 steps for dev is a starting band; the example uses
50.]

## Licences

- Schnell: Apache 2.0, usable on a paid job with the notice [S10831].
- Dev, Fill, Canny, Depth, Redux, Kontext and Krea weights: the
  non-commercial licence. Non-commercial means no direct or indirect
  payment arising from the use; use for revenue-generating activity or
  with direct impact on end users is not non-commercial [S10830].
  Outputs may be used for any purpose except as the licence prohibits;
  there are duties to keep content filters or review output, and to
  disclose AI use where the law requires [S10830]. A commercial licence
  is sold by usage [S10831]. Rule: a paid agency job does not run on
  the dev weights without a commercial licence from the maker (needs
  the owner).
- Stable Diffusion family: free under USD 1M annual revenue, affiliates
  counted; above, an enterprise licence [S10832]. Check the revenue
  of the agency and the client; see
  `../open-generation/open-weights-licences.md`.

## Choosing

- Fits schnell: fast concept boards, drafts, a mask-driven background
  fill when the licence must be clean.
- Fits dev, Fill, Canny: research and tests only until licensed;
  the best open still quality for a hero picture once licensed.
- Fits SDXL inpaint: a small retouch of a product-free background, where
  the licence terms (revenue) are met.
- Does not fit: Arabic lettering, a real product's label, a real person's
  face (consent): hosted route with checks.
- Near alternative: the hosted pictures on Higgsfield or Gemini
  (`frameworks/makers-picture.md`): billed per picture, no GPU, the
  vendor's terms; prefer when the job is one-off or the licence is open.
