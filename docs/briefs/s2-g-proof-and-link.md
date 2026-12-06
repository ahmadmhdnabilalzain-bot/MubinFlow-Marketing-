# Brief: stage 2, unit G: proof, checker and the link document

ROLE: WORKER

Branch: `claude/s2-g`. Lead: the session that started you. Time limit:
90 minutes. Open no pull request. Do the work yourself.

## Goal

Three things that close stage 2:

1. a walk-through that proves, on paper, that a client can pass from
   onboarding to reporting using only what the repository defines;
2. the org checker extended so that the pieces cannot drift apart;
3. one document that says where every file of this module goes in the
   main product, and what stage 3 needs from it.

Done when the checks pass, the walk-through passes for both scenarios
and fails when a rule or a row is broken, and the link document
accounts for every tracked directory.

## Read first

`CLAUDE.md`; `HANDOVER.md`; `docs/standards/hand-offs.md`; the plan,
`docs/superpowers/plans/2026-12-06-plan-2-agents-and-workflow.md`
(review focus 5, unit G); `packages/engine/src/marketing/` (all of
it) and its tests; in `packages/contract/src/`: `marketing-org.ts`,
`marketing-lifecycle.ts`, `marketing-policy.ts`,
`marketing-registry.ts`, `marketing-tools.ts`,
`marketing-standing-release.ts`; `tools/check-org.mjs` and
`tools/lib/`; `org/runtime.json`; one `agents/<id>/agent.md`. Start
with `pnpm install --frozen-lockfile`.

## 1. The walk-through

`packages/engine/tests/marketing/walkthrough.test.ts`, with helpers in
`packages/engine/tests/marketing/walkthrough-*.ts` (files under about
300 lines). It uses only exported functions and constants: no copy of
a rule, no hard-coded artifact id, class id or agent id except where
a scenario names its subject.

For one invented client it takes every artifact of the catalogue in
the order of work (`MARKETING_ORDER`, stages in the order of
`MARKETING_STAGES` then the support stages; an artifact whose gate is
not yet open waits and is tried again after the others, and the walk
fails if a full pass opens nothing). For each artifact:

- the document is the contract package's fixture for that artifact
  (`packages/contract/tests/fixtures/marketing/<id>.json`, read with
  the same joining of `$lines` the contract tests use) with a fresh
  envelope: the invented client, version 1, status `draft`, no
  reviews or decisions, a date that moves forward one day per step;
- `marketingCanStart` must allow it, given what the walk has produced
  so far (with every `needsWhen` condition declared to hold);
- the producer submits it: the `artifact_submit` input schema must
  accept the document as `for-review` (or as `draft` for an artifact
  with no signer);
- every catalogue reviewer records `agree`; the signer signs off; the
  approver approves when the catalogue names one and the scenario's
  strategy is major; the client approves where the lifecycle asks; a
  person releases where the lifecycle asks for client approval or the
  artifact goes to the client; each through `marketingApplyMove`, and
  each must be accepted;
- after every accepted move the whole document still parses by the
  artifact's schema from the registry;
- the measurement plan is walked twice: version 1 before the
  strategy, version 2 after it.

At the end: all 53 artifacts exist; each is in the status its row
calls for; `marketingNextSteps` proposes nothing that is refused.

Two scenarios:

- **Regulated, level 1.** The strategy is major. After the content
  calendar and the lifecycle map are released, build a
  standing-release record for each of the two kinds based on them
  (found by `basedOn`, not by id) and show, with
  `marketingDecideAction`: the owner's class covered by that standing
  release is allowed on the basis `standing`; the same request at
  level 0 needs a person; with the record ended it needs a person; a
  paid class above its cap needs a person; a protective class of the
  same agent is allowed; the same protective class asked by another
  agent is refused.
- **Not regulated, level 2.** The strategy is the client's first, so
  still major: the approval is needed. Show that a class whose level
  2 cell is `standing` is refused with no record and allowed with
  one, and that a flag (a `MarketingNeverId`) turns an allowed
  request into a person's.

Negative proofs, each a test that the walk FAILS when: a signer is
skipped; the client approval of an artifact that needs it is skipped;
a need is removed from `have`; a reviewer who is not in the catalogue
reviews. Use the walk's own steps with one step altered.

If the walk cannot pass because the data, a schema, a fixture or a
rule is wrong, do not bend the walk: report the exact artifact, step
and refusal code. That finding is the point of the unit.

