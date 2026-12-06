# Stage 3 design: rules and the core

Date: 2026-12-06. Author: the lead. Companion of
`2026-12-06-stage-3-product-design.md`, which says what the product
is. This file says what changes in the rules of stages 1 and 2 and
what the core is made of.

## 1. What changes in stages 1 and 2

Everything the product changes is in this section. Its row-by-row
form, for every action class, standing release, never-automatic item
and lifecycle row, is the policy map: the first unit of plan 3 writes
it as data in `org/` and a table in `docs/standards/`, and nothing
else is built until the lead and an independent reviewer accept it.

1. **Two kinds of person.** A person is a signed-in human with
   authority for the client. Every class and every release names
   which: `client` (the client's own authorised user) for the
   client's brand, money, accounts and audience; `operator` for the
   business of running the service (terms and prices, a complaint
   about the service, a procedure that widens a release, staffing
   and tools). An agent is never a person.
2. **One control became one person.** In an agency a person at the
   agency releases and the client approves. Here the client is both.
   The checks that remain before the client sees work are the
   agents' reviews, sign-off and approval; the product adds none and
   removes none.
3. **Shown to the client.** A new kind, `shown-to-client`: the host
   puts an item in the inbox of the client's own users and notifies
   them. It is allowed at every level, because it is how the person
   is asked. Presenting work, reports, questions and requests for
   approval move to this kind. A class stays `sent-to-client`, and
   keeps its person, when what it sends can reach someone outside
   the client's users, changes terms or price, or answers a
   complaint about the service.
4. **The switch sets the level.** A person still sets the level: the
   client, with the switch. No approved plan, or paused by the
   client or the operator: level 0. Switch on (the default): level
   1. Switch off: level 2. At level 0 no new work is started.
5. **The plan approval.** Once a period the client approves one
   screen. The policy map names the documents behind it (at least
   the strategy when it is new or major, the budget allocation, the
   content calendar, the paid media plan and the community rules).
   The approval is the client approval and the release of each, by
   that user, and it creates the standing releases those documents
   support, dated to the period, capped by the budgets, at the
   client's level.
6. **Review on means batches.** At level 1 a post whose words and
   media were finished after the calendar's release needs a person,
   as the stage 2 data already says. The host gathers finished posts
   into a batch (by default the posts due in the next seven days)
   and the client releases the batch, or single posts, in one step.
   A post shown finished on the plan screen is covered by the
   calendar's release.
   Replies follow their own setting, chosen by the client at set-up
   (`LEDGER.md` 4p): the client handles them and the agents send
   none; or the agents reply inside the released reply rules, from
   level 1, and everything outside them still asks the client.
7. **Review off means inside the plan.** At level 2 a public, paid
   or live-change class may be `standing` only when a released
   document names the thing or bounds it. Launching a campaign that
   the released paid media plan names, boosting a post inside the
   plan's limits and using signed-off creative in that campaign gain
   a standing release (`released-paid-plan`). Anything the plan does
   not name still asks the client. Nothing that reaches the public
   or spends becomes `alone`.
8. **Never automatic** is unchanged and asks a person whatever the
   switch says. Each item names its person. One item is reworded: a
   report or an export needs a release when it goes to anyone other
   than the client's own users.
9. **Scope.** A service list in `org/` says which documents belong
   to which service (always; organic social; paid social; paid
   search; search optimisation; email and messaging; conversion;
   website). A client's scope is the services its budgets, ticked
   platforms and ticked content kinds support. A document out of
   scope is not started, and a need on it is not a gate. Documents
   of the agency's own sales and staffing are out of scope for every
   client.
10. **Periods.** A document with a cadence has one current version
    per period, not one for ever.
11. **Conditions.** Each conditional need gets a stable id, and the
    policy map says which facts of a client's scope and plan make it
    hold, so the host can declare it without an agent's word.
12. **Intake replaces the discovery call.** The onboarding agent
    drafts the client brief from the attached documents and the
    website; the client confirms it on one screen. The trade
    licence's activity sets the regulated-sector flag. The notes box
    is the client's requirement, written into the brief and each
    period's work request; it cannot lift a rule.

The standard, the policy data, the protocol and the agent files are
revised and regenerated to say this, with the checks and tests that
hold them.

## 2. Engine

Pure rules, added to `packages/engine/src/marketing/`:

- **Carry out.** One function decides whether a stored action may be
  carried out now: the class decision allows it; or the decision
  asks for a person and a release of this exact action, by a person
  of the kind the class names, is stored and not withdrawn. A flag
  needs a person's release made after the flag was raised. A
  platform rule that the account holder confirms each post needs a
  person's release whatever the cell says.
- **Standing releases in full.** A request names its platform, its
  item (a calendar slot, a campaign, a reply class) and its amount;
  the record's stated platforms, items and classes are matched; caps
  are cumulative, from usage the host passes in, and a daily count
  limit is applied.
- **Level** from the switch, the plan and a pause.
- **Scope** from budgets, platforms, content kinds and capability
  data; **next steps** and **gates** take scope and period.
- **Standing releases from an approved plan.**
- **Content expectation.** From the content budget, the multiplier,
  the ticked kinds, the default mix, the cost table and platform
  capabilities: the expected count and length per kind, and what is
  left over. The same inputs always give the same answer.
- **Right size.** From the destinations of a piece and their
  capability data: the smallest output profile that serves them all
  (one master, one file per destination). A media job above that
  profile is refused.
- **Content budget.** Size a plan so that estimated cost times the
  multiplier equals the budget; reserve each piece; record actual
  cost; at most two attempts per generated component and at most
  twice the estimate per piece, a third only by the operator's
  release; what each provider's balance must hold; price a top-up.
- **Spend check** for a paid action against the boosting budget,
  what is committed and what platforms report.
- **Due.** Which stored actions are due, inside quiet hours rules,
  daily limits and shared quotas.

Every rule has a passing and a failing test and joins the property
tests: no sequence reaches the public, spends or charges without the
release or the standing release the policy asks for.

## 3. Packages

- `packages/contract`: records of the product (section 5), the
  twelve content kinds, platform ids, capability and consent shapes.
- `packages/engine`: section 2.
- `packages/marketing` (new, `@payroll/marketing`): ports, services
  and adapters. It lands in the main product as its own folder.

## 4. Ports and services

Ports, each with an in-memory or "off" form used by the proofs:

| Port | What the host or an adapter supplies |
|---|---|
| Store | Records by client; transactions; a lease on due actions |
| Identity | The signed-in user, the client, the role |
| Audit | One entry per move, release, action and charge; checked keys |
| Files | Read an attached file; give a media file a public address |
| Secrets | Seal and open a token or key with the client's key |
| Notify | Put an item in a user's inbox; send by the user's channels |
| Clock | Now, in Gulf time |
| Payments | Save a card; charge; refund; read a charge; signed events |
| Finance | Record a charge or spend in the client's books; or nothing |
| People | A customer's record and consent; "off" in the first version |
| Runner | Run one agent on one task with the seven tools; report cost |
| Connector | One per platform (section 6) |
| Media | Analyse; render; generate; each job reports its cost |
| Viewer | Watch and listen to a file; answer a fixed list, with confidence |
| Rates | The day's dollar to dirham rate, with its source |

Roles: client owner (approves plans, sets the switch, releases),
client member (reads, prepares), operator (sees all, pauses, acts as
the operator person).

Services:

- **Tool host.** The host side of the seven tools and of an eighth,
  `platform_read`, which asks a linked platform a read-only question
  through its connector (structure, audiences, targeting options, an
  audience estimate, results), for the client of the task only,
  inside a quota, with the answer marked as data. It knows the caller
  and the date, applies the engine, writes through the Store. It
  stores whether a strategy is major, chooses the required reviewers
  (every reviewer in scope), writes a returned document's open items
  into the author's next task, and delivers an escalation as a task
  to an agent or an inbox item to a person.
- **Orchestrator.** Asks the engine what comes next for a client in
  scope and period, turns each step into a task, runs the agent,
  repeats. It stops at every step that waits for a person.
- **Flagger.** Raises the never-automatic flags, which an agent
  cannot. Rules first (an amount against a limit, a regulated client
  and an advert, a first use of an audience, a reply class). Then,
  for words from outside (a comment, a message, a file), a separate
  classification with a fixed list of answers. No answer, or an
  unsure one, is a flag.
- **Arabic check.** No one at the operator reads Arabic
  (`LEDGER.md` 4r). Lettering is set only by the renderer; the brand
  sheet the client confirmed at set-up fixes names and how they are
  said; the Arabic language editor, an eighteenth agent that writes
  none of the pieces it reviews (`LEDGER.md` 4w), is a required
  reviewer of every document that carries Arabic; speech is
  transcribed without being told the expected words and compared
  with the script. A failed or unsure check holds
  the piece. A client setting, on by default, shows Arabic pieces to
  the client before they go out even when review is off.
- **Release queue.** What waits for a person, for whom (client or
  operator), with what was prepared; batches; a release is stored
  against the exact action.
- **Action worker.** Every outward action is first a stored record
  with a time, an idempotency key and what allowed it. The worker
  takes due records under a lease, asks the engine's carry-out and
  spend rules again, calls the connector once and stores the answer.
  A failure is retried on a schedule, then shown to the client and
  the operator.
- **Meter.** Records the actual cost of every runner and media job
  for its client, and settles it against the content budget.
- **Billing.** Charges the card in full at plan approval and for a
  top-up, sends the invoice, renews with notice, refunds only on the
  operator's word, calls the Finance port.
- **Sync.** Refreshes tokens before they lapse; reads results and
  actual spend; compares spend to the record; applies retention.
- **Intake.** Reads the attached files into text for the onboarding
  agent, and the licence's activity for the regulated flag.

## 5. Records

Client profile and intake; switch, level and pauses; scope; content
choice; the cost table and default mix; budgets by period; plan
approval; task; document and its
versions (the stage 2 envelope); release-queue item and release;
standing release and its usage; connection, its way in (operator's
application, scheduling platform or the client's own credentials),
its capabilities, tokens and keys (sealed, write-only) and consents;
post; action; media job; media asset (the stored master, a file per
destination, a light preview, where it is used); cost entry; charge
and invoice; spend
entry; customer material and its permission; agent run.

## 6. Connector

`capabilities` (per content kind and operation: offered or not, the
page and date, limits, quotas, minimum budget, whether a total is
enforced, the output ceiling per placement, whether the holder
must confirm each post, the consents to
ask at linking, how long data may be kept); `link`, `refresh`,
`unlink`; `accountState` (payment method present, restricted);
`publish`, `removePost`; `createCampaign` and `updateCampaign` from
a campaign specification (a common part: objective, budget and
total, schedule, audiences, placements, bidding, creative, tracking;
and the platform's own part, with every parameter its interface
offers, typed), always created paused; `createAudience`; `activate`,
`pause`, `setAccountLimit`, `boost`; `read` (the read-only questions
behind `platform_read`: structure, audiences, pixels, catalogues,
targeting options, estimates);
`readResults`, `readSpend`, `readInvoices`; `listConversations`,
`reply`, `moderate`; `handleCallback` for the platform's signed
call-backs (comments, de-authorisation, deletion). An operation a
capability does not offer is refused before any call.

## 7. The host layer (main product)

Migrations in a reserved range; a Postgres Store; routes under one
`marketing` area (the seven tools; plan approval; release by a
person; the switch; link and unlink; call-backs; next steps); the
screens (intake, set-up, platforms, content box, budgets and plan,
inbox and batches, calendar, the library of approved media with
previews, results, operator console) in English
and Arabic; jobs for the worker, Sync and the orchestrator; the
approval and notice kinds; the removal group `marketing`; and a
tested copy with only that group left in. `docs/link/mubinflow.md`
is revised to say all this.

## Left to the builder

File names inside each package, private helpers, test names. Not
left: section 1, the ports, the three guards, the flagger failing
closed, and the rule that every outward action passes the worker.
