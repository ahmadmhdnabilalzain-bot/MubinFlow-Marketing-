ROLE: WORKER

# Brief: depth review, third wave (units D11 to D14; 4gt, 4gw, 4gx)

Your kickoff message names your unit. Lead:
`session_01CnH9wt6XhAcUhHV3HNiWX3`. Branch `claude/u-depth-<d..>`
from `origin/claude/adoring-franklin-htqrwx`. Time limit 180 minutes.

Follow `docs/briefs/u-depth-1.md` in full ("Why", "Work", "Rules
special to this wave") and everything it points to. Only the units
below are new.

## Template rule

Some units below change a pack template. The validator checks that
every example in the pack carries the template's headings, so when
you add a heading to a template, add it to every example of that
template in the same pack, filled for that example. Run
`node tools/validate-pack.mjs skills/<pack>` after the change.

## Units

- D11 (S13000+): colourist. Also add a "Rejected alternatives" field
  to `templates/grade-pass.md` and point
  `library/m8/alternatives-rejected.md` at it instead of the "Look"
  block.
- D12 (S13100+): compositor and generation-specialist. Also add the
  rejected-alternatives block (see `library/m9/alternatives-rejected.md`
  and `library/m9/alternatives-in-the-plan.md`) to
  `templates/composite-pass.md` and `templates/generation-plan.md`.
  UAE sweep of `evals/generation-specialist/`: replace Egyptian and
  other non-UAE dialect wording with UAE wording, keeping what each
  question tests. A non-Gulf dialect named as an error to avoid may
  stay.
- D13 (S13200+): graphic-designer and business-kit-designer (print,
  signage, brand guidelines, kit items, Arabic in office tools).
- D14 (S13300+): ppc-specialist. Also add an "Options rejected"
  section to `templates/paid-media-plan.md`, fill it in every example
  that follows that template, and point
  `library/m17/options-rejected-record.md` at the section.
