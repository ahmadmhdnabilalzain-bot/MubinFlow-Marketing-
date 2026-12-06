# Moving this module into MubinFlow

For the person who will move the marketing module into the main
product. It says where every file of this repository goes, what is
generated, what the removal kit must delete, and what stage 3 must
build. It claims no compliance, certification or regulator
acceptance, and none should be added.

**Check again at the time of the move.** The facts about the main
product below were read from its repository by a scout on 2026-12-06.
They will have moved on. Re-read the main product's own handover,
contract package, removal kit and migrations folder before acting.

## What this module is

- An AI marketing agency for UAE businesses: 17 agents, each with a
  senior-level knowledge pack, working through a client lifecycle.
- It becomes the "Social media and digital marketing" module group of
  the main product, and is optional: the core never imports it.
- Knowledge (`skills/`, `evals/`), the org chart and release policy
  (`org/`), typed rules (`packages/`) and agent definitions
  (`agents/`) exist now; the runtime does not (stage 3).
- 53 artifacts pass between roles; a person releases anything that
  goes outside. The engine decides, the host stores.
- No model calls, accounts or screens live here.

## The main product, as read on 2026-12-06

- A pnpm workspace (`packages/*`, `apps/*`) on the same tool versions
  as this repository. Contract package `@payroll/contract`, engine
  `@payroll/engine`; each has a flat `src/`, kebab-case files and one
  barrel file.
- Every file of an optional module carries the module's prefix or
  sits in the module's own folder, so the removal kit
  (`scripts/remove-module.mjs` with `scripts/removal/<group>.json`:
  group, needs, delete globs, strip, edits) can delete the group by
  pattern. A module reaches another only through a port file with an
  "off" fallback, tested both ways. The core never imports an
  optional module.
- Routes are declared per area and added to one list. Roles: owner,
  hr, manager, employee, it.
- Database migrations are numbered SQL files in one folder, with
  number ranges reserved per plan. No range is reserved for marketing
  yet.
- Audit entries take an allowlist of checked keys per area, no free
  text.
- Interface text lives in per-namespace files in English and Arabic;
  the Arabic is marked as needing native review.
- The guard for model calls is built for a short question and answer.
  Agent runs need their own entry through a port: a stage 3 decision.

## Where each thing goes

This repository already follows the main product's layout: the
packages are named `@payroll/contract` and `@payroll/engine`, and
every contract file starts with `marketing-`.

