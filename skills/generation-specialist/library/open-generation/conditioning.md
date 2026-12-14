# Conditioning: ControlNet and IP-Adapter, and when a reference is enough

Read when a picture must follow a layout, a depth map, a pose or a
reference image more tightly than a prompt can. Verified: 2026-12-14.
Tags: [S#] source; [judgment] pack rule; [run here]; [not run].

## What was run, and what was not

- Run here: a canny edge map made with OpenCV 5.1.0 at the thresholds the
  documentation uses (100 and 200) on a synthetic 256 by 256 test frame: a
  filled circle and a framed square gave 916 edge pixels out of 65,536
  (1.4 per cent), a clean outline [S7402].
- Not run: the diffusion pipelines (no GPU, no weights downloaded). The
  scales and thresholds below are the documentation's, [not run] here.

## 1. ControlNet

- What it is: a trainable copy of the model's encoder, joined to a locked
  base through zero-initialised convolutions, so training cannot damage the
  base [S7405]. It takes edges, depth, segmentation or pose as the guide.
- How strongly: `controlnet_conditioning_scale` sets the weight of the
  control [S7402]. Starting point [judgment]: 0.6 to 0.8 for edges and
  depth; 1.0 is a trace, which copies the guide's faults. Depart upward for
  a logo-exact layout; downward when the output looks stiff.
- Canny: the documentation's example uses low 100 and high 200 [S7402].
  Rule: tune on a contrasty copy of the product shot; too low a threshold
  draws every pore and fabric weave and the model paints them.
- Depth for a set: one depth map from a rough Blender or phone-scan layout,
  reused across angles, keeps a room's geometry across 12 pictures
  ([blender](../../../blender/SKILL.md) makes the layout).
- Pose: use for hands, a seated group, a hold of the product. It controls
  the skeleton, not the face; likeness is a different tool.

Trap: a control map of a different aspect ratio is stretched or cropped by
the node; match size before conditioning. Trap: stacking three controls at
1.0 each overconstrains and gives a plastic result; start with one.

## 2. IP-Adapter

- What it is: a light adapter that lets an image act as a prompt, working
  beside the text prompt and structural controls [S7406].
- `set_ip_adapter_scale`: 1.0 applies the adapter at full strength; about
  0.5 usually balances text and image prompts; the documentation's own
  examples use 0.8 [S7403]. Starting point [judgment]: 0.5 for style,
  0.7 to 0.9 for a product or palette. At 1.0 the text prompt is largely
  ignored; say so before a client asks why "a night scene" stayed daylit.
- It carries style, palette and a rough subject. It does not hold a logo's
  letters or an Arabic word. Those go on as a composite
  ([composite or generate](../../playbooks/composite-or-generate.md)).
- Face variants exist; a person's likeness needs the consent rows first
  ([people and consent](../../playbooks/people-and-consent.md)).

Trap: an IP-Adapter built for one model family (SD 1.5, SDXL) does not
load on another; check the match before queuing.

## 3. Choosing

- ControlNet fits: a fixed layout, a repeated room or a pose; not a
  brand-colour match.
- IP-Adapter fits: a mood board or a palette across a set; not a product
  with printed text, and not a face.
- Hosted references (a Higgsfield reference, a Nano Banana edit
  ([Nano Banana](../../frameworks/makers-picture-nano-banana.md))) fit a
  single product shot with small variation; they cost less set-up and no
  GPU. Choose open conditioning only when you need the numbers above.
- A LoRA ([lora](lora-training.md)) fits a look or a recurring object that
  must hold across more than about 30 pictures.
- Reject all three when the real product can be photographed: shoot it.

Fixes: edges echoed in the output, lower the scale or blur the guide; the
reference "leaks" into the colour, lower the IP-Adapter scale.

## Decision rule

Try the cheapest route that meets the brief's exact demand, in this
order: shoot the product; a hosted reference; ControlNet or IP-Adapter;
a LoRA. Move down only when the one above fails a named accept row on
a test asset, and write that failure in the plan.

## Traps

- Stacking ControlNet and IP-Adapter at full scale: the output copies
  both; lower each and test one at a time.
- A guide image with its own text or logo: the model copies it.
- Conditioning on a person's photograph without consent
  (`playbooks/people-and-consent.md`).
