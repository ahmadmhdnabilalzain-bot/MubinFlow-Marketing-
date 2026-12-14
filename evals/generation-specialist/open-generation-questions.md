# Open generation questions: ComfyUI, conditioning, LoRA, hosting, licences

Technical questions with keys (4gs: no hands-on task). Core first, then
expert; the selection questions ask which route fits a brief and why not
the others (4gx). Answers come from the files named in
`skills/generation-specialist/library/open-generation/`.

### OG1 (core)
What does a good reply from ComfyUI's `POST /prompt` contain, and what does
a bad one contain?

Expected answer: Good: `prompt_id` and `number` (the queue position). Bad:
`error` and `node_errors` naming the failed node. A `node_errors` reply is
a stop, not a retry.
File: `comfyui-workflows.md`

### OG2 (core)
You drop a ComfyUI-made PNG on the canvas. What do you get back, and what
destroys it?

Expected answer: The workflow that made it, seeds included. A platform
re-encode or any tool that strips metadata destroys it, so archive the
original file as the record of the run.
File: `comfyui-workflows.md`

### OG3 (core)
How many inputs should a shared graph expose, and which?

Expected answer: Five: prompt, reference image, seed, size, frame count.
More invites drift between operators.
File: `comfyui-workflows.md`

### OG4 (core)
What does `--offline` do in ComfyUI, and why does it matter for a quote?

Expected answer: It disables the optional paid Comfy API nodes and keeps
all built-in functions offline. A graph with an API node is billed by a
vendor and is no longer "open and free", so mark such nodes in the plan.
File: `comfyui-workflows.md`

### OG5 (core)
What does `controlnet_conditioning_scale` set, and what start value does
the pack give for edges and depth?

Expected answer: How strongly the control guides generation. Start at 0.6
to 0.8; 1.0 traces the guide and copies its faults.
File: `conditioning.md`

### OG6 (core)
What canny thresholds does the diffusers documentation use?

Expected answer: Low 100 and high 200. Tune on a contrasty copy; too low
draws every pore and weave.
File: `conditioning.md`

### OG7 (core)
What does an IP-Adapter scale of 1.0 do, and about 0.5?

Expected answer: 1.0 applies the adapter at full strength so the text prompt
is largely ignored; about 0.5 usually balances text and image prompts.
File: `conditioning.md`

### OG8 (core)
Can an IP-Adapter hold an Arabic word on a pack or a logo's letters?

Expected answer: No. It carries style, palette and a rough subject. Text
and logos are composited afterwards.
File: `conditioning.md`

### OG9 (core)
What data may a LoRA be trained on in this agency?

Expected answer: Only pictures the agency owns or the client supplied in
writing for this use, with the source and release logged per image. Never a
portfolio, a catalogue or scraped images, and no real face without a
release naming training use.
File: `lora-training.md`

### OG10 (core)
What do `network_dim` and `network_alpha` mean, per the trainer's docs?

Expected answer: `network_dim` is the LoRA rank, 4 to 128 commonly used,
higher means more expressive and bigger; `network_alpha` is generally about
half of dim, or equal to it.
File: `lora-training.md`

### OG11 (core)
What does `keep_tokens` do in a kohya dataset file and why use it?

Expected answer: It keeps the first tokens in place when captions are
shuffled, so the trigger word stays first.
File: `lora-training.md`

### OG12 (core)
How much VRAM does the Wan2.2 A14B single-card command need?

Expected answer: At least 80 GB. Budget a card one class above a model's
headline floor for 720P with room to batch.
File: `open-models-and-hosting.md`

### OG13 (core)
What must the licence log record before GPU time is rented for a model?

Expected answer: Model and version, the file read, the date read, the clause
relied on, the decision, and who decided. A blank row fails the gate.
File: `open-weights-licences.md`

### OG14 (core)
Which licence form puts a USD 10,000,000 annual revenue line on a model,
and whose revenue counts?

Expected answer: The LTX-2.x Community License; entities at or above it
need a paid commercial licence, and affiliates' revenue is counted.
File: `open-weights-licences.md`

### OG15 (core)
What flicker index limits does `flicker-index.mjs` use, and what are they
based on?

Expected answer: Warn 1.5 and fail 4.0 per cent, from the synthetic clips
run here; they are [judgment] and must be re-set on a trusted real clip.
File: `generation-metrics.md`

### OG16 (core)
What does the diffusers guide say about generators for reproducibility?

Expected answer: Use a CPU Generator; CPU random numbers are more stable
across machines; a GPU generator samples on the device and can diverge.
File: `generation-metrics.md`

### OG17 (core)
What are the six things a result needs to be reproducible?

