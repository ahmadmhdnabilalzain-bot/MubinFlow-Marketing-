# Playbook: an open-stack generation run, brief to hand-in

Read when the plan's route for a set of pictures or clips is "open model
on a rented GPU". It sits under
[write the generation plan](../../playbooks/write-the-generation-plan.md),
which owns the plan; this playbook owns the open-stack lines. Verified:
2026-12-14. Rules: [ComfyUI](comfyui-workflows.md),
[conditioning](conditioning.md), [LoRA](lora-training.md),
[hosting](open-models-and-hosting.md), [licences](open-weights-licences.md),
[metrics](generation-metrics.md).

## Steps

1. **Take the brief and test the route.** Count the finished pictures or
   clips, the look, the controls needed and the deadline. Done when the
   reason for leaving the hosted route is one sentence with a number (for
   example 60 pictures, one locked look). If it is not, stay hosted.
2. **Run the licence gate.** [Licences](open-weights-licences.md), steps
   1 to 6, for the model, any LoRA base and any enhancer. Done when each
   has a logged decision; a hold goes to the owner before any GPU is rented.
3. **Price it.** Cost per accepted piece from
   [hosting](open-models-and-hosting.md) with a stated acceptance rate and
   the set-up hours. Done when the quote line and the hosted alternative
   are side by side, in AED, rates dated.
4. **Prepare the data.** References, depth maps, a LoRA set if used, with
   source and release recorded. Done when every input file has an owner
   line; a missing release stops the run.
5. **Build the graph from a template.** Pin the inputs, expose five, save
   the API form. Done when the stock prompt reproduces the template's
   picture on the rented card.
6. **Test run of three.** Three prompts, three seeds each, flicker and
   drift measures on any clip, eye pass by the reviewer. Done when the
   first-attempt rate is written and the cost per accepted piece is
   re-computed from real time.
7. **Run the batch** on a fixed seed list; log prompt_id, seed and file per
   row. Done when every row has a file or a stated reject reason.
8. **Hand in.** Files, the archived originals with graphs, the licence log,
   the cost line, the seed and version record, the LoRA file if client-owned.
   Destroy the pod and its disk. Done when the host shows no running pod.

## Quality gate

Fail the run if any one is true: a licence row is blank or "hold"; a
person's likeness appears without a release; Arabic text or a logo was
generated, not composited; a clip has a flicker index of 4.0 or more or a
flash count over three in a second; a batch row has no seed and graph; the
pod is still running; the cost line has no acceptance rate. Pass lines are
[judgment]; the reviewer's eye outranks every number
([audit the first attempt](../../playbooks/audit-first-attempt.md)).

## Worked example 1: furniture catalogue set (invented)

Majlis Haus, a made-up Sharjah furniture maker, wants 60 room scenes in
one warm, low-sun look, each with its sofa from the real product photos.
Route test: 60 pictures, one locked look, 6 real sofa photographs. Gate:
SD-family community licence, client revenue below USD 1,000,000, attribution
noted; the owner confirms. Price [assumed]: 40 s a picture on an L40S at
AED 7.31 an hour gives AED 0.08 a try; at one in two accepted, AED 0.16 a
picture, plus a four-hour set-up of AED 29.24 in all; the hosted route at
the same rate is quoted beside it. Data: 24 client sofa photographs with
signed use lines; LoRA rank 16, trigger word "mhsofa". Test run: 3 prompts
by 3 seeds; the sofa holds at strength 0.8; two pictures show a warped
cushion and are rejected. Batch of 60, 71 tries. Rejected alternatives:
hosted reference only (the sofa drifted after three pictures in a trial);
shooting 60 rooms (cost and time well above the quote).

## Worked example 2: dessert clips with a locked plate (invented)

Dar Kunafa, a made-up Ajman dessert shop, wants twelve 5-second clips for a
Ramadan push, each starting from its own plated photograph. Route test: 12
clips is under the 40-clip line: the hosted image-to-video route is
cheaper; the open route is rejected, and the run stays on
[film from a still](../../playbooks/film-from-a-still.md). This is the
playbook's correct result: step 1 ends the run in ten minutes. Not every
brief belongs here; a wrong route costs more than a refusal.

## Choosing

Pick the open route by the set, not by the model's fame:

- A set of 30 or more pictures with one look or one recurring
  object: an open run with a LoRA or conditioning pays back.
- A set of fewer than ten, one product: hosted route; set-up costs
  more than it saves.
- A clip with a locked plate (the second example): conditioning on
  the plate's frame, and a check on the first and last frames.
- A client film that may not leave the agency: open route on a rented
  GPU only if the host allows it; otherwise hosted or none.
- Near alternative: the hosted model with references. Right unless a
  numbered demand in conditioning needs the open stack.

## Decision rule

The plan names the open route only with the licence read, the GPU
cost estimated and dated, and the first test asset passed. If any one
is missing, the route is "hold".
