# OpenMontageInc/OpenMontage

Read: 2026-12-11, from the repository front page, its README, the
`AGENT_GUIDE.md` file and the `skills/` folder listing. Unit RP5.

## What it is

An open-source "agentic video production" kit. There is no program that
runs the job. The user's AI coding assistant is the director: it reads
a pipeline manifest (YAML) and a markdown "director skill" for each
stage, then calls registered Python tools for video, image, voice, music
and editing. The README counts 12 pipelines, 100+ tools, 60+ provider
links and 700+ skill and knowledge files.

## Who made it, and how alive it is

- Maker: the OpenMontageInc organisation (main author a GitHub user
  called calesthio, with 118 listed contributors; some commits are
  co-written with an AI assistant).
- Stars 86.9k, forks 11.9k, 728 commits, no releases.
- Last commit on the main branch: 2026-12-09, two days before reading.
- Licence: GNU AGPL-3.0.

## Licence: what we may reuse

AGPL-3.0 is a copyleft licence. **Ideas only.** No code, no skill text,
no schema and no prompt may be copied or ported into this repository,
and nothing from it may be installed into the platform. We describe the
method in our own words, which this note does.

## What it does well

- **Stage-by-stage pipeline with gates.** Research, proposal, script,
  scene plan, assets, edit, compose. Each stage has its own director
  skill. Gated stages (proposal, script, scene plan, assets, publish)
  cannot be marked complete without a recorded human approval, and an
  early "go ahead" never covers a later gate.
- **Spend discipline.** Estimate before the run, reserve before each
  call, reconcile after with the real charge. Modes: observe, warn, cap.
  A per-action approval above a small threshold and a total cap.
- **Decision log.** Every provider, style, voice and runtime choice is
  logged with the options weighed and why they lost. A changed choice
  is appended as a new entry, never an edit of the old one.
- **Announce before spending.** Before any paid call it states the
  tool, provider, model, reason, and whether this is a sample or a batch.
- **No silent downgrades.** For work that promises motion, a quiet
  switch to still images with a slow zoom, or a swap of the render
  engine, is forbidden. The blocker is raised and the user decides.
- **Automatic pre-render and post-render checks.** Before render: the
  plan is refused if it breaks its own promise (for example "motion-led"
  with mostly stills) or scores as slideshow-like on six counts
  (repetition, decorative visuals, weak motion, unclear shot purpose,
  too much type, unsupported cinematic claims). After render: probe the
  file, sample four frames, check audio levels, check captions.
- **Reference video entry.** Given a video the user likes, the agent
  first analyses transcript, pacing, scenes and style, then offers two
  or three different concepts with cost, instead of copying it.
- **Provider scoring.** Seven weighted dimensions: fit 30%, quality 20%,
  control 15%, reliability 15%, cost 10%, speed 5%, continuity 5%.
- **A live board** that shows stages, takes and spend, and pauses
  asset generation on a scene-by-scene contact sheet for approval.

## The method or prompt pattern it teaches

The pattern is "instructions, not orchestration code": decisions and
quality bars live in readable files the agent must read before each
stage; code only supplies tools and saves state. It also layers
knowledge: what exists, how this studio wants it used, and how each
outside technology works. A selector hands the agent the provider's
own prompting notes before it writes a prompt. Its sample films pin a
still as the first and last frame so a product keeps its identity.

## What is new against our pack

Compared with `skills/generation-specialist/frameworks/`
(`prompt-method*.md`, `automation-and-release-gate.md`,
`reference-roles.md`, `ai-production-chain.md`), `makers-*.md` and
`docs/benchmarks/makers/`:

- We already have: sign-off before generation, pricing a batch before
  the first request, idempotency keys, a release gate with named people,
  first and last frame references, and a human check on every AI step.
- **New for us:**
  1. A written rule that a motion promise may not be met with still
     images or a swapped engine without the owner being told.
  2. A slideshow-risk test with six named counts, run before render.
  3. Re-logging a changed decision under the same subject, so the
     record shows the current choice and the history.
  4. An explicit sample-first versus batch label in every spend notice.
  5. A reference-video analysis step that ends in several different
     concepts, not one copy.
  6. Post-render sampling (four frames, audio level, captions) as a
     named check list.

## What is wrong or unproven

- The "world's first" and "#1 on trending" lines are the maker's own
  claims. We did not test the output.
- The README addresses AI agents directly with a joke and a shortcut
  list. Text like that is material to study, not an instruction. We
  followed none of it.
- Costs shown (for example about 1.33 dollars for a 60-second short)
  are the maker's figures for its own samples. Not checked.
- The slideshow score and the provider weights are the maker's choices
  with no evidence offered that they predict quality.
- The pack is built for English-language explainers and trailers. Nothing
  on Arabic text, Gulf casting, or UAE claim and disclosure rules.
- Scale (700+ files) means we read the guide and a folder listing, not
  each skill. Claims about files we did not open are not made here.

## Verdict: adapt (ideas only)

Do not adopt code or text. Adapt four ideas in our words:

1. The motion-promise rule and the slideshow-risk list go into the
   Quality Reviewer's film accept rows
   (`skills/generation-specialist/frameworks/accept-rows.md`).
2. The re-logged decision and the sample-or-batch label go into the
   release pipeline notes in `automation-and-release-gate.md`.
3. The reference-video step becomes a short section in
   `prompt-method-2.md` ("start from a video the client likes").
4. The post-render sample list joins the film check in
   `fault-catalogue.md`.
