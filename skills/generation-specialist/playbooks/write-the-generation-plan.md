# Playbook: write the generation plan

Verified: 2026-12-06

## Trigger

A `production-plan` is signed and holds at least one generated part. No
asset is made, and no paid request is submitted, until the
`generation-plan` is signed.

## Inputs

Signed `production-plan` (and the reviews it gained: yours, and the film
editor's for a film), `creative-brief`, `brand-guidelines`,
`arabic-brand-sheet`, the money reserved for the piece. Template and field
meanings: [generation-plan](../templates/generation-plan.md).

## Steps

1. Review the production plan first. Answer one question for each shot:
   can it be made right the first time? Run [design a
   shot](design-a-shot.md). If a shot scores 3 or more, return it to the
   Graphic Designer with the points and a change that fixes it. Done when
   every shot is made-able or returned, and your review (agree, change or
   object) is on the plan.
2. List the assets. One row for every picture, film, voice, effect and music
   the plan needs: stills before the films that start from them, anchor
   assets before the shots that use them. Done when every shot of the
   production plan is served by at least one asset and no asset serves no
   shot (`purpose` names the shot or picture).
3. For each asset, fill: `kind`, `model` and `why` ([choose the
   model](choose-the-model.md)), `promptData` (the data of the prompt per
   its anatomy file, not a free essay), `references` with roles,
   `settings` as pairs ([settings and cost](settings-and-cost.md)).
4. Set `after`: the assets that must be accepted first. A `film-from-still`
   names its still. An asset that uses a reference made in this plan names
   the reference's asset. Voice before the film that takes it as
   reference. Draw the order as a list; no loop. Done when the order is
   acyclic and the first assets have an empty `after`.
5. Write `accept`: at least three checks per asset that the reviewer can
   pass or fail by looking and listening, from the asset's own faults
   ([accept rows](../frameworks/accept-rows.md)). Done when each row names
   what is looked at and what passes.
6. Set `attempts` to 1 or 2: 2 for the assets whose risk score is 1 or 2,
   or that depend on a new reference; 1 where the shot is safe or an
   anchor already carries it [judgment]. A third attempt is never planned
   (the operator decides it; the host refuses it).
7. Write `risks`: for each asset with `attempts` 2, or a risk point, what
   may fail the first time and the fall-back (another
   model, a composite, a changed shot), with the fall-back's own
   estimate: the signed risk is what lets you use it without a new plan
   version. Done when each fall-back is a concrete action with the asset
   it affects and its cost.
8. Compute `estimate` per asset and `total`. Done when total is at or
   under the money reserved. Never ask a model for words on screen: no
   `promptData` carries lettering, a logo or Arabic text; where words
   appear in the piece the renderer lays them on and the plan says where.
   Write each asset's `confirmed` setting and its `size` or `seconds`
   ([confirm before paid](confirm-before-paid.md)); the host refuses a
   paid call without them. Done when every asset has both.
9. Run the [plan review check](../checklists/plan-review.md). Done when it
   passes on evidence.
10. Send to the `quality-reviewer` and then the `creative-director`. Answer
    a refusal row by row; do not argue a taste.

## Decision points

- The reserve is too small: say which assets to drop or which tier to lower;
  list the cost of each; the Creative Director decides.
- The reviewer asks for 5 accept rows on a simple asset: add them if each
  catches a real fault; a row that cannot fail is noise [judgment].
- After sign-off an asset must change (a new shot, another model): a new
  version of the plan, signed again; the host allows paid requests only for
  an asset of a signed plan and within its estimate.
- A piece with film and stills: stills come first in `after` so a still
  refused does not waste a film.

## Quality gate

Every shot served; `after` acyclic; no asset without `model`, `why`,
settings, estimate, 3 or more accept rows, attempts 1 or 2; risks named;
total within reserve; no asset asks for words.

## Output

A `generation-plan`, signed off by the Creative Director agent after the Quality
Reviewer's review.

## Failure modes

- Accept rows that restate the prompt ("a nice picture").
- A film listed without its still in `after`.
- `attempts: 2` on everything: the first attempt is then not planned to be
  right.
- A total that omits a planned second attempt.
- Promise-language in `why`: "will look perfect"; state the evidence and the
  risk.

## Effort

Two hours for a piece of three films and two stills; half a day for a set.