Contract and engine (into the main product's own packages):

- `packages/contract/src/marketing-*.ts`: its contract `src/`,
  unchanged, same names.
- `packages/contract/src/index.ts`: its contract barrel; add the
  `marketing-` lines only.
- `packages/contract/tests/`, `tests/fixtures/marketing/`: its
  contract `tests/`, unchanged.
- `packages/engine/src/marketing/`: its engine `src/marketing/`,
  unchanged, own folder.
- `packages/engine/tests/marketing/`: its engine `tests/marketing/`,
  unchanged, the walk-through included.
- `packages/*/package.json`, `tsconfig*.json`: not copied; the main
  product has its own.

Module folder (everything else):

- `org/`, `skills/`, `evals/`, `agents/`, `protocol/`: as they are.
  `agents/` is generated, not edited.
- `tools/`: the checkers and generators, as they are.
- `docs/standards/`, `docs/briefs/`, `docs/verification/`:
  reference, as they are.
- `docs/superpowers/`, `docs/direction/`: history, as they are.
  `docs/link/` (this file) is replaced by the removal notes.
- `CLAUDE.md`, `HANDOVER.md`, `LEDGER.md`: the module's memory, kept
  at the module folder's root.
- root `package.json`: only its scripts, see "The removal group".
- `.gitignore`: merged into the main product's.
- `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `tsconfig.base.json`: not
  copied; the main product's own win.

The proposed module folder is `modules/marketing/` (or whatever the
main product calls its module folders): everything not in a contract
or engine package, so a single glob removes it.

### Generated files

Never edit these by hand; each has a `--check` form that fails when
the file on disk differs.

- `packages/contract/src/marketing-org.ts` and `index.ts`:
  `npm run gen:org`, from `org/org.json`, `org/artifacts.json` and
  `org/packs.json`.
- `packages/contract/src/marketing-policy.ts` and
  `marketing-lifecycle.ts`: `npm run gen:policy`, from
  `org/lifecycle/` and `org/release-policy/`.
- `agents/<id>/agent.md`: `npm run gen:agents`, from the protocol and
  the org data.
- All three: `npm run gen`; verify with `npm run gen:check`.

In the main product the generators must be pointed at the contract
package's path and at the module folder; check each tool's paths.

### Checks to keep running there

`npm run check` here runs everything: line length, the org
cross-check, the tool tests, the pack validator, the generators'
`--check`, typecheck and the TypeScript tests. The walk-through
(`packages/engine/tests/marketing/walkthrough.test.ts`) proves that
the data, schemas, fixtures and rules let a client pass from
onboarding to reporting. Keep it in the main product's suite.

## The removal group

Name: `marketing`. It follows the kit's shape (group, needs, delete
globs, strip, edits) in `scripts/removal/marketing.json`.

- **needs:** none at the core. It may need the customer-records and
  messaging ports once they exist; each has an "off" fallback.
- **delete globs:**
  - `packages/contract/src/marketing-*.ts`
  - `packages/contract/tests/marketing-*` and
    `packages/contract/tests/fixtures/marketing/**`
  - `packages/engine/src/marketing/**` and
    `packages/engine/tests/marketing/**`
  - `modules/marketing/**` (the module folder)
  - the migration files in marketing's reserved range
  - the interface text files of the marketing namespaces
  - the route list entries of the marketing area (see strip)
- **strip from shared files:**
  - the `marketing-` lines of the contract barrel and the
    `./marketing` export of the engine package;
  - the marketing area's entry in the one list of routes;
  - the marketing audit allowlist entry;
  - the module's scripts in the workspace `package.json`
    (`gen:org`, `gen:policy`, `gen:agents`, `gen`, `gen:chk`,
    `gen:check`, and the marketing checks inside `check`).
- **edits:** none known; stage 3 lists any it adds.

The core must never import marketing. Marketing reaches the core
only through ports: customer records, messaging, and agent runs.

## What stage 3 must add

- **Migration number range:** ask the main product to reserve one
  for marketing, so removal can delete by range. Tables it will hold:
  tasks; artifacts and their versions; reviews and decisions;
  releases; standing releases; the client's release level (0, 1, 2).
  The engine keeps no state, so every rule needs these stored.
- **API area and routes:** one area, `marketing`, added to the one
  list of routes. Routes by name: artifact read, artifact submit,
  review record, sign-off decide, release request, task update,
  escalate (the seven tools), plus client approval, release by a
  person, standing release create and end, release level set, and
  next steps for a client. Roles: owner and manager release; the
  rest read.
- **Host side of the seven tools:** the inputs are in
  `marketing-tools.ts`; the host knows who is calling and when, and
  applies the engine (`marketingApplyMove`, `marketingCanStart`,
  `marketingNextSteps`, `marketingDecideAction`) before writing.
- **Ports:** customer records (who a client is, consent state) and
  messaging (send, with consent), each with an "off" fallback and a
  test both ways.
- **Entry for agent runs:** the guard for model calls fits a short
  question and answer; agents need their own entry through a port
  (long runs, tools, tokens, a stop). Decide it first.
- **Audit allowlist:** checked keys for artifact, move, release and
  standing release events, no free text.
- **Interface text namespaces:** per-namespace files in English and
  Arabic for the module's screens and messages, the Arabic marked as
  needing native review.
- **Release by a person:** the engine refuses an agent as releaser;
  the host must tie a release to a signed-in human.

## What the host must do that the rules assume

Each line names the file that assumes it.

- Store once, with the document, whether a strategy is major, and pass
  the same value to every move: `packages/engine/src/marketing/major.ts`.
- Give each task today's date and the version to write:
  `protocol/operating-protocol.md`, section 2.
- Write a signer's or approver's returned open items into the document
  and into the author's task: `protocol/operating-protocol.md`,
  sections 4 and 5.
- Deliver an escalation to its receiver as a task:
  `protocol/operating-protocol.md`, sections 1 and 9.
- Keep a release queue for a person, and carry out an allowed action
  through the host's own connection:
  `protocol/operating-protocol.md`, section 6.
- Raise the never-automatic flags, which an agent cannot raise:
  `packages/engine/src/marketing/release.ts`.
- Choose the required reviewers of a document:
  `packages/engine/src/marketing/status.ts`.
- Record a client approval when a person enters it:
  `packages/engine/src/marketing/status-release.ts`.
- Hold each client's release level and its standing-release records:
  `packages/engine/src/marketing/release.ts`.

## Deliberately not here

- Model calls: no key, no SDK, no prompt runner.
- Accounts, sign-in, roles and tenancy: the main product's.
- Screens: none; no front end of any kind.
- Storage: no database, no files written at run time.
- Any statement that a plan, a client or a campaign is compliant,
  certified or accepted by a regulator.
