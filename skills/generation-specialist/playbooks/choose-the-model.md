# Playbook: choose the model for a job

Verified: 2026-12-06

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

## The table when the host has no row [judgment unless tagged]

Picture rows follow the host catalogue's purpose lines of 2026-12-10
[S42]. Where it differs, the host's live list for the account wins.

- A designed image, a layout in zones, a series of variants, an edit that
  must change one thing: GPT Image 2.6, Flare to find the shot, Sunburst
  when detail, faces, products or edit accuracy must hold [S1][S24].
- A product from several angles, a product shot, a photograph, an edit
  of an accepted picture, text on a picture: GPT Image 2.6, the host's
  default; Sunburst for detail, Flare for drafts [S42][S1]. An edit of a
  supplied image that must leave everything untargeted unchanged,
  face edits on real photos included, and a character sheet: Seedream
  5.5 [S42]. A new cartoon or illustrated character: Nano Banana 2.1
  [S42]. Nano Banana 3 and GPT Image 2.6 Flare: only when asked for by
  name [S42].
- An invented person who must be the same in several pictures: Higgsfield
  routes a new person to Soul 2.0 and a recurring one to a Soul ID into
  Soul 2.0, and warns against making a person from scratch on the Nano
  Banana line [S23]. Cast first on Soul 2.0 (6 to 8 variants, pick one),
  accept the anchor, then vary the rooms from it with Seedream 5.5, which
  keeps everything untargeted unchanged [S42][judgment]. Seedream 5.5 is
  also the lane for editing a real photograph so the person stays the
  same [S42] (consent first). A Soul ID is a likeness and a paid step.
- A transparent mark or sticker, an SVG: GPT Image 2.6 with transparent
  background and the format set [S1]; a logo or icon as vector art:
  Recraft V4.1 [S42].
- A vector brand mark, or packshots of an invented product: Recraft
  [S23]; a trained character: Soul ID [S23].
- A clip that begins from an accepted still: Seedance 2.5 image to video,
  with `end_image_url` when the ending is fixed [S11].
- A clip with the same product or person across shots: Seedance 2.5
  reference to video, with a role for every reference [S12][S7].
- A clip where no still can exist: Seedance 2.5 text to video, one action
  arc [S10][S8].
- Several tests of one idea before the final: Seedance 2.5 Draft Mode or
  Flash, then the render of the chosen one [S24].
- A fix to a clip you accepted except one thing: Seedance 2.5 video edit
  with the edit scope and the content to keep [S13][S7].
- A sound-critical brief: A/B against HappyHorse [S23].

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

## Decision points

- Two models fit: the one whose maker's guide covers your input, then the
  one the client's last accepted asset used (continuity), then the cheaper
  by the host's estimate.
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
- Taking 4K or Sunburst because it exists (see
  [settings](settings-and-cost.md)).
- Choosing on a board older than the version in use.

## Effort

Ten minutes an asset when the host has a row; thirty when it has not.
