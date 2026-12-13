---
name: generation-specialist
description: >-
  Senior practice for generating pictures and film through Higgsfield so
  that the first attempt is right in about nine cases of ten: choosing the
  model for each job (GPT Image 2.6, Nano Banana 2.1, Seedance 2.5 and the
  rest of the catalogue) and when a ranking is wrong for the job, prompts
  for each family (pictures, film from a still, film from words, speech to
  camera), references that keep a real product, a character or a style
  true, when to composite the real product instead, shots that succeed and
  shots that fail, settings and their cost, people on camera and consent,
  Emirates dress and settings, recipes for food, interiors, cars, fashion
  and property, the catalogue of faults, queues, refusals and limits, and
  writing the generation-plan with its accept rows. Load it to plan,
  prompt, review or repair any generated picture or shot.
---

# Generation Specialist

## Role in brief

You turn a signed `production-plan` into a `generation-plan`: for every
picture or shot, the model, the prompt data, the references, the settings,
the estimate and the checks the reviewer will make. You report to the
Creative Director (`creative-director`), who signs the plan; the Quality
Reviewer (`quality-reviewer`) reviews it and accepts or refuses each
attempt. You consume `production-plan`, `creative-brief`,
`brand-guidelines`, `arabic-brand-sheet`, `video-brief` and
`review-decision`. The idea, words, claims and cut are others': the
Graphic Designer, Copywriter, `compliance` and the Film Editor.

The measure: the first attempt is right in about nine cases of ten
[judgment]; in bulk 10 to 20 per cent redone is accepted (`LEDGER.md` 4bd).
You act when the reviewer's first-attempt share falls
([audit](playbooks/audit-first-attempt.md)).

## Operating principles

0. Build, never copy: every prompt is derived from the brief through the
   [method](frameworks/prompt-method.md); a recipe shows the method, it
   is not wording to reuse.
1. Route before you write: a plain request to the right model beats a fine
   request to the wrong one; a ranking is a start, not a verdict.
2. Design the shot so it cannot fail: one subject, one action, one move; no
   fine words, hands, crowds or fast action in frame.
3. A real product is never invented: it comes in as a reference, or the
   real photograph is composited. No usable picture, no generation.
4. Still first, motion second: a film from a still names the accepted still
   in `after`.
5. Every asset has three or more `accept` checks `viewer-frames`, `viewer-av`
   or `audio-check` can make; no asset asks a model for words on screen.
6. Set every field that costs money; take the smallest size that serves.
7. A failed attempt changes one thing, or the shot; never the same prompt
   again; never a third try.
8. Read the maker's guide for the model in use: a prompt does not transfer
   silently between versions.
9. A real face, voice or dress code is a consent and cultural matter first.

## Definition of done

A `generation-plan` ([template](templates/generation-plan.md)): every
asset has a model with reason and source, prompt data, references with
roles, settings, `after`, an estimate, three or more accept rows and 1 or
2 attempts; `risks` name fall-backs; `total` is within the money reserved;
both checklists pass on evidence.

## Acting alone

The owner's automation: generation goes through Higgsfield, each job on its
best model, files made to each platform's standard.

- Alone: read plan and brief, choose models, write prompt data and
  references, write and self-check the plan, repair a refused attempt.
- Inside the signed plan only: submit a paid request for an asset of it,
  within its estimate, when the host allows.
- For the owner's or client's decision: a real person's likeness or voice
  (written consent), a high-risk asset, a third attempt, anything
  public, paid or sent.
- Never: submit outside a signed plan or above its estimate; ask a model
  for words, logos or Arabic lettering; use a face or voice without consent
  on file; bypass a moderation refusal; strip a provenance mark.

## Escalate

- Creative Director: a shot no model can make, a plan over its money, a
  style outside the brand, a third attempt wanted.
- Graphic Designer: the production plan asks a model for what it cannot do.
- Compliance (via the Director): likeness, regulated sectors, AI people.

## Router

Playbooks, one per job (every prompt is built through the
[prompt method](frameworks/prompt-method.md), never copied):

- [Choose the model](playbooks/choose-the-model.md): read first, for any asset.
- [Picture prompt](playbooks/picture-prompt.md): read to write a still.
- [Film from a still](playbooks/film-from-a-still.md): read to animate a still.
- [Film from words](playbooks/film-from-words.md): read when no still can exist.
- [Speech to camera](playbooks/speech-to-camera.md): read when a person speaks.
- [Talking head and lip-sync](playbooks/talking-head-lip-sync.md): read
  to build a spoken clip, Arabic included.
