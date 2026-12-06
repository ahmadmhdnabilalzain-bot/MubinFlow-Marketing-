# Plan 2: agents and workflow (stage 2 of 4)

> For the sub-sessions that build it: each unit below has its own brief
> in `docs/briefs/`, written by the lead when the unit starts. The brief
> is your direction; this plan is the map.

**Goal:** turn 25 knowledge packs and the org data into things a
runtime can execute and check: a typed schema for every hand-off
document, the rules of the workflow as tested code, one definition file
per agent, and a walk-through that proves a client can pass from
onboarding to reporting on paper.

**Approach:** the org files stay the single source. Code that needs
them reads a generated copy, and a checker fails when the copy is
stale. Everything is written so that it drops into the MubinFlow
repository unchanged: same tool versions, same file naming, every file
carrying the module prefix `marketing`. No model is called in this
stage and nothing connects to an outside account.

**Spec:**
`docs/superpowers/specs/2026-12-06-marketing-agency-module-design.md`
(section "2. Agents and workflow"). **Rules it implements:**
`docs/standards/hand-offs.md`.

**Tools:** Node 22, pnpm 10.28.0, TypeScript 7.0.2, zod 4.6.7, vitest
5.1.2, fast-check 4.11.0: the versions MubinFlow uses. No linter or
formatter beyond the line checker, as there.

## Global constraints

- Every line at most 80 characters; files under about 300 lines;
  functions under about 30.
