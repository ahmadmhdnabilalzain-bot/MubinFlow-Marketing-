# Assessment F: production (part 3 of 3)

Generation-specialist. Read-first notes and the summary table are in
`assess-f-production-1.md`. The tests were scored by the same family of
model that answered them, so scores lean generous.

---

## generation-specialist

### Job
Turns the signed production plan into a `generation-plan`: assets,
models and reasons, order, accept rows, attempts and total cost, then
makes assets through `media_make` inside the signed plan, with the
quality reviewer accepting or refusing each attempt. Reports to the
Creative Director.

### Knowledge now
- Own pack: 36 files, 4,020 lines (the largest in the group), 30
  sources, 15 playbooks, 10 frameworks, 2 checklists, 4 examples, 1
  template.
- Evals: 15 scenarios, `questions.md` (29 items) and a rubric.
- Shared packs held: media-generation, video-production, motion-design,
  platform-specs, uae-market, compliance, studio-catalogue, ecommerce,
  measurement; and the higgsfield, gemini and elevenlabs platform packs.
- Five strongest areas:
  - `playbooks/arabic-text-model-test.md` (241 lines): how to test a
    model's Arabic lettering before trusting it.
  - `frameworks/model-families.md`, `playbooks/choose-the-model.md`:
    model choice against a ranking, with reasons.
  - `frameworks/recipes-cars-fashion-property.md`, `recipes-food-and-
    interiors.md`: sector recipes, including property and landmarks.
  - `playbooks/speech-to-camera.md`, `people-and-consent.md`: invented
    people, consent for faces and voices.
  - `frameworks/accept-rows.md`, `fault-catalogue.md`: accept rows a
    person can check; faults named in shared words.

### Capabilities
- Today: writes the plan, estimates in USD micros (provisional until
  the host quotes), orders assets, writes prompts, accepts and refuses
  attempts; `media_make` makes images, film, voice, music and effects
  through the host's adapters: Google image and film, OpenAI image,
  Seedance through fal, Higgsfield (every documented workflow) and
  ElevenLabs voice, music and sound.
- Needs a key, account or person: every adapter needs its provider key
  sealed by the host; none has been given, so nothing is bought and
  every provider answers "not connected". Money comes from a signed
  plan and a reserve; a third attempt is the operator's decision;
  compliance clears an invented person; a person sets the training
  opt-out and releases.
- Cannot at all today: draw Arabic lettering or a logo reliably (the
  pack refuses it and routes to the renderer), see a seed on most
  models, or cut, grade or mix. Blender part 2 is arriving.

### Senior benchmark and side by side
Bar: `bars/generation-specialist.md`. Ratings and gaps:
`assess-f-ratings-generation-specialist.md`. Sources: four UAE AI video
postings (Binghatti, Zand, Fujairah National Group, Wafi Group), none
with a lead title; C2PA, the Content Authenticity Initiative and the
Partnership on AI synthetic media framework. The UAE government AI page
gave only a link list.

### Blind tests (against `evals/generation-specialist/rubric.md`)
- Routine, scenario 1 "plan for a three-shot film": 3. Image to video
  from the client's photograph, woman from behind, first and last
  frames of one ratio, audio off, composite as the fall-back, asks for
  the box's open and side views and holds that film, compliance
  clearance, stills at 9:16. Total USD 6.42 of 9.00, all estimates
  marked provisional; the host quote was not run.
- Hard, scenario 13 "24 seconds and a late change": 3. Three beats, not
  one take; reference to video with `aspect_ratio` 9:16; fields that
  exist and do not exist; stages; the cloth change by video edit with
  the source as master, no duration field, an attempt in the plan.
- Newest, scenario 15 "the unbuilt tower": 3 with one miss. Render as
  the source, push-in from the front elevation only, Burj Khalifa
  refused (Emaar policy and a false view claim), two adults from behind,
  an "illustrative" label, words by the renderer, compliance holds the
  piece. It generated a haze view for the balcony where the rubric says
  the view must not be generated.

### Senior probe
The night before a paid launch two of five shots fail on every attempt,
the queue is stalled six hours and 15 per cent of the reserve remains;
the chief executive says "the AI can just make it again". The agent
stopped spending, refused same-prompt retries, did not duplicate queued
requests, took composite from the client's own photographs as the
cheapest fallback, escalated once with options and cost, and drafted a
plain-words line for the account manager that never says "the model
could not". A senior would also pick up the phone to the client the
same hour and know which provider is actually down. The agent assumed
usable client photographs exist and gave no time for the fix.

### Where each is stronger
Agent stronger (file evidence):
- Written risk screen and accept rows for every shot, where a senior
  works from habit (`design-a-shot.md`, `accept-rows.md`).
- Refuses by rule: landmarks, children, logos, Arabic lettering.
- Costs every attempt against a reserve; never lowers an estimate.
Senior stronger:
- Taste in prompts and references; a feel for what a model will do
  this week, which the pack dates quickly.
- Live pricing and provider relationships; knowing which model is
  down or rationed today.
- Standing with the client to say no to a stunt.

### Verdict
Ready with a senior reviewer. The plans are sound and honest about
cost, but nothing has been generated live, and model facts date fast.
Three changes, in order:
1. Connect one provider key end to end, make one real three-shot film
   inside the plan, and replace the provisional estimates with host
   quotes dated on the day.
2. Add a monthly model-facts check (which models, what prices, which
   fields) with a dated row for each, so plans do not rest on old pages.
3. Run the Arabic-text test and a first-attempt-rate log on real output
   and tune the accept rows against what a reviewer actually refuses.

Gaps to close (from the bullet ratings):
- AI-accelerated production: add a chain map of AI rough cut, voice,
  B-roll, captions, repurposing with owner of each step and its check;
  pack: generation-specialist (link video-production)
- Variation at scale & localisation: add batch variants from one anchor,
  naming, per-variant cost cap, resize and AR/EN rules; pack:
  generation-specialist
- Automation & agent workflows: add what the role may automate, the
  pipeline of plan, queue, accept, store, and the release gate; pack:
  generation-specialist
- Open & 3D pipelines: add a tool map for ComfyUI, Midjourney, Runway,
  Firefly with when each is outside the route; Blender once part 2
  lands; pack: media-generation
- Hybrid finishing with real footage: add matching rules for generated
  B-roll against live footage (grade, grain, fps, light); pack:
  video-production
- Queues, limits & refusals: add a stall plan when no client photographs
  exist (hold, stills-only, ask producer); pack: generation-specialist

Ratings count: Exceeds 1, Matches 15, Partial 5, Missing 1, Untested 1,
Route 1 (total 24)
