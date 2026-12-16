# Checklist: the plan before it goes to review

Run before sending a `generation-plan` to the `quality-reviewer`. Every item
passes or fails on evidence.

## Coverage

- [ ] Every shot and picture of the signed production plan is served by at
  least one asset; no asset serves nothing.
- [ ] The production plan carries your review (agree, change or object) and,
  for film, the film editor's.
- [ ] Each shot was run through the risk screen; none of 3 points or more
  is unchanged.

## Each asset

- [ ] `kind` is one of the six; `model` names provider, model, variant and
  mode; `why` has a source tag and a date.
- [ ] The model's contract fits the job: inputs, duration, resolution,
  audio, reference capacity, last frame.
- [ ] `promptData` carries no words on screen; clean areas are placed.
- [ ] Every reference has a role and an exclusion; every person has a
  consent or clearance id.
- [ ] Every size is one the model's adapter accepts: the
  plan passes `tools/check-picture-plan.mjs`; a failing plan is not sent.
- [ ] Every prompt follows its maker page's wording rules (Nano Banana
  3: positive wording, at most one short exclusion line).
- [ ] `settings` set every costly field, as pairs.
- [ ] A `film-from-still` names its still in `after`; a film that takes a
  voice names the voice asset.
- [ ] `accept` has at least three rows, each checkable by looking or
  listening, covering the brief, a truth, a fault and the fit.
- [ ] `attempts` is 1 or 2, and 2 only with a reason; where a rate is
  stated, 1 / p is 2 or less, or the asset is marked not ready.
- [ ] Every row that shows a person has a consent or clearance id in its
  consent id column.

## The whole

- [ ] `after` is acyclic; the first wave has an empty `after`.
- [ ] `risks` name a fall-back for each risky asset.
- [ ] Every estimate comes from the host with a date; each is the worst
  case of its asset.
- [ ] The total is at or under the money reserved; if not, the options are
  listed.
- [ ] The words, logo and price are placed by the renderer, listed under
  Words on screen.
- [ ] No line promises a result; a target is a number with its basis.
- [ ] Lines are at most 80 characters and the template's headings are kept.
