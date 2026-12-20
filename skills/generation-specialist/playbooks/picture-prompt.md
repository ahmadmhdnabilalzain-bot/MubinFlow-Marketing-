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
   prompt) and the clean areas are described by position [judgment].
2. If a real product, place or person is shown, attach the client's
   picture as a reference with a role, and decide the fall-back composite
   now ([references and consistency](references-and-consistency.md)). Done
   when each real element has a reference or a composite row.
3. Write the prompt in Nano Banana 3's own order: a described scene with a
   strong verb ([anatomy](../frameworks/picture-prompt-anatomy.md)). Done when
   it names use,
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

- Scene order: any picture, with the layout stated in plain English.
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
  needs cropping loses the framing the film will follow [judgment].
- A series (six variants of one scene): fix every constant in one block of
  the prompt and change one variable per variant, so differences can be
  read ([references and consistency](references-and-consistency.md)).
- Wide or tall assets: Nano Banana 3 lists ratios from 4:1 to 1:8 [S3];
  set the ratio in the field, never in the prompt.

## Quality gate

The prompt, read aloud, describes a photograph a person could take; every
reference has a role; no word the renderer should set is in the prompt; the
fields hold the shape and the cost.

## Output

`promptData`, `references`, `settings` and `accept` of the asset row.

## Failure modes

- The ratio only in the prompt text while the field sits at its default:
  the classic error [judgment].
- "Make it look expensive": mood words with no light, material or framing.
- Asking for a product "exactly as shown" and trusting it: the model keeps
  it in part; the accept row checks it and the composite stands behind it.
- A prompt copied from the other model's guide.
- Iterating without a hypothesis: say what failed, change one thing [judgment].

## Effort

Fifteen minutes an asset; an hour for a hero still with references.
