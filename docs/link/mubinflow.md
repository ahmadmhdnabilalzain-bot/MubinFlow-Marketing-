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

## What the host layer must build

- **Migrations** in a reserved range: ask the main product to reserve
  one for marketing, so removal can delete by range. The records are
  in the core design: client profile and intake; switch, level and
  pauses; scope; content choice; budgets by period; plan approval;
  tasks; documents and versions; release-queue items and releases;
  standing releases and their usage; connections, tokens and consents;
  posts and actions; media jobs; cost entries; charges and invoices;
  spend entries; customer material and its permission; agent runs.
  The engine keeps no state, so every rule needs these stored.
- **A Postgres Store** behind the Store port, and the other ports'
  real forms.
- **Routes** under one area, `marketing`, added to the one list of
  routes: the tools; plan approval; release by a person; the
  switch; link and unlink; platform call-backs; next steps for a
  client; batches; the operator's pause. Roles: the client owner
  approves, sets the switch and releases; the client member reads and
  prepares; the operator sees all, pauses and acts as the operator.
- **Screens**, in English and Arabic, named in `org/product.json`:
  `intake`, `setup`, `terms`, `strategy`, `plan`, `batch`,
  `campaign`, `queue`, `grant`, `change`, `flagged`, `link`, `top-up`
  and `switch`, each with its person; and the views around them: set-up
  of platforms, the content box, budgets and plan, the inbox, the
  calendar, results and the operator console.
- **Jobs** for the action worker, Sync and the orchestrator, and the
  approval and notice kinds the module needs.
- **Audit allowlist and interface text:** checked keys for artifact,
  move, release, action, charge and standing release events (no free
  text); per-namespace text files in English and Arabic.
- **Release by a person:** the engine refuses an agent as releaser;
  the host must tie a release to a signed-in human of the kind the
  class names.

### The tools

The host side of `task_update`, `artifact_read`, `artifact_submit`,
`review_record`, `signoff_decide`, `release_request`, `escalate` and
`platform_read`. The inputs are in `marketing-tools.ts`. The host
knows who is calling and when, and applies the engine
(`marketingApplyMove`, `marketingCanStart`, `marketingNextSteps`,
`marketingDecideAction`) before writing. `platform_read` asks one
linked platform a read-only question through its connector, for the
client of the task only, inside a quota, and marks the answer as data.

### The services

- **Orchestrator:** asks the engine what comes next for a client in
  scope and period, turns each step into a task, runs the agent and
  repeats; it stops at every step that waits for a person.
- **Meter:** records the actual cost of every runner and media job for
  its client, and settles it against the content budget.
- **Billing:** charges the card in full at plan approval and for a
  top-up, sends the invoice, renews with notice, refunds only on the
  operator's word, and calls the Finance port.
- **Intake:** reads the attached files into text for the onboarding
  agent, and the licence's activity for the regulated-sector flag.
- **Sync:** refreshes tokens before they lapse, reads results and
  actual spend, compares spend to the record and applies retention.
- **Arabic check:** lettering is set only by the renderer; a checker
  that did not write the words reads them against a fixed list; speech
  is compared with its script; a failed or unsure check holds the
  piece; a client setting, on by default, shows Arabic pieces first.

### The connector's rules

A campaign is always created paused. Each connector states its
capabilities as data: per content kind and operation, whether it is
offered, with the page and date that say so. An operation a capability
does not offer is refused before any call.

## What the host must do that the rules assume

Each line names the file that assumes it.

- Store once, with the document, whether a strategy is major, and pass
  the same value to every move: `packages/engine/src/marketing/major.ts`.
- Give each task today's date and the version to write:
  `protocol/operating-protocol.md`, section 2.
- Write a signer's or approver's returned open items into the document
  and into the author's task: `protocol/operating-protocol.md`,
  sections 4 and 5.
- Deliver an escalation to an agent as a task, and to a person as an
  inbox item: `protocol/operating-protocol.md`, sections 1 and 9.
- Run the **flagger**, which raises the never-automatic flags that an
  agent cannot raise, rules first and then a separate classification
  of words from outside; no answer, or an unsure one, is a flag:
  `packages/engine/src/marketing/release.ts`.
- Keep the **release queue**: what waits for a person, for whom (the
  client or the operator), with what was prepared; a release is stored
  against the exact action: `protocol/operating-protocol.md`,
  section 6.
- Run the **action worker**: every outward action is first a stored
  record with a time, an idempotency key and what allowed it; the
  worker asks the engine's carry-out and spend rules again, calls the
  connector once and stores the answer.
- Carry out **plan approval**: once a period the client's approval of
  the plan screen records the client approval and the release of each
  document it lists, and creates the standing releases they support,
  dated to the period and capped by the budgets
  (`docs/standards/hand-offs.md`, section 2).
- Gather finished posts into **batches** at level 1, by default the
  posts due in the next seven days, for the client to release in one
  step.
- Put `shown-to-client` items in the inbox of the client's own users
  and notify them; they are allowed at every level.
- Choose the required reviewers of a document:
  `packages/engine/src/marketing/status.ts`.
- Record a client approval when the client gives it on a screen:
  `packages/engine/src/marketing/status-release.ts`.
- Hold each client's release level and its standing-release records:
  `packages/engine/src/marketing/release.ts`.
- Never give an agent a token, a key or a card number; seal secrets
  with the client's key and never show a key again.

## Deliberately not here

- Accounts, sign-in, roles and tenancy: the main product's.
- Screens, routes and the database: the host layer builds them; none
  is in this repository.
- Real provider, payment and platform accounts and keys: the
  operator's, set at going live. The proofs use labelled demo
  adapters.
- Any statement that a plan, a client or a campaign is compliant,
  certified or accepted by a regulator.
