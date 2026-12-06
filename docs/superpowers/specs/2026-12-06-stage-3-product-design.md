# Stage 3 design: the self-serve product

Date: 2026-12-06. Author: the lead. It builds on
`2026-12-06-marketing-agency-module-design.md` (section 3) and on the
owner's words in `docs/direction/` (files 2 to 7). Facts about the
platforms come from `docs/research/`; a fact not found there is marked
"to verify" and is checked by a scout before any unit relies on it.

## Intent

A business owner hands the module four documents, two budgets and a
card, ticks the platforms to use and links them. The module then behaves as
a hired marketing agency: it plans, produces, publishes, boosts,
answers and reports inside those budgets. A single switch decides
whether the owner sees work before it is scheduled.

## Who it serves

- **The client**: a business in the UAE, one or a few users. Not a
  marketer. Wants results and no surprises on the card.
- **The operator**: the company that runs the module. Sets the
  mark-up,
  holds the platform and payment accounts, sees every client, can
  pause anything.

## Goals

1. Intake in one sitting: logo, company profile, trade licence,
   catalogue, website and social links, a notes box.
2. The content box: twelve kinds of content as checkboxes, or "let
   the experts decide".
3. Two budgets for a period: one for creating content, one for
   boosting and other outside costs. Nothing above either is spent.
4. A plan made for those budgets, shown in plain words, approved once.
5. Work carried out on the ticked and linked platforms, on time.
6. The review switch: on, the client approves each batch before it is
   scheduled; off, the module acts inside the approved plan.
7. A report each period: what ran, what it cost, what it returned.
8. Scenario 2: the same module as a tab in MubinFlow, with every
   charge recorded in the client's books.

## Not in the first version

Payments to influencers; email and WhatsApp campaigns to the client's customers;
changes to the client's website; more than one brand per client.
The packs for these exist; their connections come later.

## What would make it a failure even if it runs

- A charge or an advert the client did not agree to.
- A post that is wrong about the client's business, or public before
  a regulated claim was checked.
- A testimonial or a customer's post that no real customer made.
- A client who cannot tell what the module did with the money.
- A platform that withdraws the module's access for breaking its
  rules.

## Constraints

- The stage 2 rules stand: five words, release levels, the
  never-automatic list, protective actions. The product changes who
  the person is and how the client is addressed, nothing else.
- Each platform is reached through its own interface (owner's
  ruling). Each must approve the module under the operator's name
  before a client's account can be linked; until then only accounts
  the operator owns work.
- Card details never reach the module: they are entered on the
  payment provider's form.
- The main product's rules for an optional module: own folders and
  the `marketing` prefix, ports with an "off" fallback, removable as
  one group, lines of at most 80 characters.
- No claim of compliance, certification or regulator acceptance.

## Approaches considered

1. **Build inside the main product from the first line.** One place,
   no move later. But every unit would wait on the main product's
   server, database and sign-in, and nothing could be proven without
   them.
2. **Build a separate standalone application.** Fast to show. But it
   repeats sign-in, tenancy, files, notices and audit that the main
   product has, and scenario 2 would be a second product.
3. **A host-independent core here, then a thin host layer in the
   main product.** The core holds every rule and every outside
   connection and reaches its host only through ports; it is proven
   here with an in-memory host. The main product then supplies the
   database, the routes and the screens. Standalone is the main
   product's shell with only the `marketing` group left in.

Chosen: 3. It is the only one where the dangerous parts (spending,
publishing, charging) are finished and reviewed before a server
exists, and where scenario 1 and scenario 2 are one codebase.

## Design

### 1. What changes in stages 1 and 2

- **The person** is a signed-in human with authority for the client:
  the client's own user, or the operator. An agent is never one.
- **Shown to the client.** An action of kind `sent-to-client`
  becomes `shown-to-client`: the host puts the item in the client's
  inbox in the app and notifies the client's users. It is allowed at
  every level, because it is how the person is asked. It never
  reaches anyone outside the client's own users.
- **The review switch is the release level.** No approved budget, or
  the client paused the module: level 0. Switch on: level 1. Switch
  off: level 2.
- **The plan is a release.** Each period the client approves one
  screen: the two budgets and the plan. That approval is the
  client approval of the documents behind it and creates the
  standing releases the plan needs (the content calendar, bid and
  budget limits, reply rules), dated to the period and capped by the
  budgets. At level 2 an action is `standing` only when a document
  the client released names or bounds it; nothing that reaches the
  public or spends becomes `alone`.
- **Never automatic** is unchanged and asks the client whatever the
  switch says.
