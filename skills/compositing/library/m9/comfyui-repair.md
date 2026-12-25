# ComfyUI for repair: inpaint, upscale and fill on a frame or a still

> Advice only: not a service we sell.
> ComfyUI and open image models are not our tools: pictures come only
> from Nano Banana 3, Flux 3.1 or Muse Image 2 (5ay, 4pa).

Verified: 2026-12-14

When you need X, read from the line of Y:
- A hole to fill in a still or one frame: "Inpaint".
- A finished still to enlarge for print: "Upscale".
- Can the model be used on a client job: "Licences".
- Which tool for which brief: "## Choosing".

## What it is

ComfyUI is an open (GPL-3.0) node tool that runs image models on a local
or rented GPU [S10812]. For compositing it is a repair bench for still
frames: fill a mask, enlarge, or restyle a patch. The graph, queue and
API are in the generation-specialist pack
(`library/open-generation/comfyui-workflows.md`);
this file is the composite pass's use of it. Ran here: nothing. No GPU, no
weights; the ComfyUI example pages and licences were read [S10813].

## Inpaint

Rule: the mask is the plate's matte, grown and feathered, not a rough
scribble. The ComfyUI examples use the alpha channel of the loaded image
as the mask, and say to keep the colour values under the transparent
pixels when saving from an image editor [S10813].
Start: grow the mask by 8 to 24 px at a 2K frame; feather 4 to 8 px;
one hole at a time; 1 to 4 seeds; keep the result only inside the mask.
Depart when: the hole sits on text, a logo, a face or a product detail;
the model invents it. Use a clean plate or a patch from another frame
(`library/h5/clean-plates-and-beauty.md`).
Trap: a whole frame passed through the model with a small hole: the
model re-encodes everything and the grain, the colour and the sharpness
shift; cut the result back in with the mask only. Trap: outpainting by
guessing: the "Pad Image for Outpainting" node pads and makes the mask
for you [S10813]; pad no more than needed.
Check each repaired frame as `frameworks/matte-quality.md` does for
edges, and as `tools.md` ("Measures from frames") for colour distance.

## Upscale

Rule: an ESRGAN-type upscaler is a model file in `models/upscale_models`,
loaded by the UpscaleModelLoader node and applied by the
ImageUpscaleWithModel node [S10813].
Make a still at the size needed. Upscale only a finished still, for print past
the model's largest size, last, inventing no detail; never a face or a film.
This kind paints new texture: keep a result only where a 100 per cent check
shows no detail added. See
`playbooks/enlarge-and-add-frames.md` and
`frameworks/enlargement-and-added-frames.md` for the limits and the
cost of each route. Real-ESRGAN's code is BSD-3; its weights' terms
were not read [S10816] [unverified].
Trap: an enlarged face with new teeth; a logo with new letters.

## Licences

- ComfyUI itself: GPL-3.0 [S10812]. Using it as a tool on a job does
  not put the client's picture under the GPL; handing the program on
  does carry the GPL's duties. Custom nodes carry their own licences.
- Each model: read the generation-specialist pack's
  `library/open-generation/open-weights-licences.md`
  (plain text: it is in another pack). The FLUX [dev] weights, including
  Fill and Kontext, are non-commercial [S10817]; so a paid job uses the
  hosted route or a model whose licence allows it.

## Choosing

- Fits: a still frame with a small hole on a soft background (a
  stray cable, a wall mark) when the clean-plate route has nothing.
- Picture models here are Nano Banana 3, Flux 3.1 or Muse Image 2
  only; no other model.
- Fits: a one-off enlargement of a hero still for print, under the rule
  above, with no better source.
- Does not fit: a moving face, a product label, a legal notice, a
  document, a landmark; a person's likeness without consent.
- Does not fit: a job with no GPU time or no one to read the licence.
- Instead: an edit by one of the three allowed picture models
  (`media-generation`), billed; the maker's terms apply.
- Near alternative: OpenCV `inpaint` (ran, `film-defects-repair.md`):
  tiny holes only, no invention, no licence worry.