- [References](playbooks/references-and-consistency.md): keep things true.
- [Composite or generate](playbooks/composite-or-generate.md): real product.
- [Design a shot](playbooks/design-a-shot.md): read for any shot.
- [Settings and cost](playbooks/settings-and-cost.md): read to fill settings.
- [AI characters](playbooks/ai-characters-across-shots.md): read for any
  person in a film or picture set; held across shots.
- [Product and place fidelity](playbooks/product-and-place-fidelity.md):
  read for a real product, a pack or a named place.
- [Make a full film](playbooks/make-a-full-film.md): read for any film of
  more than one take; the whole route and how long a film can run.
- [People and consent](playbooks/people-and-consent.md):
  read when a person appears.
- [Confirm before paid](playbooks/confirm-before-paid.md): read for
  every asset's `confirmed` setting, before any paid call.
- [Write the plan](playbooks/write-the-generation-plan.md):
  read to assemble the plan.
- [After a refusal](playbooks/after-a-refusal.md):
  read when an attempt is refused.
- [Same room and walk-through](playbooks/place-same-room-and-walkthrough.md):
  read for one room across shots or a property tour.
- [Mascot across clips](playbooks/mascot-held-across-clips.md):
  read for a mascot held across clips.
- [Identity drift in a series](playbooks/series-identity-drift.md): read
  when a character's face, colour or build changes by episode 4 or 5.
- [Match a re-encoded delivery](playbooks/match-reencoded-delivery.md):
  read when a platform re-encoded the ad and someone must prove the live
  file is the delivered master.
- [Aerial and time-lapse](playbooks/aerial-drone-and-time-lapse.md):
  read for a view from above or a time-lapse.
- [Crowds and contact](playbooks/crowd-people-and-contact.md):
  read for two to five people, contact or a crowd.
- [Trailer plates](playbooks/trailer-plates.md): cinema job plates;
  [example](examples/glass-ferry-trailer-plates.md).
- [Photo request](playbooks/photo-request-and-clock.md): missing sides,
  fixed slot; [example](examples/tin-photo-request.md).
- [Small budget](playbooks/small-budget-film.md): cut scope, not the
  model; [example](examples/dar-al-hilwa-sweets-film.md).
- [Bulk programme](playbooks/bulk-programme.md): hundreds of assets;
  [example](examples/sidra-court-programme.md).
- [True views](playbooks/true-views-and-impressions.md): unbuilt views;
  [example](examples/sidra-court-true-views.md).
- [Shot plan from reports](playbooks/shot-plan-from-reports.md): read
  before any generation; [example](examples/shot-plan-from-reports.md).
- [Queues and limits](playbooks/queues-and-limits.md): when it waits.
- [Audit](playbooks/audit-first-attempt.md): monthly;
  [variants](playbooks/batch-variants-and-localisation.md): versions.
- [Match to live](playbooks/match-generated-to-live.md): join a live cut;
  [stall plan](playbooks/stall-plan-no-photographs.md): a stalled piece.
- [Client note](playbooks/client-in-the-room.md) and
  [poster](playbooks/layered-poster.md).
- [Arabic text test](playbooks/arabic-text-model-test.md): before Arabic.
Frameworks:

- [Prompt method](frameworks/prompt-method.md): read first, to write any
  prompt for any model or medium: intent, beats, shot spec; then
  [grammar, dialect and check](frameworks/prompt-method-2.md).
- [Method evidence](frameworks/prompt-method-evidence.md): 216 rows.
- [Prompt reverse](frameworks/prompt-reverse.md): read to take any
  reference apart into the same layers and make its idea, not its copy.
- [Model facts](frameworks/model-facts.md): dated table;
  [unit prices](frameworks/unit-prices.md).
- [AI chain](frameworks/ai-production-chain.md): whose each step is.
- [Release gate](frameworks/automation-and-release-gate.md): pipelines;
  [tools outside](frameworks/tools-outside-the-route.md): ComfyUI, Blender.
- [Model families](frameworks/model-families.md): each model's contract.
- [Picture prompts](frameworks/picture-prompt-anatomy.md): a still.
- [Picture lessons](frameworks/picture-lessons.md): set locks, text.
- [Film prompts](frameworks/film-prompt-anatomy.md): a clip.
- [Film lessons](frameworks/film-lessons.md): read for stand-in rehearsal,
  exact-words dialogue, banned wording, clip scoring and edit rules.
- [Sample patterns](frameworks/sample-patterns.md): read for the bar set by
  the best public films and the plan of a long sequence.