Expected answer: Same weights file, library versions, card family,
resolution, steps, sampler, prompt and seed (all recorded); keep the file,
not only the recipe.
File: `generation-metrics.md`

### OG18 (core)
Who decides when a licence is unclear or the row says hold?

Expected answer: The owner, before any paid GPU time, because it is money
and legal exposure.
File: `open-weights-licences.md`

### OG19 (expert)
A clip's flicker index is 1.05 and the eye sees nothing. Pass or fail, and
why is the index not zero for a slow drift?

Expected answer: Pass (below warn 1.5). `signalstats` quantises mean luma to
whole numbers, so a slow ramp scores a little above zero; do not read the
second decimal.
File: `generation-metrics.md`

### OG20 (expert)
A restyle of a real shoot returns SSIM 0.72 and PSNR 17.8 dB. Is that a
fail?

Expected answer: Not by itself. A structure-keep job wants luma SSIM at or
above 0.9; a full restyle expects lower and is judged by eye. Read the
frame series and compare colour separately, since ssim "All" includes the
colour planes.
File: `generation-metrics.md`

### OG21 (expert)
Why is "same seed" not a promise on a new card?

Expected answer: Different card class, library version or GPU generator can
change pixels with the same seed. Keep the output file with its graph.
File: `generation-metrics.md`

### OG22 (expert)
Why must the identity score be the minimum over a set, not the mean?

Expected answer: One drifted frame spoils a film; the mean hides it. Set
the pass line from three accepted pictures of the same product.
File: `generation-metrics.md`

### OG23 (expert)
A HunyuanVideo-1.5 job is for delivery to a UAE client. What do you check
beyond the licence's territory?

Expected answer: That the UAE is inside the licence's territory (it is on
the date read), the acceptable-use policy for the product, the extra terms
above 100 million monthly active users, and that output is delivered only
inside the territory.
File: `open-weights-licences.md`

### OG24 (expert)
Why does a LoRA on a licensed base need a licence check?

Expected answer: A LoRA inherits the base's terms; a community fine-tune
carries its base model's licence and often adds its own.
File: `open-weights-licences.md`

### OG25 (expert)
An image-to-3D mesh of a perfume bottle looks good in the turntable. Can it
go in a claim about the bottle's shape?

Expected answer: No. Glass and polished metal fail image-to-3D, the back is
guessed, and the real object governs any claim. Use it for layout or a
depth guide.
File: `edit-and-3d.md`

### OG26 (expert)
Cost per accepted clip: 6 minutes on an H100 at AED 9.88 an hour, one in
three accepted. Result?

Expected answer: One attempt AED 0.99 (0.1 h x 9.88); at one in three,
AED 2.96 per accepted clip before set-up. The six minutes are [assumed].
File: `open-models-and-hosting.md`

### OG27 (selection)
Brief: 60 room scenes for a furniture maker in one warm look, each with the
real sofa from six product photos. Route and why not the others?

Expected answer: Open route with a LoRA on client-owned photographs and a
ControlNet or reference, because 60 pieces and one locked look clear the
volume line. Not hosted reference only (the product drifts after a few
pictures); not shooting 60 rooms (cost, time).
File: `playbook-open-generation-run.md`

### OG28 (selection)
Brief: twelve five-second clips from plated photographs for a Ramadan push.
Route and why not the others?

Expected answer: Hosted image-to-video. Twelve clips is under the 40-clip
line and set-up costs more than it saves; the open route is rejected.
File: `playbook-open-generation-run.md`

### OG29 (selection)
Brief: a client's logo and Arabic tagline must appear on a generated pack
shot. LoRA, IP-Adapter or composite?

Expected answer: Composite the logo and text over the generated image.
Neither a LoRA nor an IP-Adapter holds letters; generated Arabic is
unreliable.
File: `conditioning.md`

### OG30 (selection)
Brief: a 40-picture set across 12 angles of one living room. Which control?

Expected answer: A depth ControlNet from one rough layout map reused across
angles, to keep geometry, with a reference for palette. Pose or canny fit
other jobs; a LoRA only if the look must hold across more than about 30
pictures.
File: `conditioning.md`

### OG31 (selection)
A client wants scattered, unpredictable generation requests all day.
Dedicated pod or per-second serverless?

Expected answer: Per-second serverless; a pod bills idle time. A pod fits a
day's batch with ComfyUI open.
File: `open-models-and-hosting.md`

### OG32 (selection)
A startup client asks for FLUX [dev] on a paid job. Use or hold, and who
decides?

Expected answer: Hold. The weights carry a non-commercial licence, the
licence file was not opened here, and the owner reads it; the hosted route
is the fallback.
File: `open-weights-licences.md`
