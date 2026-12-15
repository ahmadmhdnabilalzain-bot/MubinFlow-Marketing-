# Template: generation-plan

One per generated piece, written after the `production-plan` is signed and
before any asset is made. It stays inside the agency. Maker:
`generation-specialist`; reviewer: `quality-reviewer`;
signer: `creative-director`. The host allows a paid request only for an
asset of a signed plan and within its estimate, so a plan that omits an
asset cannot make it. Fill every field. Where something does not apply
write "Not applicable:" and why. Playbook: [write the generation
plan](../playbooks/write-the-generation-plan.md). Examples follow this
block heading for heading.

```
# Generation plan (`generation-plan`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `generation-specialist`
- Status: draft | in review | changes requested | signed off | superseded
- Built from: `production-plan` v<n> (signed off, required); also
  `creative-brief`, `brand-guidelines`, `arabic-brand-sheet` v<n> where
  used
- Reviews: `quality-reviewer`: agree | change | object, YYYY-MM-DD
- Sign-off: `creative-director`, YYYY-MM-DD

## Assets
One block per asset, in the order they will be made. Fields, in order:

### Asset <id>
- id: lower case with hyphens, unique in the plan.
- purpose: the shot or picture of the production plan it serves, in one
  line; never "background".
- kind: picture | film-from-still | film-from-words | voice | effects |
  music.
- model: provider, model, variant and mode as the host lists them (for
  example the model and the workflow); the host's name, not a nickname.
- why: the route and its source: the rule or the fact that chose this
  model, its tag and date; the departure from the host's routing row, if
  any, in the form "board says X; chosen Y because rule n".
- promptData: the data of the prompt in the order its anatomy file gives
  (use, subject, setting, light, framing, style, clean areas, exclusions;
  for film: shot, subject, action, light, audio, exclusions, stages). No
  lettering, logo or Arabic text. Written as short lines.
- references: one line each: the asset or client file, its role, what to
  use, what not to use, its consent or licence id where a person appears.
- consent id: a column for every row that shows a person: the consent or
  clearance id (see people and consent, before submit); else "none: no
  person".
- settings: pairs, one per line, for every costly field: ratio, size or
  resolution, duration or frame rate, quality or variant, audio, bitrate,
  output format, seed where the host shows one.
- after: the ids that must be accepted first; empty for a first asset. A
  film-from-still names its still.
- estimate: USD micros, the worst case of the asset: the host's estimate
  for one attempt times attempts, with the date of the estimate.
- accept: at least three checks, one per line, each naming what is looked
  at and what passes (see accept rows).
- attempts: 1 or 2.

## Risks
One block per asset with a risk: what may fail the first time, the
trigger, the fall-back (another model, a changed shot, a composite, a cheaper
test) and the cost of it.

## Alternatives rejected
One block per asset, named with the asset id. Fields, in order:
- Chosen: the model or route and the one fact that chose it.
- Rejected 1: the nearest model or route not taken; Why: a fact (a
  price, a limit, a licence line, a test score, a shutdown date); Tried:
  yes (score) or no.
- Rejected 2: the same.
- Reopen when: what would change the choice (a price, a date, a test).
Where only one route exists (a client-named model), write "Not
applicable:" and say so. Method: [alternatives in the
plan](../library/m9/alternatives-in-the-plan.md).

## Total
- Total: USD micros, the sum of the estimates; at or under the reserve.
- Over the reserve: the assets to drop or lower, with their costs, for the
  Creative Director to choose; or "Not applicable:".

## Open items
| Item | Owner | Due |
|------|-------|-----|
Consents, pictures awaited, clearances, decisions; owner is an agent id,
`client` or a named person with their role; due is YYYY-MM-DD or a dash.

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `quality-reviewer` | accepts each attempt against its accept rows | - |
| `film-editor` | receives accepted assets | - |
| `graphic-designer` | lays the words on pictures | - |
| `compositor` | takes its assets | - |
| `colourist` | takes its assets | - |
| `sound-designer` | takes its assets | - |
| `web-developer` | orders site pictures from the plan, imports them | - |
| `creative-director` | signs the plan | - |
One row per consumer; `By` is a date or `-`; no condition inside a row.
```
