# Stage 3 design: the self-serve product

Date: 2026-12-06. Author: the lead. It builds on
`2026-12-06-marketing-agency-module-design.md` (section 3) and on the
owner's words in `docs/history/chat-owner-*` (records 2 to 26; a later file
overrides an earlier one). The rules and the parts of the core are in
the companion, `2026-12-06-stage-3-core-design.md`. Facts about
outside services come from `docs/research/`; a fact not verified
there is marked "to verify" and is checked before a unit relies on
it.

## Intent

A business owner hands the module four documents, two budgets and a
card, ticks the platforms and the kinds of content to use, and links
the platforms. The module then behaves as a hired marketing agency:
it plans, produces, publishes, boosts, answers and reports inside
those budgets. A single switch decides whether the owner sees work
before it is scheduled.

## Who it serves

- **The client**: a business in the UAE, one or a few users. Not a
  marketer. Wants results and no surprises on the card.
- **The operator**: the company that runs the module. Holds the
  provider, platform and payment accounts, sets the mark-up, helps a
  client set up once, sees every client, can pause anything.

## Goals

1. Intake in one sitting: logo, company profile, trade licence,
   catalogue, website and social links, a notes box.
2. The content box: twelve kinds of content as checkboxes, or "let
   the experts decide". The kinds: short-form video; carousel and
   multi-image; static image and photo; user-generated content;
   text-based; long-form video; infographic; poll, quiz and
   interactive; testimonial and social proof; article, guide and
   educational; story; shoppable. With boxes ticked and a budget
   entered, the screen shows at once what a month is expected to
   hold: how many pieces of each kind and how long each video is.
   With "let the experts decide", the agents propose the best plan
   for the budget and say why.
3. Two budgets for a period: content creating, and boosting and
   others. Nothing above either is spent.
4. A plan made for those budgets, shown in plain words, approved
   once a period.
5. Work carried out on the ticked and linked platforms, on time.
6. The review switch, on by default. On: the client approves each
   batch of finished posts before it is scheduled. Off: the module
   acts inside the approved plan.
7. A setting for comments and replies: the client handles them, or
   the agents do inside reply rules the client approved.
8. A library: every approved picture, video, voice-over and music
   track can be previewed in the app until it is posted; then it
   leaves the preview and the results link to the live post
   (`LEDGER.md` 4v).
9. A report each period: what ran, what it cost, what it returned.
10. Scenario 2: the same module as a tab in MubinFlow, with every
   charge and every platform's spend recorded in the client's books.

## Not in the first version

Payments to influencers; more than one brand per client.

Everything else an agency does for a client is in the product
(`LEDGER.md` 4o), built in three waves because each connection is
its own work and often its own approval: first social profiles,
advertising accounts and measurement; then the website and the
store; then email, CRM and messaging. A service's documents are out
of a client's scope until its connections exist.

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
  never-automatic list, protective actions. What the product changes
  is listed in the companion, section 1, and nowhere else.
- Each platform is reached through its own interface (owner's
  ruling). Each must approve the module under the operator's name
  before a client's account can be linked; until then only accounts
  the operator owns work, and on some platforms those posts stay
  private.
- The module holds no client's advertising money, no card number and
  no platform password.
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

## Money

- **Two budgets**, entered by the client for one period (a month),
  in dirhams. The module never moves money from one to the other.
