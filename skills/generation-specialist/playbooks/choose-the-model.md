# Playbook: choose the model for a job

Verified: 2026-12-10

## Trigger

A signed `production-plan` holds a picture or a shot that is generated, and
the `generation-plan` has no `model` for it yet. Also: a refused attempt
whose cause is the model (see [after a refusal](after-a-refusal.md)).

## Inputs

`production-plan` (route and reason for the part), `creative-brief`,
`brand-guidelines`, the client's own pictures, the host's model list for
the account and its routing data (per kind of job: the model, the mode and
the share accepted at the first attempt, with dates). Template:
[generation-plan](../templates/generation-plan.md).

## Steps

1. Write the job in one sentence with its inputs and its output: "a 9:16
   still of the real tin on a stone counter, from the client's photo" is a
   job; "a nice coffee picture" is not [S23]. Done when the sentence names
   the kind (picture, film from a still, film from words, voice, effects,
   music), the inputs you hold and the destination's shape.
   Also ask whether a bigger size serves the piece at all: a 6 s title
   on a phone gains nothing from 4K. Write the question and the answer
   [judgment].
2. Settle the two filters Higgsfield itself puts first: does the job need a
   real product, place or person, and does it need exact words [S23]? A real
   thing means a reference or a composite ([composite or
   generate](composite-or-generate.md)); words mean the renderer, never the
   model. Done when each answer is written.
3. Read the host's routing row for this kind of job. Where it names a
   model and mode, take it unless a rule in "When the ranking is wrong"
   applies. Where it has no row, use the table below. Done when a model and
   mode are chosen.
4. Check the contract, not the name: input type, duration, resolution,
   audio, reference capacity, last-frame support (`model-families.md`).
   Seedance 2.5's limits are not Seedance 2.0's [S23]. Done when each need
   of the job is met by a field the host lists.
5. Write `why`: the route, the one fact that decided it, its source tag and
   date. Done when a reviewer can see why without asking.
6. Name the second model in `risks` as the fall-back, with the single
   trigger for using it. Done when `risks` holds it.

## Choosing: the best model for each kind [judgment unless tagged]

Rule (`LEDGER.md` 4db): the best model, never a cheaper draft. Price
is read after the pick and never ranks it. Evidence, boards and
access gaps: `docs/benchmarks/best-tools.md` and `best-tools-2.md`
(dated 2026-12-10). Where the host's live list or purpose line
differs, say so in `why`.

- Photographic still (product, place, food, interior), a layout, a
  series, an edit: GPT Image 2.6 Sunburst, at delivery size. Quality
  `high` first; `max` only when `high` fails the accept rows, and the
  `why` names the row that failed.
  First on the text to image board by 39 Elo, tied first for editing
  [S42][S1]. Fall-back: Nano Banana 3, named by us, not only on request.
- Size: never generate or upscale to 4K unless the client's brief
  asks for it in writing (`LEDGER.md` 4dc). Default output is the
  platform's delivery size, e.g. 1080x1920 for Reels. "Best" means
  the best model, not the highest resolution. Price at delivery size.
  Pick the lowest resolution tier of that model that reaches the
  delivery size (1080 x 1920 is 1080p, not 4K), and keep 4K only
  where the delivery profile needs it. Write the host's estimate for
  that tier with its date, the figure and its unit (credits or
  USD): "estimate, 2026-12-11: ..." [judgment].
- Edit of a real photograph that must leave all else unchanged, face
  edits and character sheets: Seedream 5.5, by the host's purpose line
  [S42]. It ranks lower on the editing board; mask and composite an
  approved GPT Image edit instead where that can hold.
- A new photographic person: Soul 2.0; a recurring one: a Soul ID into
  Soul 2.0 [S23][S42]. Then vary rooms from the accepted anchor with
  GPT Image 2.6 Sunburst or Seedream 5.5 [judgment].
- Vector mark, logo, icon: Recraft V4.1 vector [S42]; a transparent
  mark or SVG: GPT Image 2.6 Sunburst [S1]. Cartoon character: GPT
  Image 2.6 Sunburst; Nano Banana 3 for a painterly style.
- Arabic type in a picture: our renderer. A model attempts it only
  after [the Arabic text test](arabic-text-model-test.md).
- Product held true in film, or one person across shots: Seedance 2.5
  reference to video, a role for every reference [S12][S7]. Fall-back
  for a product: MAGI-2; for a person: Kling 4.0 elements.
- A clip from an accepted still: Seedance 2.5 image to video, with an
  end image when the ending is fixed [S11]. The field is
  `end_image_url` on the API's image-to-video page and `end_image` in
  `omni_reference` on the host (`seedance-2-5.md`, 2026-12-10).
  Fall-back: MAGI-2.
- A clip where no still can exist: Wan 3.0 text to video; fall-back
  Seedance 2.5. No proof clip: settle the route free (storyboard, dated
  sources) and make the one real clip.
- A fix to an accepted clip: Seedance 2.5 video edit with the scope
  and the content to keep [S13][S7].
- A look, not a fact (CGI or stylised film): Cinema Studio Video 3.0;
  exact CGI, towers and walk-throughs: Blender.