## 2. The checker

Extend `node tools/check-org.mjs` (new modules in `tools/lib/`, tests
first, the style of the existing ones). It fails when:

- an artifact of `org/artifacts.json` lacks any of: a template
  `skills/<producer>/templates/<id>.md`, an example that is a
  finished artifact of that id, a row in `org/lifecycle/`, a schema
  file `packages/contract/src/marketing-art-<id>.ts`, a fixture;
- an agent lacks any of: a pack `skills/<id>/SKILL.md`, a definition
  `agents/<id>/agent.md`, a model in `org/runtime.json`;
- `org/runtime.json` names an agent that is not in the roster;
- anything other than `agents/<id>/agent.md` sits under `agents/`,
  or any tracked file elsewhere has a name starting with `agent`,
  `environment`, `memory_store` or `deployment` (the hosted
  platform's deploy tool would read it as its own);
- a patches file under the fixtures directory holds a record, once
  the lead says the packs are done: write this check behind a flag
  `--no-patches`, off by default, and say so in `--help`.

## 3. `docs/link/mubinflow.md`

Under 300 lines, plain, for the person who will move this module into
the main product. Facts about the main product below were read from
its repository by a scout on 2026-12-06: use them as given, and say
in the document that they must be checked again at the time of the
move.

- The main product is a pnpm workspace (`packages/*`, `apps/*`) on
  the same tool versions as this repository. Its contract package is
  `@payroll/contract` and its engine `@payroll/engine`, each with a
  flat `src/`, kebab-case files and one barrel file.
- Every file of an optional module carries the module's prefix or
  sits in the module's own folder, so that the removal kit
  (`scripts/remove-module.mjs` with `scripts/removal/<group>.json`:
  group, needs, delete globs, strip, edits) can delete the group by
  pattern. A module reaches another only through a port file with an
  "off" fallback, tested both ways. The core never imports an
  optional module.
- Routes are declared per area and added to one list; roles are
  owner, hr, manager, employee and it. Database migrations are
  numbered SQL files in one folder, with number ranges reserved per
  plan; no range is reserved for marketing yet. Audit entries take
  an allowlist of checked keys per area, no free text. Interface
  text lives in per-namespace files in English and Arabic, the
  Arabic marked as needing native review.
- The main product's guard for model calls is built for a short
  question and answer; agent runs need their own entry through a
  port, to be decided in stage 3.

Sections: what this module is, in five lines; a table, directory by
directory and file pattern by file pattern, of where each thing in
this repository lands in the main product (the contract files into
its contract package unchanged; the engine's `marketing/` folder
into its engine; `org/`, `skills/`, `evals/`, `agents/`, `protocol/`
and the tools into a module folder you propose), what is generated
and by which command; the removal group: its name, the delete
patterns, and what must be stripped from shared files (barrel
exports, the workspace scripts); what stage 3 must add, as a list
with one line of reason each: a migration number range and the
tables it will hold (tasks, artifacts and their versions, reviews
and decisions, releases, standing releases, the client's release
level), an API area with its routes by name, the host side of the
seven tools, the ports to the customer records and to messaging, the
entry for agent runs, the audit allowlist, the interface text
namespaces; what is deliberately not here (model calls, accounts,
screens). No claim that anything is compliant or certified.

## Limits

Touch only `packages/engine/tests/marketing/walkthrough*`,
`tools/check-org.mjs`, `tools/lib/`, test files under `tools/`, and
`docs/link/mubinflow.md`. Do not edit `packages/*/src/`, the
fixtures, `org/`, `skills/`, `agents/`, `protocol/`. Lines at most 80
characters; files under about 300 lines; functions under about 30. If
a rule here cannot be met, or two conflict, stop and report.

## Checks

`pnpm install --frozen-lockfile`, `pnpm -r typecheck`, `pnpm -r test`,
`node --test tools/*.test.mjs`, `node tools/check-org.mjs`,
`node tools/check-lines.mjs`, `npm run check`.

## Report

Send the lead a message, and repeat it as your final message:
`s2-g: pushed <sha>`; each check's result and test counts; for each
scenario the number of artifacts walked and of moves made; every
place the walk was refused before you understood why, with the
artifact, step and code; findings in the data, schemas, fixtures or
rules; what the checker now catches; skipped; deviated and why;
risks. End commit messages with:

```
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01CnH9wovZJdPmdViWVeyKpU
```
