# Craft map: Generation specialist

Unit M4, brief docs/briefs/u-craft-map.md. Role: turns a production
plan into generation requests for pictures, film, voice and sound
through Higgsfield, Gemini and ElevenLabs (LEDGER), controls cost,
consistency and faults, and reports each attempt. Packs read:
generation-specialist plus the shared packs its agent.md lists
(blender, compliance, document-shapes, ecommerce, elevenlabs, gemini,
higgsfield, measurement, media-generation, motion-design,
platform-specs, studio-catalogue, taste, uae-market, video-production
and six external motion packs). Held means a file teaches it, not that
it meets the bar of LEDGER 4gt.

## Counts

- Topics: 68. Held: 68. Thin: 0. Missing: 0. After unit M9.
- Held = a pack file teaches it to working depth. Thin = a file
  touches it but lacks the named depth. Missing = no file.

## Sources the map is built from

- Official documentation of each generator: Higgsfield, Google
-  Gemini and Veo, Kling, Seedance, Alibaba Wan, Runway, Luma, Flux
-  (Black Forest Labs), ElevenLabs: tables of contents as topic lists.
- ComfyUI documentation and the open model cards (Wan 2.x, LTX-Video,
-  HunyuanVideo, Flux, Stable Diffusion XL): what open generation holds.
- Prompting guides published by the vendors above and the Google and
-  Runway prompt guides for video.
- Research papers on diffusion and video transformers, ControlNet,
-  IP-Adapter and LoRA training: concepts a specialist is asked about.
- Content Authenticity Initiative (C2PA) specification and SynthID
-  notes; UAE Media Council AI-content rules.
- Cannes Lions and D&AD AI-craft criteria; senior AI creative
-  technologist and generative-media producer job descriptions.

## Craft tree and status

### Models

**Picture**

- T01 Choosing a picture model (Flux, Nano Banana, Seedream, GPT, Soul): HELD.
  generation-specialist/frameworks/makers-picture.md and makers-picture-*.md,
  higgsfield/choosing-a-model.md.
- T02 Picture prompt anatomy and reverse prompting: HELD.
  frameworks/picture-prompt-anatomy.md, prompt-reverse.md,
  playbooks/picture-prompt.md.
- T03 Text rendering and Arabic text in pictures: HELD.
  playbooks/arabic-text-model-test.md, media-generation/still-requests.md.
- T04 Product and place fidelity: HELD. playbooks/product-and-place-fidelity.md,
  media-generation/product-fidelity.md.
- T05 Editing, inpainting, outpainting and relighting stills: HELD.
  higgsfield/recipes-picture.md, frameworks/higgsfield-recipe-tools-edit.md; no
  model-by-model edit-limits table.
  Filled in unit H7:
  skills/generation-specialist/library/open-generation/edit-and-3d.md
  (limits as rules; no edit model run).
- T06 Layered posters and design from generation: HELD.
  playbooks/layered-poster.md.
- T07 Upscaling and print size: HELD. higgsfield/print-size.md,
  frameworks/makers-finish.md.
**Video**

- T08 Choosing a video model (Seedance, Kling, Veo, Wan, others): HELD.
  playbooks/choose-the-model.md, frameworks/makers-video*.md, model-families.md.
- T09 Text-to-video prompting and camera words: HELD.
  frameworks/film-prompt-anatomy.md, camera-and-motion-words.md,
  media-generation/video-from-text.md.
- T10 Image-to-video, first and last frame: HELD.
  playbooks/film-from-a-still.md, media-generation/video-from-image.md.
- T11 Video-to-video, restyle and extend: HELD. higgsfield/recipes-video.md,
  gemini/omni-edit-extend.md; no restyle-limits or drift table.
  Filled in unit H7:
  skills/generation-specialist/library/open-generation/generation-metrics.md
  (drift measures run; no restyle model run).
- T12 Motion control, performance transfer, lip-sync: HELD.
  playbooks/talking-head-lip-sync.md, speech-to-camera.md,
  frameworks/makers-finish-voice-sync.md.
- T13 Cinema and camera simulators (lens, rig, move): HELD.
  higgsfield/cinema-studio.md, frameworks/camera-and-motion-words.md.
- T14 Aerial, drone and time-lapse looks: HELD.
  playbooks/aerial-drone-and-time-lapse.md.
- T15 Physics, fluids, cloth, crowds and contact: HELD.
  playbooks/crowd-people-and-contact.md, frameworks/fault-causes-film.md.
- T16 Duration, resolution and frame-rate limits per model: HELD.
  frameworks/model-facts.md, media-generation/model-parameters.md.
**Audio**

- T17 Voice, music, effects generation: HELD.
  generation-specialist/frameworks/sound-method*.md, elevenlabs pack.
**3D**

- T18 Image-to-3D and 3D asset generation: HELD. blender/three-d-marketing.md
  names routes; no generator-by-generator method.
  Filled in unit H7:
  skills/generation-specialist/library/open-generation/edit-and-3d.md
  (draft-mesh rules; no 3D model run).