- A sound-critical brief: compare HappyHorse [S23].
- Voice-over: Eleven v4 (English; Gulf Arabic after the attested-usage check);
  fall-back Eleven v4 Turbo. Music: Lyria 3 Pro for instrumental,
  ElevenLabs Music v2.5 for cleared lyrics. Effects: ElevenLabs.
- 3D from pictures: Rodin Gen-2.5 at High or above; fall-back
  Hunyuan3D v3.
- Never use a Flash, Lite, Mini, Turbo, Fast or Draft variant, or a
  Draft Mode render, for a client asset. Seedance 2.5 Flash, GPT Image
  2.6 Flare and Rodin Fast are not routes in this pack: Flare exists
  but is never offered.

## When the ranking is wrong for the job

A public board orders models by votes on open prompts. Distrust it here
when:

1. The gap is inside the intervals: the models are tied, so choose by
   contract (inputs, references, last frame, audio) and then by your own
   record.
2. The board tests text to video or text to image; your job is from a
   reference or a still, which it does not test [judgment].
3. The board does not test Arabic, a real product kept true, 9:16 framing,
   a person in Gulf dress, or a brand colour; those are our jobs
   (`docs/research/s4-sb.md`).
4. Your own record disagrees: the host's share accepted at the first
   attempt, by model and kind of job, over the last 30 days with at least
   10 assets of that model and kind, outranks the board [judgment]. (A
   monthly audit needs 20 per kind before it concludes: a routing row is
   a bet that is re-tested, a finding is a claim.)
5. A term rules it out (training on a client's material, no advert use).
   The terms are the product's to settle; if unknown, ask, do not assume.
6. The board is older than the model's last version: a new version
   re-orders it, and a prompt written for the old one does not carry [S23].
   Likewise a guide older than the version: the Higgsfield routing page
   read names GPT Image 2.5, and 2.6 shipped four days after its date
   [S23][S24]; its advice on GPT Image is applied to 2.6 as "not
   confirmed" until the host's routing row says so.

Write the departure as: "board says X; chosen Y because rule n; evidence".

## How much can a small test show

Read for "is it reliable", a pass rate, an acceptance test on a few
shots. Use the exact (Clopper-Pearson) two-sided 95 per cent interval
for k passes in n [S135]. The table was computed with a script
that inverts the binomial tail (lower bound: chance of k or more passes
is 2.5 per cent; upper bound: chance of k or fewer is 2.5 per cent).

| n | k = n | k = n - 1 |
|----|---------|---------|
| 5 | 48 to 100 | 28 to 99 |
| 6 | 54 to 100 | 36 to 100 |
| 8 | 63 to 100 | 47 to 100 |
| 10 | 69 to 100 | 55 to 100 |
| 12 | 74 to 100 | 62 to 100 |
| 15 | 78 to 100 | 68 to 100 |
| 20 | 83 to 100 | 75 to 100 |
| 25 | 86 to 100 | 80 to 100 |
| 30 | 88 to 100 | 83 to 100 |

Values are per cent, rounded. Read: 5 of 6 passes leaves 36 per cent as
a possible true rate; a pass rule of 5 in 6 cannot exclude a poor rate.

Rules [judgment]:

1. A count whose interval still holds a poor rate supports no
   reliability claim. Enlarge the sample until the lower bound clears the
   rate the job needs, or reframe the claim: "passed this sample".
2. State the interval beside the count, never the count alone.
3. Readers that are models from one family share errors: calibrate them
   first on a set of known-bad outputs, and count how many they catch.
4. The same table serves [accept rows](../frameworks/accept-rows.md).

## Decision points

- Two models fit: the one whose maker's guide covers your input, then the
  one the client's last accepted asset used (continuity), then the one
  that ranks higher on the board for the job. Price is never the tie-break.
- The job sits between two models (a product shot with a person): split it
  into two assets, one per model, joined by a composite or a reference.
- No model can do it (a close hand on a fine tool, a crowd): change the
  shot ([design a shot](design-a-shot.md)); never write a hopeful prompt.

## Quality gate

Every asset has a model, a mode, a `why` with a source and a date, and a
fall-back. No `why` says only "best" or "newest".

## Output

The `model` and `why` fields of each asset row of the `generation-plan`.

## Failure modes

- Choosing by name: the famous model on a job its guide does not describe.
- One favourite for everything: Higgsfield names this the commonest and most
  damaging error, since the model decides more than the wording does [S23].
- Taking a lower tier to save credits. Settings follow the job's need
  (see [settings](settings-and-cost.md)); the model never steps down.
- Choosing on a board older than the version in use.

## Effort

Ten minutes an asset when the host has a row; thirty when it has not.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Runway lists 78 models by id, among them kling_4 (3 to 30 s, 720p or 1080p)
  and gemini_omni_flash_1.2 (360p to 4K) [S16409]; per-second credits include
  kling3.0_pro 12 (17 with audio), veo3.1 20 (40 with audio), seedance2_5 480p
  20 [S16408].
- Nano Banana on the Gemini API: Nano Banana 3 (gemini-nano-banana-3) adds
  native alpha PNG, 3 to 6 layers, object segmentation, depth and normal maps,
  and upsampling to 2K, 4K or 8K; 2.1 covers 1K to 4K; 2 Lite is fastest and
  cheapest but weak with many references or multi-turn edits; every image
  carries SynthID [S16405].