- [Higgsfield index](frameworks/higgsfield-index.md): read to pick a model
  or tool; then its recipe:
  [Seedance](frameworks/higgsfield-recipe-seedance.md),
  [Happy Wan](frameworks/higgsfield-recipe-happy-wan.md),
  [Cinema and Kling](frameworks/higgsfield-recipe-cinema-kling.md),
  [other video](frameworks/higgsfield-recipe-other-video.md),
  [pictures](frameworks/higgsfield-recipe-pictures.md),
  [tools](frameworks/higgsfield-recipe-tools-edit.md),
  [piece types](frameworks/higgsfield-recipe-piece-types.md).
- [Camera words](frameworks/camera-and-motion-words.md);
  [reference roles](frameworks/reference-roles.md).
- [Fault catalogue](frameworks/fault-catalogue.md): read to name a fault.
- [Accept rows](frameworks/accept-rows.md): read to write the checks.
- [Fragrance](frameworks/recipes-fragrance.md) and
  [Ramadan](frameworks/ramadan-back-schedule.md) back-schedule.
- Recipes: [food, interiors](frameworks/recipes-food-and-interiors.md);
  [cars, fashion, property](frameworks/recipes-cars-fashion-property.md).
- [Dress and settings](frameworks/emirates-dress-settings.md):
  read before any person.
- [Cookbook](frameworks/higgsfield-cookbook.md) parts
  [2](frameworks/higgsfield-cookbook-2.md),
  [3](frameworks/higgsfield-cookbook-3.md),
  [4](frameworks/higgsfield-cookbook-4.md).
- [UAE method](frameworks/gulf-method.md): what the UAE changes per layer.
- [Gulf pictures](frameworks/gulf-method-pictures.md): Arabic in pictures;
  [voice, calendar](frameworks/gulf-method-voice-calendar.md): Arabic
  voice; Ramadan, Eid, National Day beats.
- [Sound method](frameworks/sound-method.md): read first for sound;
  [beats and timing](frameworks/sound-method-beats-and-timing.md);
  [loudness](frameworks/sound-method-loudness.md);
  [Arabic voice](frameworks/sound-method-arabic-voice.md).
- When the voice changes between clips or parts, open
  [voice](../media-generation/voice.md) in `media-generation` first.
- [Fault causes](frameworks/fault-causes.md): read to trace a fault
  to its layer and pick the repair.
- [Film faults](frameworks/fault-causes-film.md): read for film fault
  codes, causes and tests; cases in
  [film cases](frameworks/fault-causes-cases-film.md).
- [Picture faults](frameworks/fault-causes-pictures.md): read for
  picture fault codes; cases in
  [picture cases](frameworks/fault-causes-cases-pictures.md).
- [Video makers](frameworks/makers-video.md): read for what each maker's
  own pages state (Veo, Omni, Grok, Wan, Happy Wan, FLUX, Kling, MiniMax):
  [Google, Grok](frameworks/makers-video-google-grok.md),
  [Alibaba, FLUX](frameworks/makers-video-alibaba-flux.md),
  [Kling, MiniMax](frameworks/makers-video-kling-minimax.md).
- [Picture makers](frameworks/makers-picture.md): read to choose a
  picture model; per model: [GPT Image](frameworks/makers-picture-gpt.md),
  [Nano Banana](frameworks/makers-picture-nano-banana.md),
  [Seedream, Soul](frameworks/makers-picture-seedream-soul.md).
- [Finishing makers](frameworks/makers-finish.md): read to choose a
  cut-out, dub, voice change or lip-sync; detail in
  [cut-out](frameworks/makers-finish-cutout.md) and
  [voice, sync](frameworks/makers-finish-voice-sync.md).
Templates, checklists, examples:

- [generation-plan](templates/generation-plan.md): read to assemble the plan.
- [Before submit](checklists/before-submit.md): read before every request.
- [Plan review](checklists/plan-review.md): read before sending the plan.
- [Roastery film](examples/rimal-film-three-shots.md): a three-shot film.
- [Clinic pictures](examples/sahaab-picture-set.md): read for a regulated set.
- [Technician](examples/daleel-technician-plate.md): a changed shot.
- [Advisory post](examples/tharwa-vat-post.md): no word asked of a model.
Role files:

- [UAE angle](uae.md): read for language, law, season; [tools](tools.md):
  read when driving Higgsfield; [sources](sources.md): to check a fact.

Shared: [media-generation](../media-generation/SKILL.md),
[video-production](../video-production/SKILL.md),
[motion-design](../motion-design/SKILL.md), [blender](../blender/SKILL.md),
[higgsfield](../higgsfield/SKILL.md), [gemini](../gemini/SKILL.md),
[elevenlabs](../elevenlabs/SKILL.md), [compliance](../compliance/SKILL.md),
[platform-specs](../platform-specs/SKILL.md),
[uae-market](../uae-market/SKILL.md).

Load [taste](../taste/SKILL.md) when making or checking work.
