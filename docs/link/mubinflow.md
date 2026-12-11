# Moving this module into MubinFlow

For the person who will move the marketing module into the main
product. It says where every file of this repository goes, what is
generated, what the removal kit must delete, what the host must build
and what the rules assume of it. It claims no compliance,
certification or regulator acceptance, and none should be added.

**Check again at the time of the move.** The facts about the main
product below were read from its repository by a scout on 2026-12-06.
They will have moved on. Re-read the main product's own handover,
contract package, removal kit and migrations folder before acting.

## The product's name and home

The product is "MubinFlow - Marketing" in English and "مبين فلو -
التسويق" in Arabic [AU]. The short brand "MubinFlow" / "مبين فلو"
stays where it names the parent app (the title template, sign-in).

It is an app extension of the main MubinFlow app on www.mubinflow.ae,
served at `/marketing`. The web app takes its base path from
`MARKETING_BASE_PATH` (default `/marketing`; empty serves it at the
root). Sign-in and accounts are shared with the main app once it is
linked; until then the app keeps its own sign-in under the same path.

## What this module is

- A self-serve AI marketing agency for UAE businesses: a team of agents,
  each with a senior-level knowledge pack, working through a client
  lifecycle. A business attaches its documents, sets two budgets,
  ticks platforms and content kinds, and the module plans, makes,
  publishes, boosts, answers and reports inside them.
- It becomes the "Social media and digital marketing" module group of
  the main product, and is optional: the core never imports it. It is
  sold alone, or as a tab inside MubinFlow where what it spends also
  reaches the finance module.
- Here are the knowledge (`skills/`, `evals/`), the org chart and
  release policy (`org/`), the typed rules (`packages/contract`,
  `packages/engine`), the agent definitions (`agents/`) and the
  protocol. The core (`packages/marketing`) is built here in stage 3
  and proven with an in-memory host before any host layer exists.
- The person who releases is the client's own authorised user, or the
  operator. The policy data and its table
  (`docs/standards/product-policy.md`) say which each action needs.
- The engine decides and the host stores. Every outward action passes
  the action worker.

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
- Routes are declared per area and added to one list.
- Database migrations are numbered SQL files in one folder, with
  number ranges reserved per plan. A range for marketing is to be
  reserved.
- Audit entries take an allowlist of checked keys per area, no free
  text.

## Where each thing goes

This repository already follows the main product's layout: the
packages are named `@payroll/contract` and `@payroll/engine`, and
every contract file starts with `marketing-`.

Contract and engine (into the main product's own packages):

- `packages/contract/src/marketing-*.ts`: its contract `src/`,
  unchanged, same names. This includes the records of the product
  (`marketing-product-*.ts`).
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

The core and the module folder:

- `packages/marketing/` (`@payroll/marketing`): lands as its own
  folder, unchanged. It holds the ports, the services and the
  adapters, and reaches the host only through the ports below.
- `org/`, `skills/`, `evals/`, `agents/`, `protocol/`: as they are.
  `agents/` is generated, not edited.
- `tools/`: the checkers and generators, as they are.
- `docs/` (standards, briefs, research, verification, superpowers,
  direction): reference and history, as they are. `docs/link/` (this
  file) is replaced by the removal notes.
- `CLAUDE.md`, `HANDOVER.md`, `LEDGER.md`: the module's memory, kept
  at the module folder's root.
- root `package.json`: only its scripts, see "The removal group".
- `.gitignore` is merged into the main product's; `pnpm-workspace.yaml`,
  `pnpm-lock.yaml` and `tsconfig.base.json` are not copied.

The proposed module folder is `modules/marketing/` (or whatever the
main product calls its module folders): everything not in a contract,
engine or core package, so a single glob removes it.

### Generated files

Never edit these by hand; each has a `--check` form that fails when
the file on disk differs.

- `packages/contract/src/marketing-org.ts` and `index.ts`:
  `npm run gen:org`, from `org/org.json`, `org/artifacts.json` and
  `org/packs.json`.
- `packages/contract/src/marketing-policy.ts`,
  `marketing-lifecycle.ts` and `marketing-product.ts`:
  `npm run gen:policy`, from `org/lifecycle/`, `org/release-policy/`,
  `org/services.json` and `org/product.json`.
- `agents/<id>/agent.md` and `skills/document-shapes/`:
  `npm run gen:agents`, from the protocol, the org data and the
  contract (the tools and the document shapes).
- `docs/standards/product-policy*.md`: written from `org/`.
- All the generators: `npm run gen`; verify with `npm run gen:check`.

In the main product the generators must be pointed at the contract
package's path and at the module folder; check each tool's paths.

### Checks to keep running there

`npm run check` here runs everything: line length, the org
cross-check, the tool tests, the pack validator, the generators'
`--check`, typecheck and the TypeScript tests. The walk-through
(`packages/engine/tests/marketing/walkthrough.test.ts`) proves that
the data, schemas, fixtures and rules let a client pass from
onboarding to reporting. Keep it in the main product's suite.

## The ports the host supplies

The core reaches its host only through these. Each has an in-memory or
"off" form that the proofs use.

| Port | What the host or an adapter supplies |
|---|---|
| Store | Records by client; transactions; a lease on due actions |
| Identity | The signed-in user, the client, the role |
| Audit | One entry per move, release, action and charge |
| Files | Read an attached file; a public address for media |
| Secrets | Seal and open a token or key with the client's key |
| Notify | Put an item in a user's inbox; send by their channels |
| Clock | Now, in Gulf time |
| Payments | Save a card; charge; refund; signed events |
| Finance | Record a charge or spend in the client's books, or nothing |
| People | A customer's record and consent; "off" at first |
| Runner | Run one agent on one task with the tools; report cost |
| Connector | One per platform: publish, campaigns, read, call-backs |
| Media | Analyse, render, generate; each job reports its cost |
| Viewer | Watch and listen to a file; answer a fixed list |
| Rates | The day's dollar to dirham rate, with its source |

## The removal group

Name: `marketing`. It follows the kit's shape (group, needs, delete
globs, strip, edits) in `scripts/removal/marketing.json`.

- **needs:** none at the core. It reaches the people and finance
  ports, each with an "off" fallback.
- **delete globs:**
  - `packages/contract/src/marketing-*.ts`
  - `packages/contract/tests/marketing-*` and
    `packages/contract/tests/fixtures/marketing/**`
  - `packages/engine/src/marketing/**` and
    `packages/engine/tests/marketing/**`
  - `packages/marketing/**` (the core)
  - `modules/marketing/**` (the module folder)
  - the migration files in marketing's reserved range
  - the interface text files of the marketing namespaces
  - the screens and routes of the marketing area (see strip)
- **strip from shared files:**
  - the `marketing-` lines of the contract barrel and the
    `./marketing` export of the engine package;
  - the marketing area's entry in the one list of routes;
  - the marketing audit allowlist entry;
  - the approval and notice kinds the module added;
  - the module's jobs in the scheduler's list;
  - the module's scripts in the workspace `package.json`
    (`gen:org`, `gen:policy`, `gen:agents`, `gen`, `gen:chk`,
    `gen:check`, and the marketing checks inside `check`).
- **edits:** none known; the host unit lists any it adds.
- **a tested copy:** the main product's shell with only this group
  left in is the standalone product; it is built and tested too.

The core must never import marketing. Marketing reaches the core
only through ports.

The host layer (the ports, the tools, the services, the connector's
rules and what the host must do that the rules assume) is in
`docs/link/mubinflow-host.md`.