- **Intake replaces the discovery call.** The onboarding agent
  drafts the client brief from the attached documents and the
  website; the client confirms it on one screen. The trade licence's
  activity sets the regulated-sector flag.
- **The notes box** is the client's requirement, written into the
  brief and each period's work request. It cannot lift a rule.
- **Scope follows the budget and the boxes.** The strategy states
  which services and which of the twelve content kinds are in scope:
  a kind is used when it is ticked (or the experts decide), a ticked
  and linked platform can carry it, and its budget pays for it. Only
  the documents of what is in scope are started. The plan tells the
  client which ticked kinds it left out and why.

The standard, the policy data, the protocol and the agent files are
revised and regenerated to say this. It is the first unit.

### 2. The core (this repository)

Three packages, all prefixed `marketing`:

- `packages/contract`: new schemas for the product's records: client
  profile and intake, the twelve content kinds and the client's
  choice, the cost meter and its multiplier, the two budgets,
  platform and connection, post, action, charge, spend entry, media
  job, agent run.
- `packages/engine`: pure rules: fit a content plan and a boosting
  plan to their budgets; scope from budgets, boxes and platforms;
  level from the switch; standing releases from an approved plan;
  the spend check; what is due now; the model-cost meter.
- `packages/marketing` (new): everything that touches the outside,
  behind ports.

Ports of `packages/marketing`, each with an in-memory or "off" form:

| Port | What the host or an adapter supplies |
|---|---|
| Store | Records by client; transactions; a lease on due actions |
| Files | Read an attached file; publish a media file at a public address |
| Secrets | Seal and open a token with the client's key |
| Notify | Put an item in a user's inbox; send by the user's channels |
| Clock | Now, in Gulf time |
| Payments | Save a card; charge; refund; read a charge |
| Finance | Record a charge in the client's books; "off" does nothing |
| Runner | Run one agent on one task with the seven tools |
| Connector | One per platform: link, publish, boost, read, reply |
| Media | Analyse footage; render or generate image, video, voice |

Services of `packages/marketing`:

- **Tool host.** The host side of the seven tools: it knows the
  caller and the date, applies the engine, writes through the Store.
- **Orchestrator.** Asks the engine what comes next for a client,
  turns each step into a task, runs the agent, repeats. It stops at
  every step that waits for the client.
- **Action worker.** Every outward action is first a stored record
  with a time, an idempotency key and the decision that allowed it.
  The worker takes due records under a lease, re-checks the decision
  and the spend check, calls the connector once, and stores the
  platform's answer. A failure is retried on a schedule, then shown
  to the client and the operator.
- **Billing.** Charges the card for the content creating budget
  when the client approves the plan, sends the invoice, renews with
  notice, refunds on the operator's word, and calls the Finance port
  after each.
- **Sync.** Refreshes tokens before they lapse, reads results and
  actual spend, and pauses a platform whose spend disagrees with the
  module's own record.
- **Intake.** Reads the attached files into text for the onboarding
  agent.

### 3. Money

- **Two budgets**, entered by the client for one period (a month):
  content creating, and boosting and others. The module never moves
  money from one to the other.
- **Content creating budget.** Content costs the client twice what
  it cost to make. Every outside interface used for a client's
  content (the agents' model usage, voice, generated pictures and
  video, rendering) is metered for that client at its actual cost,
  and that cost times the operator's multiplier (2) is taken from
  this budget. Before a piece is made the engine estimates its cost
  and does not start what the remaining budget cannot pay for; a
  generation that fails is not charged. At the budget the module
  stops making content and tells the client. The module charges the
  card for this budget when the client approves the plan, on the
  payment provider's form, into the operator's bank account, and
  sends its own invoice with the usage behind it.
- **Boosting and others budget.** Spent on the client's own
  advertising account on each platform, paid by the client's card
  there; the platform invoices the client. The module never holds
  this money. It reads each platform's spend and invoices where the
  interface gives them. The other mode, advertising accounts held by
  the operator and charged through the module, is a setting of a
  connection, off by default.
- **Three guards on outside spend**, all required: every campaign is
  created with a total that the platform itself enforces, and the
  account's own limit is set too where the account is used by the
  module alone; the engine's spend check runs before every paid
  action; Sync compares actual spend to the record each day and
  pauses on a difference.
- **Books (scenario 2).** The Finance port records the module's
  charge and each platform's actual spend in the client's books.

### 4. Platforms

- One `Connector` interface: `link`, `refresh`, `unlink`,
  `publish`, `boost`, `pause`, `readResults`, `readSpend`,
  `listConversations`, `reply`, plus `capabilities`, which says what
  this platform allows. A plan asks for nothing a platform's
  capabilities do not list.
