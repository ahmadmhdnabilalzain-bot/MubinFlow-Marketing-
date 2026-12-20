# Moving this module into MubinFlow: the host layer

The second half of `docs/link/mubinflow.md`, split out to keep each
file short. It says what the host layer must build and what the rules
assume of it. It claims no compliance, certification or regulator
acceptance, and none should be added.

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
- **Release (4qp):** a lifecycle row is released by `client` (the
  client's own signed-in person; the engine refuses an agent), by
  `agent` (only the named `releaseSeat`, from the rule data) or by
  `show`. The engine refuses `person` and `operator`: no step of an
  order waits on a person of ours.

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
