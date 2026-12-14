# Edit limits and image-to-3D with open tools

Read when a brief wants a picture changed rather than made (a background
swap, a relight, an extension) or a flat product turned into a 3D object.
Verified: 2026-12-14. Tags: [S#] source; [judgment]; [run here]; [not run].

## What was run, and what was not

- Not run: any edit model or 3D model (no GPU, no weights). The tool names
  come from ComfyUI's own list [S7400]; licences from the files named in
  [licences](open-weights-licences.md). Limits below are the pack's rules
  from the hosted-tool experience in
  [tools edit recipes](../../frameworks/higgsfield-recipe-tools-edit.md)
  and are [judgment] until tested on the first job.

## 1. Stills edit: inpaint, outpaint, relight

ComfyUI lists image-edit models (Flux Kontext, Qwen Image Edit, Flux.2
Klein, OmniGen2 and others) and built-in inpaint, outpaint, mask and
reference nodes [S7400]. Rules [judgment]:

- Mask the smallest area, with a soft edge of a few pixels, and keep the
  rest by compositing the edited patch over the original; the model must
  never re-render the whole picture, or everything drifts a little.
- Outpaint in steps of about a quarter of the width, checking the seam
  each time; one large step invents a second horizon.
- Relight changes a face and a surface together; a relit product loses
  its true colour. For product colour, the real photograph wins
  ([product and place fidelity](../../playbooks/product-and-place-fidelity.md)).
- Print or Arabic text inside the edited area is lost or invented: mask it
  out and restore it as a composite.

## 2. Image to 3D

ComfyUI lists Hunyuan3D 2.1, a segmentation and depth set, and others
under 3D and vision [S7400]. TRELLIS is MIT for code [S7425]; Hunyuan3D 2.1
has a territory-limited licence of the same form as the video model [S7424].
Rules [judgment]:

- Input: one clean, evenly lit shot of the object on a plain background,
  cut out first; a reflective or transparent product (glass, polished
  metal, perfume) fails; the unseen back is guessed.
- Output is a draft mesh: expect a soft texture and a wrong back. Use it
  for a turntable, a layout or a depth guide for ControlNet
  ([conditioning](conditioning.md)); rebuild in Blender for any shot that
  will be seen closely ([blender](../../../blender/SKILL.md)).
- Never present a generated mesh as the product's true shape in a
  specification or a claim; the real object governs.

## 3. Upscale and frame interpolation

Real-ESRGAN (BSD-3 code) and similar enhancers sharpen and add detail
that was not there [S7426]; on a face or on printed text they invent. Use
at most 2x, check logos and Arabic text after, and keep the original.
Frame interpolation (RIFE and the like) smooths motion and can ghost fast
limbs; test on the busiest second first. Weights' licences: [unverified],
so hold until read.

## 4. Choosing

- Mask edit fits: a background or a prop change on a good photograph; not
  a change to the product or its label.
- Image to 3D fits: a turntable or a layout guide of a matte object; not
  glass, chrome or a hero close-up.
- Upscale fits: a small hosted output for a mid-size placement; not
  rescuing a blurred shot that a re-shoot would fix.
- A designer's retouch or the real shoot beats all three when the object
  exists, the budget allows and the deadline is days.
