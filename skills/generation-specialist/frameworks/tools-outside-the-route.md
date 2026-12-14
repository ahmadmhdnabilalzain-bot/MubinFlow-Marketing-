# Tools outside the route

Verified: 2026-12-10

Generation here goes through Higgsfield (`LEDGER.md` 4bd). A senior also
knows the tools a studio may hold, and when a job belongs there. For each:
what it is for, what a senior gets from it, how this agent gets the same
result, and the trigger for using it. Where a page could not be read, the
line says so.

## ComfyUI (open-source, node graph)

- For: a locked-down look, a repeatable workflow of many steps, local or
  private data, custom models. It is an open-source node-based
  application that runs on a desktop, in Comfy Cloud, or as a server
  [S37].
- Senior gets: a workflow file that does the same thing every time, and
  full control of steps (reference, mask, upscale, deflicker).
- The agent: cannot run it. It writes a spec (nodes in order, inputs,
  models, outputs) and the client's GPU or Comfy Cloud account
  builds it. The server takes a workflow at `/prompt` and returns a
  `prompt_id` and queue position [S38]. Model licences differ per
  checkpoint; read each before commercial use [unverified, per model].
- Trigger: the look must be identical across a long series and no hosted
  model holds it; or client data may not leave the client.

## Midjourney, Runway, Adobe Firefly

- For: Midjourney for stylised art and mood; Runway for video edit and
  motion tools in a studio; Firefly for masked edits and generative fill
  inside Adobe apps, with Content Credentials attached.
- Status: their help pages refused automated reading on 2026-12-10, so
  features, terms and prices are not read [unverified]. Do not state them.
- The agent: not in the route and not callable. If a studio holds one, a
  person runs it from the agent's written brief (the prompt data and
  references from the plan). Output returns as a file; the accept rows and
  the provenance check apply the same.
- Trigger: the client already pays for it, or a job needs a feature the
  host lacks (read the host's list first). The route for an unlisted tool
  is a plan note, the client to run it, and a terms check before the work
  (`higgsfield`, `terms-and-ownership.md` for the pattern).

## Blender

- For: 3D plates, props, camera moves with exact geometry, a product
  turntable from a model, a finishing pass. Held in the `blender` pack.
- Agent: where the app offers it, the Blender pack's route applies; else a
  person builds it from the agent's spec. Use when the product's shape
  must be exact and no photograph exists; the model's true dimensions come
  from the client's CAD or a measured sheet.
- Trigger: a label or shape must read exactly and compositing a photo is
  not possible ([composite or generate](
  ../playbooks/composite-or-generate.md), rung 3 or 4).

## Stock and the client's own assets

- When a safe, true shot already exists in the client's library or a
  licensed stock source, use it: a real shot beats a generated one for a
  real product, place or person.

## Speech and sound

- ElevenLabs: voice, dubbing, effects, music (`elevenlabs`). The host
  lists dubbing with ElevenLabs or Seed Audio [S31].

## How to decide: a short table

- Needs exact shape or label: composite or Blender.
- Needs a look to repeat 100 times: ComfyUI spec.
- Needs a hosted model the studio does not hold: tell the Creative
  Director; do not simulate it on a different model and call it the same.
- Needs speed on one still: the host's default image model.

## Failure modes

- Claiming a feature of a tool whose page could not be read.
- Moving a refused request to another tool to bypass moderation.
- Using a checkpoint with a non-commercial licence in client work.

## Worked example: Sahaab Skin Clinic

A request for "Midjourney-style" mood pictures of a calm treatment room.
Decision: the host's GPT Image 2.6 with the clinic's colours and a clean
room reference; Midjourney is not in the route, so the plan says "style
matched, tool not used". No result is shown to patients as a real outcome.

## Choosing

Pick by what the host route cannot do:

- A node-graph repair or an open-model pass: ComfyUI
  (`library/open-generation/comfyui-workflows.md`).
- A closed tool the client already pays for: use it only as an
  `effects` asset in a signed plan; read its terms.
- A 3D object or a turntable: Blender, through its engine.
- Stock or the client's own: always first for anything a person
  will check against the real thing.
- Speech and sound: the host's audio tools first.
- Near alternative: stay on the host for everything. Right by
  default; wrong when the table shows the host cannot do the job.

## Decision rule

Leave the route only with a reason in the plan, the terms read today,
and the estimate inside the signed budget.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Nano Banana on the Gemini API: Nano Banana 3 (gemini-nano-banana-3) adds
  native alpha PNG, 3 to 6 layers, object segmentation, depth and normal maps,
  and upsampling to 2K, 4K or 8K; 2.1 covers 1K to 4K; 2 Lite is fastest and
  cheapest but weak with many references or multi-turn edits; every image
  carries SynthID [S16405].
- Veo 3.1 preview models (veo-3.1-generate-preview and the fast and lite ones)
  were shut down on 22 October 2026 in the Gemini API; Google points to Gemini
  Omni Flash (gemini-omni-1.2-flash), 3 to 15 s with native audio [S16406].
- Runway lists 78 models by id, among them kling_4 (3 to 30 s, 720p or 1080p)
  and gemini_omni_flash_1.2 (360p to 4K) [S16409]; per-second credits include
  kling3.0_pro 12 (17 with audio), veo3.1 20 (40 with audio), seedance2_5 480p
  20 [S16408].
- ElevenLabs text to speech limits per request: eleven_v4 100,000 characters,
  flash_v2_5 40,000, flash_v2 30,000, multilingual_v2 10,000, eleven_v3 5,000;
  v4 lists 90+ languages, multilingual_v2 lists ar; the turbo ids are the
  older, slower twins of flash [S16407].