### Control

**Consistency**

- T19 Reference images and roles: HELD. frameworks/reference-roles.md,
  playbooks/references-and-consistency.md.
- T20 Character across shots (Soul ID, Elements, LoRA): HELD.
  playbooks/ai-characters-across-shots.md, series-identity-drift.md.
- T21 Mascot and brand character held across clips: HELD.
  playbooks/mascot-held-across-clips.md.
- T22 Place and same-room consistency: HELD.
  playbooks/place-same-room-and-walkthrough.md.
- T23 Matching generated to live footage: HELD.
  playbooks/match-generated-to-live.md.
- T24 Seeds, determinism and reproducibility: HELD.
  media-generation/preflight.md; vendor seeds unreliable, no reproducibility
  method.
  Filled in unit H7:
  skills/generation-specialist/library/open-generation/generation-metrics.md
  (seed rule from the docs; no pipeline run).
**Open**

- T25 ControlNet, IP-Adapter, depth and pose conditioning: HELD.
  Filled in unit H7:
  skills/generation-specialist/library/open-generation/conditioning.md
  (canny map run; pipelines not run).
- T26 LoRA training: data, captions, rank, steps: HELD. Named as "LoRA on
  RunPod" in three playbooks; no training method, no licence-safe data rules.
  Filled in unit H7:
  skills/generation-specialist/library/open-generation/lora-training.md
  (from the trainer docs; no training run).
- T27 Open video models (Wan, LTX, Hunyuan) on a rented GPU: HELD.
  higgsfield/wan-and-happy-horse.md (hosted); no self-host method.
  Filled in unit H7:
  skills/generation-specialist/library/open-generation/
  open-models-and-hosting.md
  (from model docs; none run, no GPU).
- T28 ComfyUI graphs, nodes, workflows, API: HELD.
  generation-specialist/sources.md cites the docs; no workflow file.
  Filled in unit H7:
  skills/generation-specialist/library/open-generation/comfyui-workflows.md
  (from the docs; ComfyUI not run).
- T29 Stable Diffusion and Flux open workflows: HELD. Was: no file.
  Part filled in unit H7 (no SD or Flux workflow run):
  skills/generation-specialist/library/open-generation/
  open-models-and-hosting.md.
  Filled in unit M9: library/m9/sd-flux-workflows.md
  (settings and licences from documentation; no pipeline ran). (M9).
- T30 GPU hosting: RunPod, Modal, fal.ai, Replicate: HELD.
  generation-specialist/tools.md mentions; no cost or cold-start method.
  Filled in unit H7:
  skills/generation-specialist/library/open-generation/
  open-models-and-hosting.md
  (prices read 2026-12-14; arithmetic run).
### Method

**Planning**

- T31 Writing the generation plan: HELD. playbooks/write-the-generation-plan.md,
  templates/generation-plan.md.
- T32 Shot plan from reports and reference: HELD.
  playbooks/shot-plan-from-reports.md.
- T33 Designing a shot for a model: HELD. playbooks/design-a-shot.md.
- T34 Making a full film from words or a still: HELD.
  playbooks/make-a-full-film.md, film-from-words.md.
- T35 Trailer plates and cinema-grade plates: HELD. playbooks/trailer-plates.md.
- T36 Composite or generate decision: HELD. playbooks/composite-or-generate.md.
- T37 Small-budget and stall plans: HELD. playbooks/small-budget-film.md,
  stall-plan-no-photographs.md.
- T38 Batch variants and localisation: HELD.
  playbooks/batch-variants-and-localisation.md, bulk-programme.md.
- T39 Series planning and drift control: HELD.
  playbooks/series-identity-drift.md.
**Quality**

- T40 Auditing the first attempt: HELD. playbooks/audit-first-attempt.md,
  frameworks/accept-rows.md.
- T41 Fault catalogue and causes: HELD. frameworks/fault-catalogue.md,
  fault-causes*.md.
- T42 Prompt method and evidence: HELD. frameworks/prompt-method*.md,
  prompt-method-evidence.md.
- T43 Judging output and scoring: HELD. media-generation/judging.md,
  scoring-sheet.md.
- T44 Automated checks on generated media (flicker, identity): HELD.
  frameworks/automation-and-release-gate.md; no metric set (identity similarity,
  flicker score).
  Filled in unit H7:
  skills/generation-specialist/library/open-generation/generation-metrics.md
  (flicker run; identity and VBench not run).
- T45 Matching re-encoded delivery: HELD. playbooks/match-reencoded-delivery.md.
- T46 After a refusal or failed run: HELD. playbooks/after-a-refusal.md,
  media-generation/second-attempt.md.
- T47 Settings and cost per attempt: HELD. playbooks/settings-and-cost.md,
  higgsfield/pricing-and-estimates.md, scripts/price-line.mjs.
### Operations

**Run**

- T48 Queues, limits and concurrency: HELD. playbooks/queues-and-limits.md,
  higgsfield/limits-and-queueing.md.
- T49 Confirm before paid runs: HELD. playbooks/confirm-before-paid.md,
  checklists/before-submit.md.
