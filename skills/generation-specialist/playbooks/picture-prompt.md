# Playbook: write a picture prompt

Verified: 2026-12-06

## Trigger

An asset of kind `picture` has its model chosen. Also the still that a
`film-from-still` will start from.

## Inputs

The asset row's purpose, `production-plan` shot, `brand-guidelines`, the
client's reference pictures, `arabic-brand-sheet` where Arabic is laid on
later. Structure per model: [picture prompt
anatomy](../frameworks/picture-prompt-anatomy.md).

## Steps

1. State the destination's shape and where the renderer will place words
   and the logo. Done when the ratio is set as a field (never only in the
   prompt) and the clean areas are described by position [S23].
2. If a real product, place or person is shown, attach the client's
   picture as a reference with a role, and decide the fall-back composite
   now ([references and consistency](references-and-consistency.md)). Done
   when each real element has a reference or a composite row.
3. Write the prompt in the model's own order: the spec for GPT Image 2.6,
   the narrative for a cartoon on Nano Banana 2.1. Done when it names use,
   subject, setting, light, framing, style, what stays clean and what must not
   appear.
4. Remove everything a model cannot hold: words, logos, small figures, a
   count above three, fine hands (see the [fault
   catalogue](../frameworks/fault-catalogue.md)). Done when no clause
   depends on one.
5. Set the size, quality and variant on the smallest tier that serves the
   destination ([settings and cost](settings-and-cost.md)). Done when each
   costly field is set explicitly.
6. Write three accept rows from the real faults of this subject
   ([accept rows](../frameworks/accept-rows.md)). Done when each can be
   passed or failed by looking.
7. Run the [pre-submit check](../checklists/before-submit.md). Done when it
   passes on evidence.

## Choosing

- Spec order: GPT Image 2.6 and other layout-heavy routes.
- Narrative order: a stylised or cartoon piece on Nano Banana.
- Reference first: any real product, place or person; composite named
  as the fall-back.
- Near alternative: edit an accepted picture; right when one thing
  changes and the rest must stay.

## Decision points

- No draft first: no smaller-size or Flash trial on client work; Flare
  exists but is never offered
  (`LEDGER.md` 4db). Fix an open composition in the prompt and the
  reference map, then make the final with the chosen model. Every render
  counts in `attempts` and in the estimate [judgment].
- Pictures that will become film: the still is made at the film's aspect
  ratio and at the size the film model needs, never larger; a still that
  needs cropping loses the framing the film will follow [S11].
- A series (six variants of one scene): fix every constant in one block of
  the prompt and change one variable per variant, so differences can be
  read ([references and consistency](references-and-consistency.md)).
- Wide or tall assets (1:4 to 1:8): GPT Image 2.6 allows 1:3 to 3:1 [S1];
  beyond that, Nano Banana 3 only when the client or the plan asks for it
  by name [S42]; otherwise make 1:3 and extend by layout.

## Quality gate

The prompt, read aloud, describes a photograph a person could take; every
reference has a role; no word the renderer should set is in the prompt; the
fields hold the shape and the cost.

## Output

`promptData`, `references`, `settings` and `accept` of the asset row.

## Failure modes

- The ratio only in the prompt text while the field sits at its default:
  Higgsfield names this the classic error [S23].
- "Make it look expensive": mood words with no light, material or framing.
- Asking for a product "exactly as shown" and trusting it: the model keeps
  it in part; the accept row checks it and the composite stands behind it.
- A prompt copied from the other model's guide.
- Iterating without a hypothesis: say what failed, change one thing [S23].

## Effort

Fifteen minutes an asset; an hour for a hero still with references.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Nano Banana on the Gemini API: Nano Banana 3 (gemini-nano-banana-3) adds
  native alpha PNG, 3 to 6 layers, object segmentation, depth and normal maps,
  and upsampling to 2K, 4K or 8K; 2.1 covers 1K to 4K; 2 Lite is fastest and
  cheapest but weak with many references or multi-turn edits; every image
  carries SynthID [S16405].
- Runway's page lists Nano Banana 3 at 4 credits for 1K, 6 for 2K, 12 for 4K
  and 35 for 8K, a credit costing $0.01; a second vendor's price for
  comparison, not the product's [S16408].
