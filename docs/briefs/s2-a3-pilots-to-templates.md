# Brief: stage 2, unit A3: the three pilots meet their templates

ROLE: WORKER

Branch: `claude/s2-a-foundation` (continue on it after merging the
integration branch). Lead: the session that started you. Time limit:
60 minutes. Open no pull request. Do the work yourself.

## Goal

The packs have fixed their templates and examples: each template is
one fenced block, each example carries its headings and fills every
field. The three pilot schemas (`client-brief`, `marketing-strategy`,
`client-report`) were written against the old ones and loosened to
fit. Rewrite each to its fixed template, with a fresh fixture from the
fixed example, so that `MARKETING_PENDING_PACK_FIX` is empty and no
`// TIGHTEN` comment is left.

Done when the checks pass, the pending list is empty, and
`grep -rn TIGHTEN packages/` finds nothing.

## Before you start

```
git fetch origin claude/zen-fermi-i987q2
git merge --no-edit FETCH_HEAD
pnpm install --frozen-lockfile
```

Then read `docs/briefs/s2-b-artifact-schemas.md`: its sections "Rules
for a body", "Fixture" and "When a template or an example is wrong"
are your rules too. Ten sub-sessions are writing the other 50 schemas
from that brief now, so the pilots must end up in exactly that form.

## Work

For each pilot: read the template's fenced block and the example
again (`skills/client-onboarding/templates/client-brief.md` with
`examples/` of that pack; `skills/marketing-strategist/templates/
marketing-strategy.md`; `skills/marketing-analyst/templates/
client-report.md`); rewrite the body, the sections map, the fixture
and the test by those rules, tests first. Then:

- `MarketingKpiRow` in `marketing-fields.ts`: make it the row of the
  strategy template's KPI tree and targets tables, or move it into the
  strategy file if no other artifact shares it.
- Remove the pending-list entries as each pilot passes; when the list
  is empty keep the mechanism (an empty list and its tests).
- `index.ts`: write `tools/gen-org.mjs` so that it also generates the
  list of `export * from "./marketing-..."` lines of `src/index.ts`
  from the files present in `src/` (sorted; `primitives` first), with
  `--check` failing when a `marketing-*.ts` file is not exported. The
  schema units do not edit `index.ts`; the lead regenerates it.

## Limits

Touch only `packages/contract/`, `tools/gen-org.mjs` and its test. Do
not edit `skills/`, `evals/`, `org/`, `docs/`. If a fixed template or
example is still wrong by the rules of the units brief, do not bend
the schema: leave that id on the pending list and report the defect
exactly (file, heading or field).

## Checks

`pnpm install --frozen-lockfile`, `pnpm -r typecheck`, `pnpm -r test`,
`node tools/gen-org.mjs --check`, `node tools/check-lines.mjs`.

## Report

Send the lead a message, and repeat it as your final message:
`s2-a3: pushed <sha>`; the result of each check, test counts; per
pilot: done or pending with the defect; fields you made
`marketingKnown` or optional and the template words that allow it;
anything in the units brief you found wrong or unclear while applying
it (the lead forwards it to the ten units); deviated and why. End
commit messages with:

```
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01CnH9wovZJdPmdViWVeyKpU
```