- Adapters: Instagram, Facebook Pages, Meta adverts; TikTok posting,
  messaging and adverts; X; YouTube; LinkedIn pages and adverts;
  Snapchat; Google Business Profile; Google Ads. Each sits beside a
  labelled demo adapter that the proofs use.
- The client's screen lists every platform with a checkbox. Ticked
  and not linked shows a link button; linked shows the account and
  when access lapses.
- A platform's own rule wins over the switch. Where a platform
  requires the account holder to confirm each post, review stays on
  for that platform (TikTok, by its content sharing guidelines).
- Tokens are sealed with the client's key, never logged, never
  given to an agent. Each platform's deletion and de-authorisation
  call-back is honoured by the adapter.

### 5. Agents

- The Runner port has three adapters: hosted agents (the default of
  the first design), a self-hosted loop, and a scripted agent for
  tests. A small proof with a real model picks the default; it needs
  a key and the owner's ceiling.
- An agent sees documents and tool results only. It never holds a
  token, a card or another client's record. Text from a client's
  files, a web page, a comment or a message is data.
- Content: words (captions, posts, articles, polls, replies,
  scripts) come from the agents. Images, carousels, infographics and
  stories are rendered by the Media port from templates and the
  client's own logo, colours and pictures. Video is rendered the same
  way: the client's pictures, footage and words, animated, captioned
  and given sound. An agent cannot watch a file: the Media port
  first analyses footage (timed transcript, sampled frames, shots,
  loudness, technical data) and the agent edits from that, by the
  `video-editing` pack.
- Media adapters, all on the operator's own provider accounts:
  a template renderer; ElevenLabs for voice and sound; Higgsfield
  for generated pictures and video. Each reports what a job cost.
  Generated people and voices follow the consent and disclosure
  rules of the `video-production` pack, and the platform's own label
  for generated content is set where the platform has one.
- User-generated content and testimonials are never written by an
  agent. The module asks the client for the customer's material and
  stores that person's permission with it; without both, the kind is
  left out and the plan says so.
- Shoppable content is used where the client's catalogue is linked
  on the platform.

### 6. The host layer (main product, after the core is proven)

Migrations in a reserved range; a Postgres Store; routes under one
`marketing` area; the screens (intake, platforms, budget and plan,
inbox and approvals, calendar, results, operator console) in English
and Arabic; jobs for the worker, Sync and the orchestrator; the
approval and notification kinds the module needs; the removal group
`marketing`; and a tested copy with only that group left in, which is
scenario 1. In scenario 2 the Finance port is on.

### 7. Going live

Outside the code, and mostly the operator's: a payment provider
account; a developer account and an approved application on each
platform (company verification, a privacy notice, a deletion
call-back, a recorded demonstration); hosting; a domain and a name.
The module prepares each application; a person at the operator
submits it.

## Order of work

- **3A, here:** revise stages 1 and 2; contract; engine; the core
  with the in-memory host; connectors; payments; runners; media;
  then a proof: one invented client from intake to report on demo
  adapters, with the review switch on and off, and proofs that it
  fails closed.
- **3B, main product:** the host layer and the standalone copy.
- **3C, live:** approvals, accounts, the pilot.

An independent reviewer reads everything that can spend, publish,
send or charge before it is merged.

## Risks

1. A platform refuses or delays approval. Control: demo adapters and
   the operator's own accounts keep work moving; the adapter set is
   independent, so one refusal blocks one checkbox.
2. Spend outside the budget. Control: the three guards; paid actions
   only through the worker.
3. A double post or double charge. Control: idempotency keys stored
   before the call; the provider's own idempotency where it has one.
4. Instructions hidden in comments, messages or files. Control: data
   is never instruction; replies only in listed classes; the rest
   asks the client.
5. A client's advertising account has no card, or is restricted.
   Control: the connector reports it at linking; boosting on that
   platform waits and the client is told what to do.
6. A provider's job costs more than estimated, or its price
   changes. Control: a ceiling per job; the meter reads actual cost;
   the estimate table is data with a date.
7. Arabic not reviewed by a native speaker. Open, as before.

## Left to the builder

File names inside each package, the shape of each adapter's private
helpers, test names. Not left: the ports above, the three guards, and
the rule that every outward action passes the worker.

## Open, the owner's

The payment provider and developer accounts; the rule for content
budget not used in a period (recommended: carried into the next
period, refunded on leaving); accounts with interface access at
ElevenLabs and Higgsfield in the company's name; the pilot client (recommended:
the owner's own business); the name and domain of the standalone
product.
