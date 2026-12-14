# Model families: what each is and what it will not do

Verified: 2026-12-10

Use when choosing or re-choosing a model. Not a price list: a price is the
host's estimate for the exact request [S19]. Not a ranking: a ranking says
which output voters liked, not which model fits the job (see
[choose the model](../playbooks/choose-the-model.md)). The catalogue turns
over month by month; the host's model list for the account decides what you
may name, and this file says what to expect of what it lists.

## The best for each kind (4db), and the owner's three

The owner's rule is the best model for each kind, dated and re-checked:
`docs/benchmarks/best-tools.md`. On 2026-12-10 that is GPT Image 2.6
Sunburst for stills, Seedance 2.5 for film from stills and references,
Wan 3.0 for text to video, Eleven v4 for speech. The three below were
named by the owner; none is the answer to every job.

- Pictures where the layout, the real product or an edit must hold:
  GPT Image 2.6.
- Pictures of a new cartoon or illustrated character: Nano Banana 2.1,
  by the host's purpose line of 2026-12-10 [S42]. Photos, product shots,
  edits of a photograph and exact text go to GPT Image 2.6, the default;
  a character sheet or an edit that must leave all else unchanged goes
  to Seedream 5.5.
- Film, from a still, from references or from words, with sound:
  Seedance 2.5.

## GPT Image 2.6 (OpenAI)

- Two variants. Sunburst is the base model and the one this pack uses,
  at quality max. Flare is the smaller, faster model; it ranks below
  Sunburst (1227 against 1266) and is never offered as a route
  [S1][S24].
- Fields on the maker's API: `quality` (auto, low, medium, high, xhigh,
  max: how much visual detail, such as texture or small lettering),
  `complexity` (low, medium, high: how much the model plans before it
  renders; high when omitted), `size`, `background`, `output_format`,
  `markup` on edits [S1]. Higgsfield's own page lists quality Low to Max,
  1K, 2K or 4K, opaque or transparent background, PNG, GIF or SVG [S24].
  Higgsfield's API catalogue does not list it on the page read [S26]: take
  field names from the host's list, never from the maker's API.
- Custom size: both edges multiples of 16, aspect ratio between 1:3 and
  3:1 [S1].
- Strengths: a prompt written as a spec holds, layout in zones, edits that
  change one thing and keep the rest, transparent assets, a looping GIF,
  an SVG mark [S1][S24]. It leads the human-vote board read for this
  project (Sunburst first by about 40 points; board in
  `docs/research/s4-sb-leaders.md`, read 2026-12-06) [judgment].
- Limits that matter here: it renders quoted text, but the agency never
  asks a model for words on screen (the renderer lays them on). If part of
  an image must stay pixel-identical, the maker itself says composite the
  approved edit into the original [S1]. Omit `input_fidelity` on edits [S1].
- Use Sunburst for the shot and for the finish. No cheaper first pass:
  an owner rule (`LEDGER.md` 4db).

## Nano Banana 2.1 (Google)

- Model code `gemini-nano-banana-2.1`; an update to Nano Banana 2 with
  better quality and realism at 1K (default), 2K and 4K, fixed tiling on
  1:4, 4:1, 1:8 and 8:1 at 2K and 4K, better text rendering, up to 14
  reference images (up to 4 characters, up to 10 objects), grounding with
  Google Web and Image Search, thinking levels minimal, medium (default)
  and high [S5][S24].
- Google's own claims for 2.1: better visual design, mask-based editing,
  subject consistency and more natural images [S6]. These are the maker's
  claims; the project's test decides.
- Image grounding can look up a real building, species or place, and
  cannot look up people [S4]. Use it for a landmark's look, never to
  fetch a person.
- Every output carries C2PA Content Credentials and a SynthID mark [S3].
  Never strip either (SKILL.md, Never).
