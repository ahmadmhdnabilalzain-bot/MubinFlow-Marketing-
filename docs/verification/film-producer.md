# Verification: film-producer pack

## What was built

Round 62, unit P0: the wiring and the frame of the Producer-Director.
`film-producer` now produces `production-plan` (`org/artifacts.json`);
`graphic-designer` is a reviewer. The pack at `skills/film-producer/`
holds the router, one template and one example moved from the designer,
the moved plan playbook, one checklist and stubs for the files that
units P1 to P4 write. Evals at `evals/film-producer/`.

## Coverage map

- Role, principles, acting alone, escalation: `SKILL.md`.
- Writing the plan: `playbooks/write-the-production-plan.md`,
  `templates/production-plan.md`, `checklists/plan-check.md`.
- Craft files: stubs, written by P1 to P4.

## Checks

- `node tools/validate-pack.mjs skills/film-producer`
- `node tools/check-lines.mjs`
- `node --test tools/*.test.mjs`
- `npm run gen`, then no diff after commit.

Open: the minimum counts for examples and sources in `org/packs.json`
are lowered until P3 and P4 land; they are to be raised then.
