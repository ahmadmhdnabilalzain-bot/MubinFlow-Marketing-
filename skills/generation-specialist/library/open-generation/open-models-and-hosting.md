# Open models and rented GPUs: what runs, what it costs, when it pays

Read when a brief asks for volume, a locked look or a control the hosted
tools lack, and someone says "run it ourselves". Prices and model facts
were read on 2026-12-14 and move; re-read before a quote. Tags: [S#]
source; [judgment] pack rule; [run here]; [not run]; [assumed] a number
invented to show the arithmetic, never a measurement.

## What was run, and what was not

- Run here: the arithmetic below (a 40-line calculation, checked twice).
- Not run: any model, any GPU, any cold start. This host has none. The
  per-clip time in section 4 is [assumed]; time one real clip on the first
  job and replace it.
- Dirham figures use USD 1 = AED 3.6725 [unverified: the central bank page
  refused automated reading]. Re-check the rate before a quote.

## 1. The open video models, as documented

- Wan2.2 T2V and I2V A14B: 480P and 720P; the single-card command needs
  at least 80 GB VRAM [S7410].
- Wan2.2 TI2V-5B: text and image to video, 720P at 24 fps [S7410].
- HunyuanVideo-1.5: 8.3B DiT; 480P and 720P; 14 GB minimum with
  offloading [S7414].
- LTX-2.5: released 11 August 2026; code Apache 2.0, weights under their
  own licence [S7412].

Rules [judgment]: a model's headline VRAM is the floor, not the plan; budget
a card one class above it for 720P with room to batch. Clip length and
sound differ by model; read the card for the one you pick, never carry a
number across models. An image-to-video model starts from your picture, so
the product holds better than from words alone
([film from a still](../../playbooks/film-from-a-still.md)).

## 2. The open image models

ComfyUI's list names Stable Diffusion 1.5, SDXL, SD3.5, Flux.1, Flux.2,
Qwen Image and others, with Flux Kontext and Qwen Image Edit for edits
[S7400]. Which of them a client job may use is a licence question first:
[open-weights licences](open-weights-licences.md). Picture quality at the
top is close between the open and hosted families; the open ones win on
control (ControlNet, LoRA) and lose on text rendering, Arabic included.

## 3. Where to rent the GPU: prices read

Each line: host, card, USD per hour, AED per hour.

- Runpod Community, H100 SXM 80 GB: 2.69; AED 9.88 [S7419].
- Runpod Secure, H100 SXM 80 GB: 4.39; AED 16.12 [S7419].
- Modal per second, H100: 4.29; AED 15.76 [S7420].
- Modal, A100 80 GB: 2.69; AED 9.88 [S7420].
- Modal, L40S: 1.99; AED 7.31 [S7420].
- fal deployed app, H100 low rate: 2.49; AED 9.14 [S7421].
- Replicate, A100 80 GB: 5.04; AED 18.51 [S7422].
- Replicate, H100: 5.49; AED 20.16 [S7422].

Per-second billing (Modal, Replicate, Runpod serverless) charges only
while the job runs; a dedicated pod charges from start to stop, idle
included [S7419] [S7420]. fal also sells hosted video models per second or
per video rather than per card hour [S7421]; that is a hosted route, priced
per output, and sits beside Higgsfield, not under "open".
Cold start [judgment]: the first call after idle loads tens of gigabytes of
weights; budget two to five minutes billed for it, once per session, and
keep a pod warm only while a shift is running.
Choosing the host: a dedicated pod fits a day's batch with ComfyUI open;
per-second serverless fits scattered requests; a hosted per-output price
fits when you need no graph at all.

## 4. When it pays: cost per accepted clip

Formula: cost per accepted clip = (GPU hours per attempt x rate) x
(attempts per accepted clip) + share of cold start and set-up.

Worked example [assumed]: a 5-second 720P clip takes 6 minutes on an
H100 at AED 9.88 per hour (Runpod Community). One attempt costs
0.1 h x 9.88 = AED 0.99. At one clip in three accepted, an accepted clip
costs AED 2.96, before set-up. Add a two-hour set-up and test run
(AED 19.76) spread over a 40-clip job: AED 0.49 each, AED 3.45 in all.
Compare with the hosted route's own credit price from
[settings and cost](../../playbooks/settings-and-cost.md) at the same
acceptance rate; set-up by a person is the larger cost on jobs under
about 20 clips, which is why the rule in
[ComfyUI](comfyui-workflows.md) is "not for under ten pictures".

## 5. Choosing

- Open model on a rented card fits: 40 or more clips or 100 or more
  pictures of one look; a control the hosted tools lack; a client who
  wants the graph as a deliverable.
- It does not fit: a single hero film (the best hosted models are ahead on
  motion and people today [judgment], and time goes to taste, not setup);
  a likeness job; a job with a licence gate failing.
- Why not buy a card: owner decision, and idle cost; rented per second
  covers an agency's bursts.

Trap: quoting a price per clip from a list rate without the rejects;
quoting a model's licence from the repository banner instead of the file.
