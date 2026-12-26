# Marketing agency module: design

Date: 2026-12-06. Status: lead's design, built under the owner's standing
delegation of technical decisions (`LEDGER.md` 1a, rule 4). The owner's words of
that day are on record in `docs/history/chat-owner-2026-12-06.md`; everything
else here is the lead's call and can be overruled.

## Intent

The owner wants "an automated social media and marketing management
module that will be linked eventually with my other repo (mubinflow)".
It must "handle and master" ten service areas, through agents that are
"equivalent to senior human experts in their related fields", working
"from client onboarding → strategy → execution → reporting". In the
main product's ledger (24ea) it is the module family "Social media and
digital marketing" with three categories: social media, digital
marketing including SEO, and optimisation for AI search.

## Who it serves

- A UAE small or mid-sized business that uses the module: it gets a
  marketing team it could not afford to hire.
- The owner, who sells the module group inside MubinFlow.

In this repository "client" means the business whose marketing the
agents run.

## Goals

1. Seventeen agents that work at senior-practitioner level, proven by
   tests rather than asserted.
2. A client lifecycle that runs end to end, each document handed on and
   signed off as the owner's org chart says.
3. A fit with MubinFlow: same stack, same conventions, one removable
   module group.
4. Every changeable fact sourced and dated.
5. Automation inside limits a person sets.

## Not in the first version

- Live connections to a client's social, advertising or messaging
  accounts. They come in stage 3 and need the owner's own accounts.
- Media buying with the agency's money, legal advice, scraping of
  accounts the client does not own.

## What would make it a failure even if it runs

- An agent that publishes, spends or messages real people with no
  release rule.
- Knowledge that reads well and is wrong.
- A product that cannot be linked into MubinFlow.

## Constraints

- The owner's engineering standards: lines at most 80 characters, small
  files and functions, loud errors, sourced values, a ready handover.
- The repository is public: no client names, figures or secrets.
- MubinFlow as found on 2026-12-06: TypeScript, pnpm workspace, Node
  22; API on Hono with Postgres and row-level security keyed by
  company; contracts in zod; web in React with CSS modules and its own
  English and Arabic catalogues; modules declared with `defineModule`,
  a tenant manifest and a removal kit; a guard pipeline (`@payroll/ai`)
  that every model call is expected to pass through; a hash-chained
  audit log. MubinFlow makes no real model call today: this module will
  be its first.

## Approaches considered

**A. Seventeen prompts.** One system prompt per agent. Quick. Rejected:
a prompt cannot hold a senior's knowledge, carries no sources and
cannot be checked.

**B. A search index over collected documents.** Scales to very large
collections. Rejected for now: retrieval mistakes are hard to see,
it needs infrastructure, and a collection of about 500 curated files
does not need it.

**C. Curated knowledge packs, with agents, org chart and hand-offs as
data.** Chosen. Each agent loads a pack of focused files through a
router and reads only what the job needs. Packs are reviewable in git,
sourced line by line, cost nothing to store, and are in the format
Anthropic's hosted agent platform deploys as it stands; any other
runtime can read the same files.

## Design

Four layers, built in four stages.

### 1. Knowledge (stage 1, in progress)

`skills/<pack-id>/`: 17 role packs and 8 shared packs, built to
`docs/standards/knowledge-pack.md`. `evals/<pack-id>/`: the tests for
each. Shared packs hold facts every agent needs once: the UAE market,
compliance, platform specifications, measurement, e-commerce, video
production, sector playbooks, AI search.

### 2. Agents and workflow (stage 2)

- `agents/<id>/agent.md`: configuration in front matter, the system
  prompt as the body, assembled from one shared protocol (how to take a
  task, produce an artifact, ask for sign-off, escalate, log) plus the
  role section of the pack.
- `org/`: the roster, reporting lines, pipeline and stages
  (`org.json`); every hand-off document with its maker and signer
  (`artifacts.json`).
- `contracts/`: a zod schema per artifact, ids from `artifacts.json`.
- `workflows/`: the lifecycle as a state machine: who may move a task,
  and what must be signed before the next step.

### 3. Runtime (stage 3; the lead's proposal, settled with evidence
then)

- **Running agents.** One interface with two adapters. The default is
  Anthropic's hosted agents: versioned agent definitions, a session per
  task, packs attached as skills, a grader that holds work to a rubric,
  scheduled runs for weekly and monthly reports, a vault for
  credentials. It is the least code to own. It is in beta, bills
  session time on top of tokens and keeps session history until
  deleted. The second adapter is a self-hosted loop for a deployment
  that must not use hosted agents.
- **Models.** Set per agent. The most capable current model for
  judgement-heavy agents, a cheaper current one wherever the evals show
  no loss: the cheapest that passes.
- **Workflow engine.** Tasks, artifacts and sign-offs in Postgres under
  the same company-scoped row-level security as MubinFlow, each action
  written to the audit chain.
- **Release levels per client.** Level 0: agents draft only. Level 1:
  agents prepare, a person releases anything public, paid or sent.
  Level 2: agents act alone inside set limits (budget caps, signed-off
  templates, reply rules). Never automatic at any level: spend above a
  cap, replies to complaints or to medical, legal or financial
  questions, adverts in a regulated sector without the client's
  sign-off.
- **Connections.** Each outside service behind a provider interface,
  with a labelled demo provider first (MubinFlow's pattern): social
  publishing and insights through official APIs on company-owned
  accounts, advertising platforms, analytics, email, and MubinFlow's
  own CRM and WhatsApp channel through ports.
- **Safety and cost.** Every model call through the guard pipeline;
  client content and web pages treated as data, never instruction;
  least-privilege credentials; budgets per client and per run.

### 4. Link to MubinFlow (stages 3 and 4)

Module ids prefixed `marketing`; contract files, API area, migrations
in their own number range, navigation areas, English and Arabic
strings, tenant manifest, a removal group `marketing`, and cross-module
reach only through `ports.ts` with an off fallback. Packs and agent
files already meet MubinFlow's 80-character rule.

## How "senior" is proven

1. The checker: structure, sourcing discipline, limits.
2. The lead reads the pack; an independent reviewer checks facts
   against their sources and looks for gaps.
3. Evals: a fresh agent with only the pack takes the scenarios; a
   grader scores them 0 to 3 against the rubric. A pack passes with no
   zero and a mean of at least 2.5.
4. Stage 4: the whole lifecycle run on the four fixture clients, to
   test that agents agree with each other.
5. Upkeep: packs that age fastest are re-checked on a schedule
   (platform specifications monthly, compliance quarterly).

## Risks

1. A wrong legal or platform fact. Control: primary sources, review,
   stop rules, no claim of compliance anywhere.
2. Harm from automation. Control: release levels and the audit trail.
3. Knowledge that goes stale. Control: dated facts and the refresh
   procedure.
4. Arabic not reviewed by a native speaker. Open: needs a native review
   before client use, as in the main product.
5. Running cost of 17 agents per client. Control: model choice by
   evals, budgets.
6. Instructions hidden in client content or web pages. Control: data is
   never instruction; the guard; least privilege.
7. The hosted platform is in beta. Control: the adapter boundary.

## Left open until the stage that needs it

- Which connections go live first: a business choice for the owner.
- The module's price and packaging: the owner's.
- The runtime default, confirmed or changed by a small proof in
  stage 3.