- **Content creating budget.** Content costs the client three times
  what it cost to make (the operator's multiplier; `LEDGER.md` 4g).
  Every outside interface the operator pays for on a client's behalf
  is metered for that client at its actual cost: the agents' model
  usage, voice, generated pictures and video, rendering, and any fee
  a platform charges the operator for a post. Cost times the
  multiplier is the basis of the price. Costs in dollars are turned
  into dirhams at a stored daily rate.
- **The expectation.** A table says what one piece of each kind
  typically costs to make, by length, with the date of its figures;
  it starts from the providers' published prices and is corrected by
  what jobs really cost. From it, the multiplier, the ticked kinds,
  a default mix and what the ticked platforms can carry, the engine
  gives the expected count and length per kind. It is labelled an
  estimate; the approved plan states the final numbers.
- **A fixed price for a stated plan.** The plan is sized so that
  its estimated cost times the multiplier equals the budget. The
  card is charged for the whole content creating budget, at once,
  when the client approves the plan, on the payment provider's own
  form, into the operator's bank account; the module sends its
  invoice. Nothing is charged in parts and nothing carries into the
  next month (`LEDGER.md` 4j). The approved pieces are delivered
  even where a job costs more than its estimate, inside the ceiling
  below. One round of changes to words and template renders per
  piece is inside the price. More content or more changes in the
  same month is a top-up, charged the same way.
- **Two attempts at most** (`LEDGER.md` 4k). A generated component
  may be generated twice, no more, and a piece's actual cost may not
  pass twice its estimate. A third attempt is refused; the operator,
  as a person, then allows one more, has the piece made another way
  or drops it and the client is told. A change the client asks for
  on a generated piece uses the second attempt if it is unused.
- **Providers are funded at cost.** The module tells the operator
  what each provider's balance must hold for the approved plans; it
  buys nothing itself, and the rest of what the client paid stays
  with the operator.
- The invoice has no tax line until the operator registers for value
  added tax; a tax number and rate are settings.
- The meter still records the actual cost of every job per client,
  so the operator sees the real margin and the cost table learns.
- **Boosting and others budget.** Spent on the client's own
  advertising account on each platform and taken by that platform
  from the client's own payment method; the platform invoices the
  client. The module reads each platform's spend, and its invoices
  where the interface gives them.
- **Set-up, once.** Linking each platform, opening an advertising
  account where the client has none and putting a payment method on
  it are one guided set-up, with a person at the operator helping
  where the client wants. The client signs in and types the card on
  the platform's own page.
- **Three guards on outside spend.** One: every campaign is created
  paused with a total the platform itself enforces, and the
  account's own limit is set too where the client says the account
  is the module's alone. Two: the engine's spend check runs before
  every paid action, against what is already committed. Three: Sync
  compares actual spend to the record over each platform's settled
  window and pauses on a difference beyond a stated tolerance. A
  platform where guard one is not verified is never boosted under a
  standing release: each paid action there asks the client.
- **Books (scenario 2).** The Finance port records the module's
  charge and each platform's actual spend in the client's books. The
  card charge goes through the module's own Payments port in both
  scenarios.

## Platforms

- **Set-up is the agency's access checklist**: every line of it is
  something the client can connect, at the level a specialist needs.
- Adapters, first wave: Instagram, Facebook Pages, Meta adverts (one
  Meta application using Facebook Login, which Pages and adverts
  need); TikTok posting, messaging and adverts; X; YouTube; LinkedIn
  pages and adverts; Snapchat; Google Business Profile; Google Ads;
  and measurement: analytics, tags, the search console, each
  platform's pixel and conversion interface. Second wave: the
  website and the store with its product feed. Third wave: email,
  CRM and messaging. Each sits beside a labelled demo adapter that
  the proofs use.
- **Three ways in, behind one interface.** A platform is reached
  through the operator's own application on the platform's
  interface; or through a scheduling platform that already holds the
  platforms' approvals (`LEDGER.md` 4l); or with the credentials of
  the client's own developer application, which the client enters in
  a box beside that platform (`LEDGER.md` 4m). The way in is a
  setting per platform and per client. A scheduling platform is
  used for publishing only; campaigns go through each platform's own
  advertising interface.
- **The whole advertising surface** (`LEDGER.md` 4n). An agent can
  set what a specialist sets in a platform's advertising manager:
  the type of campaign and its objective, budget and schedule,
  audiences and targeting, placements, bidding, creative and
  tracking. A campaign is described in a common form and each
  adapter adds every parameter its platform offers. An agent can
  also read a linked platform before deciding: its structure,
  audiences, targeting options, audience size estimates, results.
  Linking asks once for every permission the service uses, and none
  it does not.
- **The client's own key is the client's alone.** Typed by the
  client, sealed at once, tested with a call that changes nothing,
  never shown again to anyone, replaceable and deletable by the
  client. The operator sees only that one is held and whether it
  works.
- The client's screen lists every platform with a checkbox. Ticked
  and not linked shows a link button; linked shows the account, what
  the module may do there and when access lapses.
- **Capabilities are data.** Each adapter states, per content kind
  and per operation, whether the platform's interface carries it,
  with the page and date that say so. Unverified means not offered.
  A plan asks for nothing a capability does not list, and tells the
  client which ticked kinds it left out and why.
- **A platform's own rule wins over the switch.** Where a platform
  asks that the account holder confirm each post, or consent in
  specific words before automated uploads or replies, the adapter
  says so: the first keeps review on for that platform, the second
  is asked once at linking and stored with its wording.
- Tokens are sealed with the client's key, never logged, never given
  to an agent. A lost or lapsed token holds that platform's due
  actions, tells the client to link again and tells the operator at
  once, because a running campaign cannot be paused without it.
- Quotas that a platform gives the whole application are shared
  fairly across clients by the worker.
- Each platform's rules on how long its data may be kept, and its
  deletion and de-authorisation call-backs, are honoured.

## Content

- Words (captions, posts, articles, polls, replies, scripts) come
  from the agents.
- Pictures, carousels, infographics and stories are rendered from
  templates and the client's own logo, colours and pictures, or
  generated.
- Video is edited from the client's pictures and footage, or
  generated, with captions, voice and sound, by the `video-editing`
  and `video-production` packs. An agent cannot watch a file: the
  Media port analyses footage first and the agent edits from that.
- A viewer, a model that takes the finished file with its sound,
  answers a fixed list about what only eyes and ears can judge, with
  how sure it is (`LEDGER.md` 4u). It is a check, never the author.
  An unsure answer, or no viewer, holds the piece for the client.
- The agents make the first request count, by the
  `media-generation` pack: the model for the shot, the client's own
  pictures as references, no text or logo asked of a model, checks
  before an attempt is spent.
- Providers, on the operator's own accounts: a template renderer;
  ElevenLabs for voice and sound; Higgsfield for generated pictures
  and video; others as the craft needs. Each reports what a job
  cost.
- **Right-sized output.** A piece is made at the size its
  destinations really show, never above. Each adapter states the
  ceiling per placement (pixels, frame rate, bit rate, length,
  format); the engine picks the smallest output that serves every
  destination of the piece, one master and a file cut from it for
  each, and refuses a job that asks for more.
- Generated people and voices follow the consent and disclosure
  rules of the `video-production` pack; a platform's own label for
  generated content is set where it has one.
- User-generated content and testimonials are never written or
  generated. The module asks the client for the customer's material
  and stores that person's permission with it. Without both the
  kind is left out, the plan says so, and nothing waits on it.
- Shoppable content is used only where a platform's capability
  lists it and the client's catalogue is linked there.

## Going live

Outside the code, and mostly the operator's: a payment provider
account; accounts with interface access at each content provider; a
developer account and an approved application on each platform
(company verification, a privacy notice, a deletion call-back, a
recorded demonstration); hosting; a domain and a name. The module
prepares each application; a person at the operator submits it.

## Order of work

- **3A, here:** the policy map and the revision of stages 1 and 2;
  contract; engine; the core with the in-memory host; connectors;
  media; payments; runners; then a proof: one invented client from
  intake to report on demo adapters, with the switch on and off, and
  proofs that it fails closed.
- **3B, main product:** the host layer and the standalone copy.
- **3C, live:** approvals, accounts, the pilot.

An independent reviewer reads everything that can spend, publish,
send or charge before it is merged.

## Risks

1. A platform refuses or delays approval. Control: the scheduling
   platform route; demo adapters and the operator's own accounts
   keep work moving; one refusal blocks one checkbox.
2. Spend outside the budget. Control: the three guards; paid actions
   only through the worker.
3. A double post or double charge. Control: idempotency keys stored
   before the call; the provider's own where it has one.
4. Instructions hidden in comments, messages or files. Control: data
   is never instruction; replies only in listed classes; the flagger
   fails closed.
5. A client's advertising account has no payment method, or is
   restricted. Control: the connector reports it at linking;
   boosting there waits and the client is told what to do.
6. A provider's job costs more than estimated, or its price
   changes. Control: a ceiling per job; the meter reads actual cost;
   the estimate table is data with a date.
7. Arabic with no reviewer at the operator. Control: the renderer
   sets all lettering; a brand sheet the client confirms once; an
   independent machine check; the client's own look, on by default
   (`LEDGER.md` 4r). It reduces errors; it is not a guarantee, and
   the client's terms say so.

## Open, the owner's

The payment provider account, provider accounts and developer
accounts in the company's name; which scheduling platform to
subscribe to, and when; the words of the terms a client
accepts (that a month's budget does not carry over among them); the
name and domain of the standalone product. Settled: the pilot is the
owner's own company.
