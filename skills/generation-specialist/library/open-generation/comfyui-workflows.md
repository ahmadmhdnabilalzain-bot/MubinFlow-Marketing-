# ComfyUI workflows: graphs, the queue, the API, and what to save

Read when a shot or a set of pictures will be made on the agency's own
GPU (rented, see [hosting](open-models-and-hosting.md)) instead of through
Higgsfield, or when a repeatable graph is needed for volume. Verified:
2026-12-14. Tags: [S#] source; [judgment] pack rule; [run here] executed on
this host; [not run] documented only.

## What was run, and what was not

- Run here: the canny control map in [conditioning](conditioning.md) and
  the flicker measure in [metrics](generation-metrics.md), on this host
  (FFmpeg 6.1.1, Python 3.11, OpenCV 5.1.0).
- Not run: ComfyUI itself. This host has no GPU and the brief allows no
  other binaries. Every ComfyUI statement below comes from the project's
  own README and server documentation [S7400] [S7401] and is [not run].

## 1. What ComfyUI is, in the terms a producer needs

- A node graph engine: loader nodes bring in a checkpoint or a separate
  diffusion model, VAE, text encoder, LoRA, ControlNet or adapter; sampler
  nodes make the latent; decode and save nodes write the file [S7400].
- It runs local and offline. `--offline` disables the optional paid
  "Comfy API nodes" [S7400]. Those nodes call hosted models and are billed
  by the vendor; a graph that uses one is no longer "open and free". Mark
  every such node in the plan.
- It queues: a graph is posted, validated and put in an execution queue
  [S7401]. Only the changed part of a graph re-runs [S7400]. This is why
  an iteration on the sampler settings costs seconds, not a full run.
- A saved image or video carries its graph. Dropping a ComfyUI-made file on
  the canvas returns the workflow that made it, seeds included [S7400].
  Rule [judgment]: archive the original file, not a re-encode, as the
  record of the run; a platform re-encode strips the graph.

## 2. The graph as a unit of work

Rule: one graph per piece type, named for the job, never edited in place
once a client set has started. Copy it, version it, and note the change.

1. **Template first.** Start from a maintained template for the model
   family [S7400] (the workflow library lists text-to-image, image edit
   and video generation). Done when the template runs unchanged on the
   rented card with the stock prompt.
2. **Pin the inputs.** Checkpoint file name and hash, VAE, text encoder,
   LoRA names and strengths, resolution, frame count, frame rate, sampler,
   steps, guidance, seed. All of them go in the generation-plan row.
3. **Expose five inputs only.** Prompt, reference image, seed, size, frame
   count. A graph with forty open fields invites drift between operators.
4. **Save the API form.** The "API format" JSON is the graph without its
   layout; a script edits it and posts it [S7401].
5. **Name outputs by the plan row.** `rowid_seed_v01.png`, never the
   default counter, so a redo finds its twin.

Starting point [judgment]: 20 to 30 steps for a distilled picture model and
the model card's own number for a video model; take the card, not a guess.
Depart when the model card states different numbers: the card wins.

## 3. Driving it from a script: the routes that matter

The server defines its routes in `server.py` [S7401]. The ones a batch needs:

- `POST /prompt` takes the graph, validates it and queues it. A good reply
  holds `prompt_id` and `number` (the queue position); a bad one holds
  `error` and `node_errors` naming the node that failed [S7401].
- `GET /ws` is the WebSocket for progress messages; `GET /history` and
  `GET /view` return the finished record and the file; `POST /upload/image`
  and `POST /upload/mask` send inputs in [S7401].
- `GET /models` and `GET /models/{folder}` list what is installed, which is
  how a script checks that a LoRA exists before it queues 80 shots [S7401].

Rules: send one client id per operator; poll history, do not assume order;
treat `node_errors` as a stop, never a retry; log the prompt_id beside the
plan row. [not run] on this host.

Trap: a hosted ComfyUI service (Comfy Cloud, RunPod template) can differ
from the local server in routes and limits. Read its own page first.

## 4. Custom nodes: the supply-chain trap

Custom nodes are Python that runs with the server's rights; they install
through ComfyUI-Manager [S7400]. Rules [judgment]: install only from a
repository you have read; pin the commit; keep the GPU host free of client
files and keys; install on a fresh pod and destroy the pod after the job.
A node from a stranger is the same risk as an unknown browser extension.

## 5. Choosing

- Choose ComfyUI when: the brief needs a locked look across 30 or more
  pictures (a LoRA plus a ControlNet in one graph), a shot count high
  enough that per-clip prices of a hosted model exceed rented GPU time
  ([hosting](open-models-and-hosting.md) has the arithmetic), or a control
  the hosted tools do not offer (depth, pose, a mask-driven repair).
- Do not choose it when: the job is under about ten finished pictures, the
  client needs a person's likeness (consent and provider terms live with
  Higgsfield's rules, see
  [people and consent](../../playbooks/people-and-consent.md)),
  or no one on the shift can read a node error. Setup and a cold GPU cost
  more than the Higgsfield credits they save.
- Why not simply script a hosted API: fine for one model, but it gives no
  conditioning control and no seed record; this is the same reason the
  plan names the route per row.

Fixes: wrong output after a node update, pin the version; out of memory,
lower the frame count before the size; a blank picture, check the VAE
matches the model family.