- Strengths (maker's): many references with roles, conversational edits ("change
  only the shirt"), wide and tall formats [S3][S4]. Google says 2.1 keeps
  a character across multi-turn edits [S5]; the first face is still made
  elsewhere (below). The smallest size listed for 2.1 is 1K [S5]; the
  512 px draft belongs to Nano Banana 2 [S4] and is not confirmed for 2.1.
- Host routing, 2026-12-10: "Only for a new cartoon or illustrated
  character, or when the user asks for Nano Banana 2.1. Not for photos,
  product shots, edits of a photo, or exact text" [S42]. The strengths
  above are the maker's, not a reason to route a photo here.
- Limits: on the board read it ranks below GPT Image 2.6 and several others
  (`docs/research/s4-sb-leaders.md`) [judgment]; Higgsfield's guide advises
  against generating a person from scratch with the Pro model because
  symmetric faces degrade once animated, and that its edits can shift the
  whole frame's colour, so approved edits are masked onto the original
  [S23]. Treat 2.1 the same until a test says otherwise [judgment].
- Shared family names do not guarantee the same reading of a prompt: a
  prompt written for Pro or 2 is re-tested on 2.1 [S23].

## Nano Banana 3 (Google)

Read on 2026-12-10.

- Model code `gemini-nano-banana-3`; Google calls it its best and most
  precise image model yet [S28][S30]. It arrived on Higgsfield on
  2026-12-08 [S24].
- Output 1K (default), 2K, 4K and 8K; thinking levels minimal, medium
  (default) and high; Google Web and Image Search grounding [S28].
- New in this model: native alpha transparency (RGBA PNG), layer
  decomposition into 3 to 6 layers, object cut-outs, hard mask edits,
  upscaling and layered SVG with live text [S28]. On Higgsfield the
  background can be Auto, Opaque or Transparent, and output may be PNG,
  JPG, WEBP or SVG [S24].
- Text: Google describes legible, stylised text for the Nano Banana models
  and names no language [S29]. No Arabic claim was found on the pages
  read, so run the Arabic text test before relying on it
  ([the test](../playbooks/arabic-text-model-test.md)).
- The 512 px size is not supported on 3 [S29].

## Wan 3.0 (Alibaba)

Read on 2026-12-11 (`docs/benchmarks/makers/routing-refresh.md`).

- The board's pick for film from words: text to video 1171 (1160-1182)
  with audio, against Seedance 2.5 at 1150 (1139-1161)
  (`docs/benchmarks/best-tools.md`, 2026-12-10) [judgment].
- Route note: on fal the standard model costs the same as the maker
  direct, USD 0.05, 0.10 and 0.20 a second (about 1.00 for 5 s at
  1080p), so fal needs no Alibaba account or region matching. Prime is
  dearer, 0.068, 0.14 and 0.28 a second. Higgsfield's cheapest read is
  the Prime tier (37.5 credits, 5 s, 1080p); its plain-model "from
  0.038" is below every maker figure and unexplained: unproven.
- Status: the maker page calls it "in preview". Prime may run on the
  standard model under load; `served_model` shows which. Maker and key
  must sit in one region. No Arabic note and no prompt guide are read.
- Until a dated source settles fal (no proof clip is run: `LEDGER.md`
  4cy, 4eb), film from words falls back to Seedance 2.5.

## Seedance 2.5 (ByteDance)

- Five workflows on Higgsfield's API: text to video, image to video,
  reference to video, video edit, video extend [S9].
- Duration 4 to 30 seconds, default 5 [S10][S11]; sound is on by default
  and can be turned off; up to 50 references per clip [S25]. Resolution
  480p, 720p (default) or 1080p on the API pages read [S10]; the app
  changelog says 4K was added on 2026-11-11 [S24]. The pages disagree:
  4K is unproven and never set unless the client asks in writing (4dc).
- `bitrate_mode` standard or high (default high); `generate_audio` default
  true; text to video has `aspect_ratio` (16:9 default; 4:3, 1:1, 3:4,
  9:16, 21:9) and `output_format` mp4 or mov [S10].
- Image to video: `image_url` required, prompt optional, framing follows
  the image, `end_image_url` optional [S11].
- Reference to video: up to 30 images, 10 videos, 10 audio files, at most
  50 items; at least one array required; audio alone is accepted; each of
  video and audio is normalised to at most 30 seconds in total [S12].
- Video edit takes a source video and no duration (the output keeps the
  source's length within about 0.3 seconds and its framing) [S13][S7].
  Extend takes a source video and a duration of 4 to 30 [S14].
- Draft Mode and Seedance 2.5 Flash exist [S24]; this pack does not use
  them (`LEDGER.md` 4db). Render the chosen shot at delivery size; 4K
  only when the brief asks in writing (`LEDGER.md` 4dc).
- On the film board read for this project Seedance 2.5 sits in a top-eight
  band with overlapping intervals, behind Wan 3.0 and MiniMax H3 on the
  point estimate (`docs/research/s4-sb-leaders.md`) [judgment]. The owner
  chose it; what the ranking omits is why it still wins here: references
  with roles, a last frame, audio in the same pass, edit and extend in
  one family, and a maker guide that covers all of it [S7].
- Price, read 2026-12-11 and not a quote: fal lists 0.2205, 0.4730,
  1.164 and 1.840 a second at 480p, 720p, 1080p and 4K (5 s at 1080p
  about USD 5.82). Higgsfield's API page says "from 0.118" a second
  (5 s about 0.59), ten times below fal and below fal's 480p row. The
  gap is unproven: no file says which resolution 0.118 is. Until the
  host's estimate for the exact 1080p request is logged against it,
  quote the host estimate and never the 0.118 [S19]
  (`docs/benchmarks/makers/routing-refresh.md`, section 4).
- Limits: timestamps are time budgets, not edit points; subtitles, signs
  and exact figures need prepared material and post-production [S7].

## The rest of the catalogue

Higgsfield's own routing [S23]:

- Exact text or layout: GPT Image. Its page names 2.5, was dated 2026-11-01
  and so predates 2.6 (2026-11-05 [S24]): not confirmed for 2.6.
- A new person: Soul 2.0. A recurring person: a Soul ID into Soul 2.0.
  A real photograph edited so the person stays the same: Seedream 5.0
  Pro. These are first choices for a person, not fall-backs.
- Vector and brand: Recraft. Film frames: Soul Cinema. Extreme tall or
  wide formats (1:2, 2:1): Grok Imagine.
- An end-frame clip: Veo 3.1 Lite (silent unless audio is enabled) or the
  Seedance family. A sound-critical brief: compare HappyHorse. A
  transferred performance: motion control. Kling 4.0 and its Flash
  version also exist for film [S24].

For the other kinds of job, use these when the first choice fails twice
(see [after a refusal](../playbooks/after-a-refusal.md)), and name the
reason in `why`.

## Where a model is offered

The changelog says Seedance 2.5, Flash, Draft Mode and 4K are not offered
in one named region [S24]. It says nothing about the UAE: whether the
account's region offers each model is not confirmed. The host's model
list for the account decides what the plan may name.

## What no model here does

Seeds: Higgsfield says it does not expose seed, steps or CFG on most
models; identity is held by references and anchor images, so "make this
again" means reusing an asset, not a number [S23]. Where the host does
show a seed, record it in `settings`.
Reliable Arabic or English lettering on a pack, a sign or a screen: not
asked of any model (the renderer does it). A model's Arabic claim is proved
by [the Arabic text test](../playbooks/arabic-text-model-test.md) first.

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