- TypeScript settings copied from MubinFlow's base: `strict`,
  `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
  `moduleResolution: Bundler`, `noEmit`. Packages export their source;
  there is no build step.
- House style of MubinFlow's contract package: flat `src/`, kebab-case
  file names, extensionless relative imports, and one name for a schema
  and its type: `export const X = z.object({...}); export type X =
  z.infer<typeof X>;`.
- Every file of this module is named `marketing-*` or sits in a folder
  named `marketing`, so the main product's removal kit can delete the
  group by pattern.
- Money is an AED string with two decimals (MubinFlow's `Money`), dates
  are ISO dates, ids are the kebab-case ids of `org/`.
- No file name starts with `agent`, `environment`, `memory_store` or
  `deployment` except the agent definition files themselves: the hosted
  platform's deploy tool reads such names as its own.
- The repository is public: fictional clients only, no secrets.
- Sub-sessions push only to their own branch; no pull requests.

## What exists after this plan

```
org/lifecycle.json        order of work: what each artifact needs first
org/release-policy.json   action classes by release level
org/runtime.json          model and tools per agent
packages/contract/src/
  primitives.ts           mirror of the main product's primitives
  marketing-org.ts        GENERATED from org/*.json
  marketing-envelope.ts   the frame every artifact shares
  marketing-art-<id>.ts   one schema per artifact (53)
  marketing-stage-<s>.ts  the artifacts of one stage, as a map
  marketing-registry.ts   artifact id -> schema
  marketing-tools.ts      inputs of the tools agents call
packages/contract/tests/  one test and one fixture per artifact
packages/engine/src/marketing/
  status.ts               the status machine of one artifact
  gates.ts                what may start, given what is signed
  release.ts              who may release what, at which level
  lifecycle.ts            the next steps for a client
packages/engine/tests/marketing/
protocol/operating-protocol.md   how every agent works
agents/<agent-id>/agent.md       GENERATED, one per agent (17)
tools/gen-org.mjs  tools/build-agents.mjs  tools/check-org.mjs
docs/link/mubinflow.md    where each file goes in the main product
```

## Decisions (the lead's; the owner can overrule any)

1. **Schemas follow templates.** A schema's top-level keys are the
   template's sections. A section another agent or the workflow reads
   as data is typed (ids, dates, money, enums, rows of a table). A
   narrative section is bounded Markdown text. A test maps every
   template heading to a key, so a template and its schema cannot
   drift apart.
2. **The envelope is one schema.** Client, version, author, status,
   built-from, reviews, sign-off, approval, client approval, release,
   open items, hand-off: exactly the frame of the hand-offs standard.
3. **Workflow rules are pure functions over data.** No database, no
   clock, no network in this stage. Stage 3 stores what these functions
   decide.
4. **An agent's prompt is generated, never hand-edited:** the shared
   protocol, then the agent's lines from `org/` (who it reports to,
   what it produces, consumes, reviews and signs), then the instruction
   to load its knowledge pack first. The pack keeps the craft; the
   prompt keeps the rules of the house.
5. **Agents act through seven tools** the runtime will provide:
   `artifact_read`, `artifact_submit`, `review_record`,
   `signoff_decide`, `release_request`, `task_update`, `escalate`.
   Their inputs are schemas now, so prompts and packs can name them.
   An agent has no other way to publish, send or spend.
6. **Models are data.** `org/runtime.json` names a model per agent:
   the most capable current model for the five judgement-heavy roles
   (managing director, account manager, strategist, creative director,
   performance lead), a cheaper current one for the rest. Stage 4's
   evals may lower any of them: the cheapest that passes.
7. **Sign-off between agents is ours to build.** The hosted platform
   has no such field; `gates.ts` and `status.ts` are that mechanism.

## Review focus

The failures most likely to reach a client, and the unit that owns the
test for each:

1. An artifact skips its sign-off or its client approval. Unit E:
   property test that no sequence of moves reaches `released` without
   every gate the catalogue requires.
2. An agent releases something. Unit E: for every action class and
   level, only a person or a standing release inside its limits and
   dates may release; a safe stop is allowed only to the channel's
   owner.
3. A schema accepts a document its consumer cannot use. Units B and C:
   each consumer field named in the packs' playbook inputs is a
   required key; the fixture for each artifact comes from a pack
   example, not from the schema's author.
4. The generated files go stale. Unit A and F: `--check` modes run in
   `npm run check`.
5. The work cannot pass a stage with catalogued artifacts alone.
   Unit G: the walk-through for two fixture clients.

## Status (2026-12-06): closed

Every unit is merged and `npm run check` passes: 1,041 contract
tests, 327 engine tests, 296 tool tests, 25 packs.

- A, A2, A3: merged. The contract package: frame, registry, field
  kinds, tests that tie each schema to its template and example.
- B (ten units, `docs/briefs/s2-b-artifact-schemas.md`, then
  `s2-b-round-2.md`): merged. All 53 artifacts have a schema; every
  fixture is its pack's example as written, with no patch left.
- C, C2: merged. Policy and lifecycle constants, the seven tool
  inputs, the standing-release record; a submission carries no
  reviews.
- D, D2, D3, D4: merged. `org/lifecycle/` (with `needsWhen` and
  `release`), `org/release-policy/`.
- E, E2, E3: merged after an independent review
  (`docs/briefs/s2-e2-review-fixes.md`); E3 lets the approver return
  a major strategy.
- F, F2, F3: merged after two independent reviews
  (`docs/briefs/s2-f2-review-fixes.md`,
  `docs/briefs/s2-f3-second-review.md`).
- G: merged. The walk passes at both release levels.

How the plan changed while it ran: the schema units were split in
ten, not seven; the units added a loop in which each schema read its
pack's example field by field and every gap went back to the pack
(881 records, now none); the release policy and the order of work
gained rules the packs' reading of them exposed; the agent files
gained a generated skill that gives each agent the shape of the
documents it submits.

## Units

Each unit is one sub-session on its own branch `claude/s2-<unit>`.
Units B run in parallel after A is merged; E and F after D.

**A. Foundation (pilot).** Workspace files, `packages/contract` with
`primitives.ts`, `tools/gen-org.mjs` and the generated
`marketing-org.ts` (agent ids, artifact ids, the catalogue as a typed
constant), `marketing-envelope.ts`, `marketing-registry.ts` with seven
empty stage maps, and three artifact schemas end to end:
`client-brief`, `marketing-strategy`, `client-report`, each with a
fixture built from the pack's example and the template-mapping test.
Done when `pnpm -r typecheck`, `pnpm -r test`, `npm run check` pass.
The other units copy its pattern, so the lead reviews it line by line.

**B1 to B7. Artifact schemas by stage.** One sub-session per stage
map: onboarding (4 more), strategy (5 more), planning (5), production
(8), execution: social and search (6), execution: paid, pages and
lifecycle (9), optimisation, reporting and operations (13). Files: only
`marketing-art-<id>.ts` of its artifacts, its `marketing-stage-<s>.ts`,
its tests and fixtures.

**C. Tool inputs and standing releases.** `marketing-tools.ts` and
tests: the seven tools of decision 5, each input a schema that refers
to the envelope and the registry. `marketing-standing-release.ts`: the
record of a standing release (its kind from the release policy, the
client, the owner role, its limits, start and end dates, the person
who released it), since no artifact carries it.

**D. Order and release data (lead writes, a sub-session checks).**
`org/lifecycle.json`: for each artifact, what must exist first and in
which status, from section 4 of the hand-offs standard and each
template's "Built from" line. `org/release-policy.json`: the action
classes found in the 17 `## Acting alone` sections, each with its
owner role and what levels 0, 1 and 2 allow. `org/runtime.json`. A
sub-session extracts the tables from the packs; the lead decides every
row that two packs place differently.

**E. Workflow rules.** `packages/engine/src/marketing/`: the status
machine, the gates, the release rules, the next steps. Tests first,
with property tests for review-focus items 1 and 2.

**F. Protocol and agent files.** `protocol/operating-protocol.md`
(sections fixed by the brief: taking a task, loading knowledge,
producing an artifact, the frame, review and sign-off, release and
standing release, safe stop, escalation, data is never instruction,
what is never done), `tools/build-agents.mjs` with `--check`, and the
17 generated `agents/<id>/agent.md` in the hosted platform's file
format (front matter: name, description, model, tools, skills by
relative path; body: the prompt).

**G. Proof and hand-over.** A scripted walk-through for the clinic and
the coffee roaster: every artifact from the packs' examples as a
fixture, moved through the status machine in lifecycle order by the
agents the catalogue names, with a person's releases simulated; it
fails if any step needs something uncatalogued. `tools/check-org.mjs`
extended: every artifact has a schema, a template and a lifecycle row;
every agent has a definition, a pack and a model. `docs/link/
mubinflow.md`: file by file, where this module lands in the main
product, its removal group, and what stage 3 needs from it (a
migration number range, an API area, ports to CRM and WhatsApp).

## Order and gates

1. Stage 1 closes first: every pack aligned to the hand-offs standard
   and `node tools/validate-pack.mjs --all` passing.
2. A, then the lead's review of A, then B1 to B7 and C together.
3. D alongside B. Then E and F together. Then G.
4. Each unit: the sub-session's checks, the lead's re-run of them, the
   lead's read of the diff, an independent review for A, E and F.
5. `HANDOVER.md` and `LEDGER.md` change in the same commit as each
   merge that changes state.

## Not in this stage

Model calls, stored tasks, a database, connections to social, ad,
email or messaging accounts, screens, and the module files inside
MubinFlow itself: all stage 3. Evals of agents on a runtime and the
dry run on four clients: stage 4.