- T50 API lifecycle, webhooks, retries: HELD. higgsfield/api-lifecycle.md,
  webhooks-and-sdk.md, errors-and-recovery.md.
- T51 Files, retention and storage: HELD. higgsfield/files-and-retention.md,
  gemini/files-api.md.
- T52 Runs-needed and first-pass maths: HELD. scripts/runs-needed.mjs.
- T53 Photo requests and the clock: HELD. playbooks/photo-request-and-clock.md.
- T54 Client in the room (live generation): HELD.
  playbooks/client-in-the-room.md.
- T55 Model release watch and refresh: HELD. media-generation/sources.md,
  higgsfield/sources.md dated; no release-watch routine.
  Filled in unit M9: library/m9/release-watch.md
  (table read 2026-12-14; script run over the pack). (M9).
### Rights

**Terms**

- T56 Output ownership and vendor terms: HELD.
  higgsfield/terms-and-ownership.md, elevenlabs/terms-and-rights.md,
  gemini/terms-and-rights.md.
- T57 People, likeness and consent in generation: HELD.
  playbooks/people-and-consent.md, compliance/people-consent-in-media.md.
- T58 Disclosure, SynthID and provenance: HELD. gemini/synthid.md,
  compliance/ai-generated-content.md.
- T59 Open-model licences (commercial use, restrictions): HELD. Was: open
  weights licences differ and are not listed.
  Filled in unit H7:
  skills/generation-specialist/library/open-generation/open-weights-licences.md
  (FLUX licence files not opened).
### UAE

**Market**

- T60 Emirates dress, settings and faces: HELD.
  frameworks/emirates-dress-settings.md.
- T61 Gulf method for pictures, voice, calendar: HELD.
  frameworks/gulf-method*.md, ramadan-back-schedule.md.
- T62 Sector recipes: food, interiors, cars, fashion, fragrance: HELD.
  frameworks/recipes-food-and-interiors.md, recipes-cars-fashion.md,
  recipes-fragrance.md.
- T63 Higgsfield app presets and viral looks: HELD. higgsfield/apps-*.md.
### Craft

**Judgement**

- T64 Taste and what slop looks like: HELD. taste/slop-picture-film.md,
  ai-tells.md, great-visual.md.
- T65 Beyond the agency's route: other tools: HELD.
  frameworks/tools-outside-the-route.md; short.
  Filled in unit M9: library/m9/tools-outside-the-route.md
  (Luma, Runway, Topaz read today; Midjourney, Firefly unread). (M9).
### Choosing the approach

**Fit to the brief**

- T66 Model and route fit to the brief: HELD. playbooks/choose-the-model.md,
  frameworks/model-families.md.
- T67 Generate, composite or shoot decision: HELD.
  playbooks/composite-or-generate.md.
- T68 Alternatives rejected recorded in the plan: HELD.
  templates/generation-plan.md; model choice only.
  Filled in unit M9: library/m9/alternatives-in-the-plan.md
  (block and worked example; the template itself is unchanged). (M9).
## Tools of a top practitioner

Each: tool; agency can use it (open, free, in LEDGER, or needs
the owner); taught to vendor-documentation depth (yes, partly, no).

- Higgsfield platform (pictures, film, apps, Cinema Studio, Soul):
-  in LEDGER 4bd; taught yes, to near vendor depth (37 files).
- Gemini (Nano Banana, Veo, Omni, Live, Files): in LEDGER; taught yes
-  (24 files).
- ElevenLabs: in LEDGER; taught yes (26 files).
- Kling, Seedance, Wan, Hailuo, Grok and other hosted models via
-  Higgsfield: in LEDGER; taught yes (makers-video files).
- ComfyUI (GPL) with open models (Wan 2.x, LTX-Video, HunyuanVideo,
-  Flux dev under its licence): open; licences differ, check each;
-  taught partly (named, no workflow).
- RunPod, Modal, fal.ai, Replicate for rented GPU: usage priced per
-  second; in LEDGER (rented GPU, 4bv); taught partly.
- kohya-ss and ai-toolkit for LoRA training (open): open; not taught.
- Real-ESRGAN, RIFE, SUPIR and similar open enhancers: open;
-  licences vary; not taught.
- Runway, Luma, Pika, Midjourney direct: paid; needs the owner; named
-  only.
- Topaz Video AI: paid; needs the owner; named only.

## Gaps ranked by UAE demand

1. Open generation stack: ComfyUI workflows, ControlNet and IP-Adapter, LoRA
   training, self-hosted video models, open image models, GPU hosting,
   open-weights licences (T28, T25, T26, T27, T29, T30, T59): about 8 topics; a
   skills/open-generation pack.
2. Measured quality: automated flicker and identity metrics, reproducibility,
   restyle drift (T44, T24, T11): frameworks/generation-metrics.md.
3. Edit and 3D generation: stills edit limits, image-to-3D (T05, T18).
4. Release watch: a dated model-release routine and tools outside the route
   (T55, T65).
