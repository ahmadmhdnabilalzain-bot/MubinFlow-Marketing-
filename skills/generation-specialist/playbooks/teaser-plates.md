# Playbook: plates for a teaser post

Verified: 2026-12-11

## Trigger

A teaser or title sequence for a post, where the Film Editor holds a
locked cut map and you make the plates the cut needs. Plates are made at
the network's delivery size ([settings and cost](settings-and-cost.md),
LEDGER 4dc). We make no cinema job.

## Inputs

The locked cut map (shot, length in the cut, what it needs), the
reserve with its hold, the free generations on the plan, consent rows,
the client's approved stills, the film's frame rate and ratio.

## Steps

1. Count the work. Plates are made one per shot, never one per scene.
   Made length = cut length + handles. Handles are 1 s at each end
   (2 s in all) unless the editor writes otherwise: 36.0 s usable in 14
   plates is 36.0 + 28.0 = 64.0 s made. Done when each plate row shows
   cut, handles and made length.
2. Estimate it in made seconds, not usable ones: one full pass is 64.0
   made seconds at the code's estimate per second. Add the repairs (the
   plates the first look already failed, each at made length) and the
   worst case: each plate at its planned attempts, two at most. The
   worst case plus the 15 per cent hold must sit inside the reserve. Done when
   the table
   shows first pass, repairs, worst case, hold, reserve.
3. Order by risk, hardest first. Faces that turn, particles, crowds,
   falls and rolls go first and take the free generations; an easy
   wide that fails costs little. Done when the free generations are
   named against the plates.
4. Frame and rate. Set `aspect_ratio` to the post's ratio (9:16, 16:9 or
   1:1) in the field, never as words in the prompt. The model's own frame
   rate is read from the render; the conform to 24 fps is declared to the
   editor, not asked of the model. No plate is upscaled past 1080p.
5. Handles are real action, not padding: the first and last second
   carry the same light and a slow, continuing move, so the editor can
   slide the in and out. A plate whose handles hold a different face or
   a cut-off move is refused. Done when the first and last second are
   accept rows.
6. Words in frame are never made by a model. A title or date plate
   leaves a clean area; the designer sets the type, right to left and
   left to right as the brief says; the sound is the Film Editor's.
7. Delivery to the editor: plates only, no sound (`audio` off), neutral
   grade, no grain and no "cinematic" in the prompt (the grade pass and
   the finishing house add the look). The note lists the frame rate,
   the handles, the `served_model` of each render and the plates made
   to be replaced if a payoff cannot be shown.
8. Anyone who must look like a real star: written consent that names
   generation by a model, or an invented person. A contract for live action
   does not cover it; stop and tell the Director ([people and
   consent](people-and-consent.md)).

## Choosing

- One plate per shot, priced in made seconds, hardest first.
- Plates with no sound and neutral light for the editor to grade.
- Words in frame: never made by a model; set by the designer.
- Near alternative: the client's own earlier footage; fits generic
  atmosphere, not a plate that must match a named star or location.

## Decision points

- One long pass for a climax is refused: a fault rate of two to three a clip
  makes a redo the norm and
  one fault costs the whole climax; the editor needs plates. A short
  multi-shot pass is allowed for a quick-cut montage, after a one-shot
  proof passes.
- Hard physics (falls, rolls, crowds): plan the implied version at once
  ([hard subjects](crowd-people-and-contact.md)).

## Output

The plate rows of the `generation-plan`, the money table, the free
generation list and the note to the film editor.

## Failure modes

- Pricing usable seconds and running out at the repairs.
- 21:9 written in the prompt and the field left on a default.
- Handles that hold a different face.
- A star's likeness on a live-action contract.

## Effort

Two hours to plan 14 plates; a minute a plate to check.
Example: [teaser plates](../examples/glass-ferry-teaser-plates.md).
