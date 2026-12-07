# Verification: colourist

What was built: the role pack `skills/colourist/` (SKILL.md, ten
playbooks, ten frameworks, the `grade-pass` template, two worked
examples, two checklists, `uae.md`, `tools.md`, `sources.md`) and its
evals in `evals/colourist/` (ten scenarios and a rubric).

## Coverage map

- Matching exposure and balance shot to shot: `playbooks/match-shots.md`,
  `frameworks/measures-and-tolerances.md`.
- Skin across the Gulf's range, white and black dress:
  `playbooks/skin-and-dress.md`, `frameworks/skin-tone-range.md`.
- A look by sector and brand: `playbooks/build-a-look.md`,
  `frameworks/looks-by-sector.md`.
- Faults of generated footage and cures:
  `playbooks/grade-generated-footage.md`,
  `frameworks/generated-footage-faults.md`.
- CDL and LUT discipline: `frameworks/cdl-and-lut-discipline.md`,
  `playbooks/version-and-hand-off.md`.
- Platform re-encoding and delivery:
  `frameworks/platform-re-encoding.md`,
  `playbooks/deliver-for-platforms.md`.
- Reading scopes: `frameworks/reading-scopes.md`.
- Proving consistency: `playbooks/prove-consistency.md`.
- Two engines: `frameworks/two-engines.md`, `tools.md`.

## Checks

Run with a local copy of `org/packs.json` that holds a row for
`colourist`; the row waits on part R of the roster brief. `validate-pack`
passes every check except the frame check on the `grade-pass`
template, which waits for the artifact in `org/artifacts.json`.
`check-lines` passes.

## What remains

Part R merged: the `colourist` row in `org/packs.json` and the
`grade-pass` artifact. Facts marked `[unverified]` need a person to
confirm against the installed engines.
