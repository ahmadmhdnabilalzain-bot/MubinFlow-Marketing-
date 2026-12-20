# Project Ledger

The record of the owner's decisions, standing instructions and the
plan. **Append only.** New entries go at the bottom of their section,
dated. When something changes, add a new entry saying what it replaces;
never rewrite history.

Sections 1 and 2 are the owner's words (quoted or closely paraphrased).
Section 3 is the lead's calls: the owner can overrule any of them.
Keeping them apart is deliberate.

## 1. Owner decisions for this repository (the owner's words)

### 1a. Session and repository rules (2026-12-06)

> rules for the session and repo
> 1- always use sub sessions with sonnet 5.5 to apply the tasks
> 2- you are the leader, planner, reviewer and technical expert
> 3- always check for useful plugins or skills from claude library or
> github when needed
> 4- i give business plan direction only, dont ask me for deep technical
> matters as i rely on you
> 5- always ping the sub sessions every 5 minutes to monitor their
> outputs
> 6- you can use up to 20 sub sessions at a time. we want to finish
> quickly
> 7- i give you full permission for access and approvals

### 1b. Direction for the module (2026-12-06)

> this project is basically is an automated social media and marketing
> management module that will be linked eventually with my other repo
> (mubinflow).

The direction lists ten service areas the module must "handle and
master", the agent roles with full job descriptions, a thirteen-agent
workflow "from client onboarding → strategy → execution → reporting",
and how each role connects. It is kept word for word in
`docs/direction/2026-12-06-owner-direction.md`. It ends:

> now you need to create the plan and build tasks for the sub sessions
> as per the above and ingest the required knowledge in details. all
> agents need to be equivalent to senior human experts in their related
> fields.

## 2. Owner rulings carried over from the MubinFlow ledger

Made by the owner in the main MubinFlow repository and quoted from its
`LEDGER.md`. They were not restated for this repository; the lead
applies them here (see 3c, 3d) because this module is part of the same
product.

- 24ea (2026-11-30): "a MARKETING module family, called 'Social media
  and digital marketing', ONE group with three categories: (1) digital
  social media; (2) digital marketing, including SEO and the like; (3)
  the equivalent of SEO for AI agents and AI search (how AI assistants
  and agents find, read and cite a company: often called generative or
  answer engine optimisation). To be specified and built after the
  current wave; sold as one group in client copies."
- 24bu (2026-11-29): the main repository "remains public until the UI
  work is finished. Until then: review findings that describe
  weaknesses are kept out of pushed files ... no client names, numbers
  or secrets are committed; the repository is made private when the
  owner says."
- 2026-11-25: "No pull request is opened without an explicit
  instruction."
- Standing rule: "check whether a skill or plugin is needed for a job
  and install it (GitHub or any route)."
- Engineering standards: "organized code, no long lines, always easy to
  debug, and a ready handover in the repo at all times." Lines at most
  80 characters.

## 3. Lead's calls (the owner can overrule any of them)

### 3a. The repository was empty: `main` created (2026-12-06)

The first commit (the rules file) went straight to `main` so the
repository had a base. All later work is on the integration branch
`claude/zen-fermi-i987q2`.

### 3b. Roster of 17 agents (2026-12-06)

The owner's three lists were merged into one roster in `org/org.json`.
Three placements are the lead's: Client Intake and Onboarding reports
to the Account Manager; the CRO Specialist and the Email, CRM and
Automation Specialist report to the Performance Marketing Lead.

### 3c. Public repository rules applied here (2026-12-06)

This repository was created public. Ruling 24bu is applied as it
stands: no client names, figures or secrets; review notes stay out of
pushed files; visibility changes only when the owner says.

### 3d. No pull requests (2026-12-06)

The 2026-11-25 ruling is applied here: sub-sessions push only to their
own branch, the lead merges into the integration branch, and a pull
request is opened only when the owner says "open the pull request".

### 3e. Knowledge packs are Agent Skills (2026-12-06)

Each agent's knowledge is a directory under `skills/` with a `SKILL.md`
router and focused files, the format Anthropic's hosted agent platform
deploys as it stands. Reason: curated, sourced files beat a search
index at this size, cost nothing to run, and work with any runtime.
Standard: `docs/standards/knowledge-pack.md`.

### 3f. Eight shared packs beside the 17 role packs (2026-12-06)

Facts every agent needs live once: `uae-market`, `compliance`,
`platform-specs`, `measurement`, `ecommerce`, `video-production`,
`industry-playbooks`, `ai-search`. The last is the owner's third
category in 24ea.

### 3g. Every changeable fact carries its source (2026-12-06)

The main repository's rule for statutory values ("a source URL and a
status") is applied to marketing knowledge: platform limits, policies,
laws, prices and statistics are cited to a page opened that day, or
tagged as judgement or unverified.

### 3h. Agents act within limits a person sets (2026-12-06)

The direction asks for automatic publishing, sending and budget
changes. Every pack states what an agent may do alone and what needs a
person's release. The default is that anything public, paid or sent to
real people waits for a person until the owner sets a wider level per
client.

### 3i. Reference material (2026-12-06)

Writers consult installed skills and six open-source skill
repositories already on the owner's approved list (marketingskills,
claude-seo, claude-ads, claude-blog, geo-optimizer-skill,
resend-skills) plus one small Gulf-specific repository. Read only;
nothing is copied or run.

### 3j. Corrections after an independent check (2026-12-06)

A fresh reviewer compared the 25 briefs with the owner's direction,
line by line: 297 of 310 lines covered, 11 weak, 2 missing. Fixed in
the standard, the briefs and the catalogue, and sent to every running
sub-session (`docs/briefs/corrections-2026-12-06.md`):

- every role pack states what its agent may do alone and what waits
  for a person (replaces nothing; makes 3h a rule of the standard);
- the two missing lines (the Operations Manager supporting hiring and
  onboarding; the Creative Director reviewing a strategy's brand
  direction) and the eleven weak ones are now jobs or topics;
- the catalogue lists who consumes and who reviews each hand-off
  document, and gains two: `task-log` and `lifecycle-report`;
- the fixture clients carry margins and conversion rates so every
  pack computes from the same numbers;
- the pipeline order matches the owner's numbering (SEO before PPC).

### 3k. Rate limit: no helper agents (2026-12-06)

Twenty sub-sessions each started several research helpers and the
account returned HTTP 429 within three minutes. Sub-sessions now do
their research themselves, a few requests at a time, and wait out a
429 instead of stopping. The standard says so.

### 3l. No line limit on a pack's source list (2026-12-06)

The 300-line limit also bound `sources.md`, where a source takes eight
lines, so packs could list only 37 sources. Sub-sessions cut verified
sources and marked their facts unverified. The limit no longer applies
to `sources.md`; every sub-session was told to restore what it cut.
The 300-line rule stands for every other file.

### 3m. One agency, not 25 packs: rules after the cross-pack check (2026-12-06)

Three fresh sub-sessions compared the packs with each other and with
the roster: law and permits, numbers and definitions, hand-offs and
release rules. The packs agreed on most facts and disagreed on words
and ownership. The lead's rulings, in
`docs/standards/hand-offs.md`:

- five words with one meaning each: sign-off, review, client approval,
  release, standing release; and the safe stop (an agent may pause its
  own live channel when its stop rule trips; starting again is a
  release);
- no agent releases anything to a client or the public: agents sign
  off and prepare; a person releases, or a standing release a person
  signed covers it (this makes 3h exact; it replaces nothing);
- every hand-off document carries the same header and the same two
  closing sections;
- the KPI tree belongs to the marketing strategy; the measurement plan
  is written twice (before and after the strategy); the budget
  allocation comes before the paid media plan;
- the account manager signs off a strategy; the managing director
  approves it when it is major, as the owner's direction says ("signs
  off major strategies"); "major" is defined in `org/org.json`;
- one home for each kind of fact, and break-even always on
  contribution, never on gross margin;
- three hand-off documents added to the catalogue:
  `resource-confirmation`, `work-request`, `change-order`.

### 3n. Fixture clients carry their cost assumptions (2026-12-06)

Two packs had each invented delivery, fee and refusal costs for the
coffee roaster and reached different break-even figures. The costs are
now in `docs/standards/fixture-clients.md` and every pack computes from
them. The clinic's page weights are there too, for the same reason.

### 3o. A pack judged too shallow is rewritten, not patched (2026-12-06)

The reviewer of `industry-playbooks` found its facts sound and its
depth a graduate's. The brief gained a depth standard and four
sub-sessions rewrote three sectors each; a second review follows. One
other change of method: the lead now renders pages in a browser to
settle a fact when a reviewer and a writer disagree about what a page
says.

### 3p. Stage 2 design calls (2026-12-06)

Plan: `docs/superpowers/plans/2026-12-06-plan-2-agents-and-workflow.md`.
Two scouts read the main product's conventions and the hosted agent
platform's file format first. The calls that follow from what they
found:

- the module is written in the main product's tool versions and file
  style, every file named `marketing-*`, so the link is a copy and the
  removal kit can delete the group;
- the org files stay the single source; code reads a generated copy
  and a checker fails when it is stale;
- agent definitions use the hosted platform's file format (one
  `agent.md` per agent, skills by relative path), which a self-hosted
  loop can read as well; the prompt is generated from one shared
  protocol and the org data;
- the hosted platform has no way to make one agent's sign-off a
  condition of another's output, so sign-off, approval and release are
  this module's own workflow rules, written as tested pure functions;
- agents publish, send or spend only by asking through a release tool;
  they hold no other way to do it;
- the main product's guard for model calls is built for a question
  and answer assistant (a 500-character question, no real provider
  yet): agent runs need their own entry through a port, decided in
  stage 3 with evidence.

### 3q. Rulings while the packs met the standard (2026-12-06)

The 17 role packs read the order and release data and reported rows
they thought wrong; the lead decided each (brief:
`docs/briefs/s2-d2-policy-corrections.md`). The ones that change how
the agency works:

- building inside a client's account in a paused, draft or staging
  state is preparation, not a release: agents do it from level 1, a
  person at level 0; switching it on is the release;
- a one-off send to a list (email, WhatsApp, SMS) is a person's
  release at every level; only a flow a person approved runs under a
  standing release;
- rolling a site back to the last version a person released is a
  protective action, like a safe stop;
- some needs hold only on a condition (a design waits for copy only
  when the asset carries copy): the order data now says so, and the
  workflow treats them as gates only when the condition holds;
- the project plan waits for the content pillars; the budget
  allocation is made monthly.

### 3r. A schema is the test of an example (2026-12-06)

The first schema units, told to keep each schema as tight as its
template, found that most examples leave out fields their own
templates name: a date without a year, an owner as an abbreviation, a
table row with missing columns. Two calls:

- a schema follows the template and stays tight; where an example
  falls short the unit patches only that field in its test copy and
  records it, so no unit is blocked and every gap is listed;
- each pack's writer then fills its examples from that list, and the
  standard (version 6) states what the lists had in common: whole
  number versions, ISO dates, owners by agent id, every cell of a
  table filled.

### 3s. What the reviews of stage 2 changed (2026-12-06)

Each unit that decides something for a client was read by an
independent session that held only the work and its contract.

- Workflow rules: the core held under attack; the review found
  inputs that failed open (a malformed amount passed a spend cap, an
  unknown level read as the highest), a release that could name an
  agent as the person, and no route to the second version of the
  measurement plan. All closed, each with a test that fails without
  the fix. Whether a strategy is major stays a fact the runtime
  stores once with the document: stage 3 must do that.
- Agent files: the data plumbing held (all 17 role sections matched
  the data); the protocol did not. It asked agents for things their
  tools cannot do and omitted two rulings, one of which would have
  let an agent publish copy written after a calendar was released.
  The fixes are unit F2.

### 3t. Which documents are released is read from the templates

A template that has a `Release` line describes a document that is
released; the order data carries that as a flag and a check keeps the
two in step. A document the client approves is sent to the client,
which is a release: three templates gained the line for that reason.

### 3u. Agents are given the shape of what they submit

An agent submits a document as data, and the review found nothing
told it the names of the fields. A generated skill now holds, for
each document, the shape its body must have; every agent carries it.
It is generated from the same schemas the runtime checks with, so it
cannot drift from them.

### 3v. Stage 2 closed (2026-12-06)

All units of plan 2 are merged. What exists: a schema for each of the
53 hand-off documents, tested on its pack's own example; the order of
work and the release policy as data and as generated constants; the
workflow rules as tested functions; one operating protocol and 17
generated agent files; a walk-through that takes an invented client
through every document at release levels 1 and 2. Calls made while
closing:

- an answer to a release request means one of two things, and the
  protocol says which: the host carries the act out, or the request
  waits in a person's queue. An agent has no connection of its own to
  any client account;
- direction reaches an agent through one channel, the task the host
  delivers; everything an agent reads is data;
- the approver of a major strategy can return it;
- every agent carries the five packs that are the home of a kind of
  fact, whatever its own pack links to.

Not decided here, because they are the owner's: who the "person" is
that releases, which platforms are connected first, where the agents
run, what model spend is allowed, and which client is the pilot.

## 4. The product concept (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-2.md`. What they settle:

- The module is self-serve. A business attaches its logo, company
  profile, trade licence and catalogue (with its social links and
  website), sets one total budget that covers boosting and content
  creation, may write notes, links its social accounts, and the module
  plans and carries out its marketing as an agency would.
- The client may ask to review before anything is scheduled; the
  review is optional.
- Two ways to buy it: on its own, or as a tab inside MubinFlow, where
  what it spends also reaches the finance module.

### 4a. The lead's reading, and what it changes (2026-12-06)

- **Who "a person" is.** Stages 1 and 2 were written for an agency
  with human staff between the agents and the client. In the product
  there is no such staff: the person who approves and releases is the
  client's own authorised user. The rules stay; the person changes.
- **The review button is the release level.** Review on is level 1:
  the client sees each plan and each batch of posts before it is
  scheduled. Review off is level 2: the client has released a budget
  and a plan once, and the module acts inside them. The total budget
  is the limit of that standing release.
- **Some things ask the client whatever the button says**: a reply to
  a complaint or to a medical, legal or financial question; an advert
  in a regulated sector; anything above the budget; anything about a
  person's consent. This is the never-automatic list, unchanged.
- **Showing work to the client inside the app is not a release.** It
  is how the person is asked. A release is what reaches the public,
  spends money, messages the client's customers or changes a live
  account.
- **Onboarding reads documents**, not a discovery call: the client
  brief is drafted from what the client attaches and confirmed by the
  client on one screen.

Still the owner's to decide, asked once: how the budget is paid and
by whom, which platforms are connected first and by which route, and
what content the module may create at first.

### 4b. Payment, platforms and route (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-3.md`. Three rulings:

1. **The client links a bank card to the platform.** The whole budget,
   content and boosting, is charged there.
2. **Every platform is ready; the client ticks the ones to use.** One
   checkbox per platform.
3. **The route is each platform's own interface**, not a connecting
   service.

The lead's reading, and what follows from each:

- **Card.** The business that runs the module collects the budget and
  pays the advertising platforms itself, from advertising accounts it
  holds for each client. The card is charged for a period before
  anything is spent in it, so the business never lends. Card details
  are entered on the payment provider's own form and never stored by
  the module. Where a platform will not let the business hold an
  advertising account for a client, the fallback is the client's own
  advertising account, with the card paying for content and service
  only: both are built, the first is the default.
- **Checkboxes.** Every platform is one adapter behind one interface,
  with a labelled demo adapter beside it. A plan uses only platforms
  that are ticked and linked. The set: Instagram, Facebook, TikTok,
  X, YouTube, LinkedIn, Snapchat, Google Business Profile, and the
  advertising interfaces of Meta, TikTok, Google, LinkedIn, Snapchat
  and X.
- **Own interfaces.** Each platform must approve the module, under
  the operating company's name, before a client it does not own can
  link an account. Until then the module works for accounts the
  company itself owns, which is enough for a pilot. The approvals are
  the long pole of the launch, not the code.

Still the owner's, asked once: the payment provider account and the
developer accounts (both in the company's name), what happens to
budget not spent in a period, the prices of content, a monthly
ceiling for model usage, and the pilot client.

### 4c. The content selection box (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-4.md`. The client chooses
what content is made, one of two ways:

1. **Twelve checkboxes**: short-form video; carousels and multi-image
   posts; static images and photo posts; user-generated content;
   text-based posts; long-form video; infographics; polls, quizzes
   and interactive posts; testimonials and social proof; articles,
   guides and educational content; stories; shoppable content.
2. **Let the experts decide**: the agents choose.

The lead's reading:

- The twelve kinds are a fixed list in the contract. A plan uses a
  kind only when it is ticked (or the experts decide), a ticked and
  linked platform can carry it through its own interface, and the
  budget pays for it. The plan says in plain words which ticked kinds
  it could not use and why.
- Every kind has a price in the operator's price list.
- Video is made by animating the client's own pictures, footage and
  words with brand templates, captions and sound. Footage the module
  generates is a second adapter of the same port, added when its cost
  and quality are known.
- User-generated content and testimonials use only what a real
  customer made or said, with a record of that person's permission.
  The module asks the client for them; it never writes one itself.
- Stories go to the platforms that carry stories through their
  interface. LinkedIn is to verify: it withdrew its stories format.
- Shoppable content needs the client's product catalogue linked on
  the platform; where it is not, the plan says so.

### 4d. Two budgets, and who invoices (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-5.md`.

- **Two boxes, not one total.** The client enters a content creating
  budget and a boosting and others budget. The module does not move
  money between them.
- **Running cost follows the client's budget.** The cost of running
  the agents is paid out of the content creating budget and capped by
  a share of it that the operator sets. This answers the question
  about a ceiling for model usage.
- **The platforms invoice the client.** This changes the default
  written in 4b. Boosting is spent on the client's own advertising
  account on each platform, paid by the client's card there, and the
  platform sends its invoices to the client. The module's own charge
  to the card is the content creating budget only, with its own
  automatic invoice. Advertising accounts held by the operator stay
  possible as a setting, no longer the default.
- One thing to confirm with the owner, asked once: an advertising
  platform takes a card only on its own billing page (to verify per
  platform), so the client enters the card there once when linking;
  the module takes the client to that page.
- "Others" is read as every other sum paid to an outside party for
  the client's marketing, such as a platform's fee for each post.

### 4e. Editing skills for the content agents (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-6.md`: nine skills of a
video editor that the content agents must hold.

- The `video-production` pack treats editing in one short file. Nine
  skills at a senior level do not fit there, so they get their own
  shared pack, `video-editing`, built to the pack standard with a
  file or more per skill, sources, questions and judgement scenarios.
- It is attached to the four agents that make or pass video: the
  social media manager, the graphic designer, the creative director
  and the copywriter. `video-production` keeps shooting, rights and
  permits and points to the new pack for the edit.
- An agent cannot watch or hear a file by itself. The pack says what
  it must be given to judge footage (a timed transcript, sampled
  frames, measured loudness and peaks, the file's technical data) and
  that it never reports a check it had no means to make. Stage 3's
  media port therefore analyses footage as well as rendering it.

### 4f. Content pricing and providers (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-7.md`.

- **Content costs the client twice what it cost to make.** There is
  no price list. Every outside interface used to make a client's
  content is metered for that client at its actual cost, and twice
  that is taken from the content creating budget. The multiplier is
  the operator's setting. The lead reads "the api actual cost" as
  every such interface, the agents' model usage included; this is
  the one reading that keeps running cost inside the client's budget
  (4d).
- **The operator's own provider accounts make the content.**
  ElevenLabs for voice and sound, Higgsfield for generated pictures
  and video, and whatever else the craft needs, each an adapter of
  the media port with the operator's key. A client never holds or
  sees a key.
- **The content money goes to the operator's company bank account**,
  through the payment provider, when the client approves a plan.
- This replaces two earlier lines: generated footage is in the first
  version, not later; and the question about a price list and a
  share for running the agents is closed.
- Before a piece is made the engine estimates its cost; it does not
  start what the remaining budget cannot pay for at twice that
  estimate. A generation that fails is not charged to the client.

### 4g. Boosting money and the margin (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-8.md`.

- **Boosting money leaves the client's own account directly.** This
  confirms the reading in 4d: each advertising platform charges the
  client and invoices the client. The module never holds it.
- **The set-up is done for the client, once.** Linking each
  platform, opening an advertising account where the client has
  none, and putting the payment method on it are one guided set-up
  at the start, with a person at the operator helping where the
  client wants. The client signs in and types the card on the
  platform's own page; the operator and the module never receive a
  card number or a platform password.
- **The multiplier is three, by the lead's call.** The owner left
  the choice between two and three to the lead. At two, half of what
  the client pays is margin, and from it come the card fees, the
  exchange between dollar costs and dirham charges, generations that
  fail or are unusable and are not charged, and the providers' fixed
  monthly fees, which with few clients can take all of it. At three
  those are covered with room. It stays a setting; the meter reports
  the real margin per client each month, so it can come down on
  evidence.

### 4h. What the client is shown to expect (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-9.md`.

- **Ticked boxes give an expectation at once.** When the client has
  ticked content kinds and entered the content creating budget, the
  screen shows what a month is expected to hold: how many pieces of
  each ticked kind and, for video and voice, how long each is. It is
  an estimate and is labelled as one; the plan the client approves
  states the final numbers.
- **"Let the experts decide" gives the best plan for the budget.**
  The agents choose the kinds, the mix and the platforms, and the
  plan says why in plain words.
- The estimate is a pure rule, not an agent: it reads a table of
  what one piece of each kind typically costs to make (by length,
  with the date of the figures), the multiplier, the ticked kinds
  and what the ticked platforms can carry. The table starts from the
  providers' published prices and is corrected by what jobs really
  cost.
- The split across ticked kinds follows a default mix held as data,
  so the same boxes and budget always give the same expectation.

### 4i. The right output for each platform (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-10.md`. A piece is made
at the size its destinations will really show, never above: a larger
render costs more to make and is squeezed by the platform anyway.

- **Knowledge.** The `platform-specs` pack gains, for every platform
  and placement, the output that loses nothing after the platform
  has processed it (pixels, frame rate, bit rate, codec, sound,
  weight) and the rule for choosing it: `delivery-ceilings.md`. The
  `video-editing` pack's delivery file applies it to video: one
  master at the highest size any destination needs, each
  destination's file cut from it.
- **A rule in the product, not only advice.** Each platform adapter
  carries the same ceilings as data. Before any render or generation
  the engine works out the smallest output that serves the piece's
  destinations, and a job asking for more is refused. Money is the
  reason it is a rule: the cost of generated video rises with size
  and length, and the client pays three times that cost.

### 4j. Charging, VAT and the pilot (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-11.md`.

- **The content creating budget is taken in full, at once, when the
  client approves the plan.** It is not charged in parts and nothing
  is carried into the next month. This closes the question of
  charging at approval or afterwards.
- What follows, by the lead's reading: a period's content is a fixed
  price for a stated plan. The plan is sized so that its estimated
  cost times the multiplier equals the budget, and the pieces the
  client approved are delivered even where a job costs more than its
  estimate; the margin carries that difference, inside a ceiling per
  job. One round of changes per piece is inside the price. More
  content or more changes in the same month is a top-up, charged the
  same way. The terms the client accepts must say plainly that the
  month's budget does not carry over; those words are the owner's.
- **No value added tax for now.** The operating company is below the
  registration threshold. The invoice carries no tax line; a tax
  number and a rate are settings for the day that changes.
- **The pilot is the owner's own company.** It tests the quality of
  the work and the workflow, on accounts the company owns, which
  work before any platform has approved the application.

### 4k. Buy at cost, and two attempts at most (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-12.md`.

- **Provider balances are funded for actual cost only.** The module
  never spends a client's payment on credits. It tells the operator
  what each provider's balance must hold for the plans approved (the
  estimated cost, with room for one second attempt), and the rest of
  what the client paid stays with the operator.
- **Two attempts at most.** A generated component (a picture, a
  clip, a voice line, a piece of music) may be generated twice, no
  more, and a piece's actual cost may not pass twice its estimate.
  This is a rule of the engine, not advice: a third attempt is
  refused. What then happens is the operator's choice, as a person:
  allow one more, make the piece another way (a template render from
  the client's own pictures), or drop it and tell the client why.
- This narrows a line of 4j: a change the client asks for on a
  generated piece uses the second attempt when it is still unused;
  otherwise it is a top-up. Changes to words and to template
  renders stay inside the price, one round a piece.
- **The agents must make the first request count.** A new shared
  pack, `media-generation`, holds the craft: choosing the model for
  the shot, writing the request, using the client's own pictures as
  references, never asking a model for text, logos or Arabic
  lettering (those are laid on by the template renderer), the checks
  before an attempt is spent, judging the result from analysed
  frames and sound, and changing one thing only for the second
  attempt.

### 4l. A scheduling platform where needed (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-13.md`. Each platform's
own interface stays the first route (4b). A scheduling platform, a
service that already holds the platforms' approvals and offers one
interface to many of them, becomes a second route wherever the
product needs it:

- before a platform has approved the operator's own application, so
  that outside clients can link accounts from the first day;
- where a platform's own interface cannot carry something the
  service can;
- never for boosting unless the same three guards on spend hold
  through it.

The route is a setting per platform, changed without touching
anything else, because both routes sit behind the same connector
interface. What the service charges for a client is an outside cost
like any other: metered for that client. Which service, and when to
subscribe, is the owner's decision because it is a subscription; the
lead brings the facts and a recommendation.

### 4m. The client's own keys (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-14.md`. Every platform on
the client's screen has a box where the client can enter the
credentials of its own developer application for that platform (a
key, a key and secret, or a token, as the platform issues them),
instead of linking through the operator's application. It is a third
way to reach a platform, beside the operator's own application and a
scheduling platform (4l), behind the same connector interface.

- **Only the client ever handles the key.** The client types it; it
  is sealed with the client's key at once; it is never shown again,
  to anyone: not to the client, not to the operator, not to an
  agent, not in a log. The screen shows that a key is held, its last
  four characters, when it was saved and whether its last test
  passed. The client can replace or delete it at any time.
- The key is tested on saving with a call that changes nothing.
- The operator's console shows only that the client uses its own
  key and whether it works.
- What a platform charges against that key is charged to the client
  by the platform, as with boosting.
- A side effect worth having: an application a business owns can
  usually act on that business's own accounts without the review a
  platform demands of an application serving others (verified for
  Meta in `docs/research/s3-meta-1.md`; to verify for the rest), so
  a client with its own key need not wait for the operator's
  approvals.

### 4n. Full access on each platform (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-15.md`. The agents must
be able to do on a platform what a senior specialist does in its
advertising manager: choose the type of campaign, set every
parameter, build and choose audiences, placements, bids, schedules
and tracking. Publishing and scheduling alone is not enough.

- **The connector carries the whole advertising surface.** A
  campaign is described once in a common form (objective, budget,
  schedule, audiences, placements, bidding, creative, tracking) and
  each platform's adapter adds every parameter that platform offers,
  typed and checked. Nothing a platform's interface allows is left
  out for want of a field.
- **The agents can look before they decide.** An eighth tool,
  read-only, lets an agent ask a linked platform what exists and
  what is possible: the account's structure, audiences, pixels and
  catalogues, the options for targeting, an estimate of an
  audience's size, past results. It changes nothing on the platform
  and needs no release; what it returns is data, never instruction.
- **Linking asks for every permission the service uses**, once, at
  set-up, and none it does not use (a platform refuses an
  application that asks for permissions it cannot show in use).
- **Access is not licence.** The agents still hold no token, and the
  rules stand: a campaign is built paused, launched inside the plan
  the client released, and anything the plan does not name asks the
  client.
- **Where the scheduling platform fits.** It publishes and
  schedules. Campaigns go through each platform's own advertising
  interface, by the operator's application or the client's own key,
  because a scheduling platform does not expose that surface.

### 4o. Everything an agency needs from a client (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-16.md`. The measure of
access is what a marketing agency asks of a client it takes on. The
packs already hold that list as a document, the access checklist
(`skills/client-onboarding/templates/access-checklist.md`): pages
and profiles, advertising accounts, analytics and tags, the search
console, the website and its domain, the store and product feed, the
customer list with its email, CRM and messaging platforms, and the
brand's own files.

- **The set-up screen is that checklist.** Every line of it is a
  thing the client can connect, by the operator's application, by a
  scheduling platform where that is enough, or by the client's own
  key, at the level a specialist needs to do the work and no lower.
- **Nothing on the list is left out of the product.** This replaces
  the earlier line that email and messaging, the website and
  conversion work were "not in the first version". They are built in
  waves, because each is its own connection and often its own
  approval: first social profiles, advertising accounts and
  measurement (analytics, tags, search console, pixels and
  conversions), since an agency that cannot measure cannot manage;
  then the website and the store; then email, CRM and messaging. A
  service is offered to a client from the day its connections exist.
- Still out: paying influencers, and more than one brand per client.

### 4p. Who handles comments and replies (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-17.md`. It is the
client's own setting, separate from the review switch:

- **The client handles them.** The agents send no reply. They still
  read comments and messages, log them, and put what needs the
  client's attention in the inbox.
- **The agents handle them.** Replies inside the reply rules the
  client approved go out without waiting, whatever the review
  switch says. Anything outside those rules, and every complaint or
  medical, legal or financial question, still comes to the client
  first: that part of the never-automatic list does not move.
- The lead's calls: the client must choose at set-up, there is no
  silent default, and until a choice is made no reply is sent. In
  the data, the reply rules become a standing release available
  from level 1, created at plan approval only when the setting is
  "agents".

### 4q. Competitor study (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-18.md`.

- **There is one, at the start.** The marketing strategist studies
  competitors when a client is taken on
  (`skills/marketing-strategist/playbooks/competitor-analysis.md`):
  the set of rivals, their offers and prices, their positioning,
  share of search, the adverts they are running, their reviews and
  their presence in search. It goes into the research dossier, which
  every later document is built from. The onboarding agent collects
  the rivals the client names.
- **What was missing is the watch.** The dossier is made once. An
  agency keeps looking: what rivals posted and advertised this
  month, what changed in their offers and prices, who is new. The
  lead adds it: a short monthly document, the competitor watch, made
  by the marketing strategist and read by the social media manager,
  the creative director, the PPC specialist and the performance
  lead before the month's calendar and paid plan are written.
- It uses what is public: the platforms' own advert libraries and
  transparency pages, rivals' public pages and price lists, reviews
  and search results. It contacts no one and copies nothing.

### 4r. No one will review the Arabic (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-19.md`. The operator has
no Arabic reviewer, so the product may not depend on one. The lead's
way of managing it, in three layers:

1. **Leave as little as possible to chance.** Arabic lettering is
   never drawn by a model: it is set by the renderer with a proper
   shaping engine and a known font, which does not misjoin letters.
   Numbers, dates and prices are written out by rule. At set-up the
   client confirms, once, how the brand and its products are written
   and said in Arabic; that sheet is used ever after.
2. **A second, independent check by machine.** Arabic words are read
   by a checker that did not write them, against a fixed list
   (grammar and agreement, register, numerals, mixed-direction
   lines, a translation back into English compared with the brief).
   Arabic speech is transcribed by a transcriber that was not told
   the expected words and compared with the script. A failed or
   unsure check holds the piece.
3. **The client is the reader.** A UAE business can read its own
   Arabic. With review on, the client sees every piece anyway. With
   review off, a setting, on by default, still shows the client the
   Arabic pieces before they go out; the client may switch it off
   and then accepts machine checks alone.

What this does not do is make a guarantee: the terms a client accepts
should say that Arabic content is checked by machine and that the
client may review it.

### 4s. What the media agents must master (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-20.md`: knowledge,
judgement and workflow of a senior editor and creator. Where each
part lives, and what is added:

- **Editing theory, audio, colour, standards**: the `video-editing`
  pack. Added: colour theory; sound design; a file that diagnoses
  technical faults (compression, colour shift, noise, sync) from
  symptom to cause to fix; where each control lives in Premiere,
  Resolve, CapCut and Final Cut.
- **Cinematography** (framing, composition, light, camera movement),
  **storyboards and shot lists**, **hooks, narrative and retention**
  as decision frameworks, **trends and formats**: the
  `video-production` pack. Added: cinematography in depth, a
  storyboard format, the three frameworks, and how trends are
  watched each month.
- **Platform optimisation and export settings**: the `platform-specs`
  pack and its delivery ceilings; export presets are those figures
  as ready sets.
- **Branding and creative direction**: the creative director's pack.
- **Generation**: the `media-generation` pack.
- **Judgement that can be shown**: a scoring sheet, one to ten with
  written anchors, for hook, story, pacing, clarity, picture, colour,
  sound, titles, brand fit, platform fit and technical quality; a
  feedback note in a professional's form, with timecodes and
  reasons; and for each pack ten worked decisions, each with the
  situation, the options, the senior choice and why.
- **The stance**: every agent's instructions open by saying it works
  at the level of a senior practitioner of its craft, holds work to
  professional standards and justifies its decisions. The lead's
  note: the stance alone changes little; the knowledge, the worked
  decisions and the scoring sheets are what make the difference, so
  all four are built.
- The knowledge base an agent retrieves from is the packs themselves:
  each has a router, and an agent opens only the file a task needs.

### 4t. Applied, and better than the best (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-21.md`. Knowledge in a
pack is not the test. The test is the work: content that stands
beside what the six agencies the owner named publish, and is better.

- **A bar that can be checked.** A scout reads what those agencies
  show in public (services, case studies, the work itself) and
  reports facts, without judging them. From it the lead writes
  `docs/standards/quality-bar.md`: for each kind of content, what
  "better" means in terms a reviewer can score.
- **Made, not described.** A finished sample is produced from the
  packs alone, start to end: brief, script, storyboard, title sheet,
  edit list, a rendered video, its measurements, its check report
  and its score. The lead looks at the frames and the numbers before
  the owner sees it, and each fault found goes back into the pack
  that should have prevented it.
- **Every pack is run, not only read.** A fresh agent holding only a
  pack does its scenarios, and an independent grader scores the
  answers against the pack's rubric and the quality bar. A pack that
  cannot produce senior work is rewritten.
- **Generated pictures, video and voice need the real services.**
  Samples of those wait for the operator's ElevenLabs and Higgsfield
  access and a small spending limit set by the owner.
- No claim is made about quality until there is work to show.

### 4u. A way to watch and to listen (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-22.md`. The agents judge
from measurements and still frames; what needs eyes on moving
picture or ears was marked for a person. The owner's ruling: find a
tool that watches and listens, and use another maker's model for
that one task where it is the one that can.

- **A viewer.** The product gains a port, the viewer: a model that
  takes the finished file itself, picture and sound, and answers a
  fixed list of questions about it: motion, artefacts, whether lips
  and sound agree, whether the product stays true while it moves,
  how names and prices are said, the tone of a voice, the mood and
  tempo of music, whether words on screen can be read. Each answer
  comes with how sure it is.
- **It is a check, not the author.** The agent that made the piece
  never says it watched it. The viewer's report is an input like the
  measurements; an unsure answer, or a viewer that is not connected,
  still holds the piece for a person, who in this product is the
  client.
- **Which model** is a fact to verify, not to assume: a scout reads
  the makers' own pages for which models accept video and sound
  today, including the model the owner named, what they cost, their
  limits, and what they do with what they are sent. The adapter is
  built for the one that fits, behind the port, so it can be
  changed.
- This also strengthens the Arabic check (4r): Arabic speech can be
  listened to, not only transcribed.
- It narrows the open question on generated video and voice when
  review is off: a piece the viewer passes with confidence can go
  out; the rest is shown to the client.
- The owner named a second candidate
  (`docs/direction/2026-12-06-owner-direction-23.md`). Both named
  models go to the scout on the same terms: whether the model exists
  under that name, what it accepts, what it costs, whether a UAE
  company can use it, and where a client's files would be processed
  and kept. The choice is made on those facts.

### 4v. A preview of every approved piece (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-24.md`. Every piece of
media the module has approved can be seen and played inside the app.

- **A library screen.** Pictures, videos, voice-overs and music that
  passed sign-off, each with a preview that plays in the app, what
  it is for, where and when it is scheduled or was published, and
  its place in the month's plan. The client can look through it by
  month, platform and kind of content.
- **Approved means signed off inside the module.** Attempts that
  were rejected are not shown to the client; the operator can see
  them, with their cost, in the console.
- **The module keeps its own copy.** A provider's link to a
  generated file lapses within days, so every approved file is saved
  in the product's own store the moment it is accepted, together
  with a light preview version made for fast loading in the app. The
  full file is what goes to the platforms.
- **Kept only as long as it may be.** How long a file stays follows
  the client's account and each platform's rule on keeping its data;
  when a client leaves, the files are removed after a stated period.
- The same screen is where the client finds a piece again to ask for
  a change or a top-up.
- **Posted means gone from the preview**
  (`docs/direction/2026-12-06-owner-direction-25.md`). The library
  holds what is approved and waiting. When a piece has been published
  everywhere it was scheduled for, it leaves the library and its
  preview file is deleted; the client sees it from then on where it
  lives, through the link to the live post in the month's results.
  The lead's call on the full file: it is kept for a short period
  the operator sets (thirty days unless changed), so that a post can
  be repaired or cut for another platform, and is then deleted.

### 4w. An Arabic expert among the agents (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-26.md`. The agency gains
an eighteenth role, the Arabic language editor.

- **What it does.** It reviews everything in Arabic before sign-off:
  captions, adverts, scripts, on-screen titles, replies, reports. It
  checks grammar and agreement, spelling, the register (Modern
  Standard, Gulf or Emirati usage as the brand sheet says), numerals,
  dates and prices, lines that mix Arabic and Latin, names and their
  transliteration, tone and cultural fit, and that the Arabic says
  what the English says where both exist. It never reviews its own
  writing: it writes none of the pieces it reviews.
- **What it makes.** The client's Arabic brand sheet (4r): how the
  brand, its products and its recurring terms are written and said,
  which register it speaks in, how numbers are written. The client
  confirms it once at set-up, and every agent that writes or sets
  Arabic reads it.
- **How it is used.** It is a required reviewer of any document that
  carries Arabic. For Arabic speech it reads the transcript and the
  viewer's report. Its verdict is recorded like any reviewer's.
- **What it is not.** It is a model, not a person. The three layers
  of 4r stand: lettering set only by the renderer, the machine checks
  that did not write the words, and the client's own look. The
  editor is the second layer made expert, with its own knowledge
  pack built to the same standard as the others, and it runs on the
  most capable model because the work is judgement.

### 4x. The media creator blueprint (owner, 2026-12-06)

The owner attached a thirty-one section specification of a
professional media content creator and editor agent and asked whether
we have all of it (`docs/direction/2026-12-06-owner-direction-27.md`,
with the document beside it). The lead reads it as the bar the media
work must meet, and decides:

- **It is the acceptance list.** Every requirement in it is checked
  against the packs, the standards and the product design, one by
  one. What is thin or absent becomes a unit of work, and a unit is
  not accepted until the check finds it.
- **Its roles are ours.** Its eleven stages (brief, research and fact
  check, creative direction, writing, production, edit, motion and
  design, sound, finishing, an independent quality and rights
  review, distribution and analytics) are carried by the agents we
  have, each with its packs. The maker of a piece is never its only
  reviewer: sign-off, the reviewers of each document, the viewer and
  the Arabic editor stay separate from the maker.
- **Its scorecard is the release scorecard.** One hundred points over
  its ten areas, a pass mark of 85 for routine pieces and 90 for a
  campaign's leading piece, and its critical failures (an unsupported
  claim, a product shown wrongly, a missing right or consent, private
  data on screen, a broken file, speech that cannot be understood,
  captions that change the meaning) refuse a piece whatever its
  total. The packs' scoring sheets feed it.
- **Its six practical tests are the proof.** A short-form campaign, a
  product explainer, an interview edit, a generated sequence, an
  English and Arabic delivery, and a complete delivery package are
  each made and judged before the media work is called ready.
  Knowing is not counted as doing.
- **Our own rules stand where they are stricter.** Two attempts per
  step, twice the estimate per piece, the right size and no more,
  nothing public without the client's release or a standing release
  the client created.

### 4y. Which approvals a standing release waives (lead, 2026-12-06)

A technical ruling, with one default that waits for the owner.

- **The link is data.** Each document whose client approval may be
  waived by a standing release now lists the releases that waive it
  (`waivedBy`). A release counts only when a document the client
  released bounds this one (a slot of the released calendar, a
  campaign of the released paid plan, a message of an approved
  flow), and a class of the document's producer or of its sign-off
  agent names that release. Nothing was widened: the classes are
  those of the policy map.
- **Video and audio are always shown to the client first.** The lead
  asked the owner whether, with review off, generated video and
  voice should still be shown to the client before they go public,
  and recommended yes. Until the owner answers, the cautious form
  stands: a video deliverable needs the client's approval every
  time. The owner can loosen it with one word; it is one field.

### 4z. Charging, as the first review of billing settled it (lead, 2026-12-06)

Technical rulings, with one default that waits for the owner.

- **One plan charge a period.** A client is charged once for a
  period's content, at the plan approval. More content in the same
  period is a top-up. A second approval in the period charges
  nothing.
- **No content budget, no charge.** A client who buys only the
  management of its boosting is not charged for content and gets no
  content invoice.
- **A refund can be partial.** A charge keeps each refund made
  against it; what the client has paid is the charge less its
  refunds.
- **A charge that is still being confirmed** puts no plan in force.
  The plan comes into force only when the provider itself confirms
  the amount.
- **A dropped piece is owed, not spent.** Asked of the owner: when a
  piece the client has paid for cannot be made, is it replaced at no
  charge, refunded, or kept? The lead recommends replacing it and,
  where that cannot be done, refunding its price on the operator's
  word. Until the owner answers, the product shows the price as owed
  to the client and puts the choice in the operator's inbox.

### 4aa. Rules the second round of reviews settled (lead, 2026-12-06)

Technical rulings, made so that the workers could go on. None
changes what the owner decided.

- **Work starts from a plan, never by itself.** Only a periodic
  document (once, monthly, weekly, quarterly) starts by the calendar.
  A piece, a campaign or a change starts only from a released
  document or an event that calls for it.
- **Before the first plan, only the work that leads to it.** A new
  client has no plan yet; the agents may prepare the documents the
  strategy and plan screens need, and nothing else. A paused client
  gets no new work at all.
- **One plan charge a period, whatever the card.** A second approval
  in a period charges nothing, also when it names another card. A
  failed charge can be tried again.
- **A plan with no content budget is still a plan.** The approval is
  stored and in force; nothing is charged.
- **A regulated client releases every public piece itself.** Where
  the licence puts the client in a regulated sector, or the product
  cannot tell, every public, paid or sent piece waits for the
  client, organic posts included, whatever the review switch says.
- **Arabic speech passes only when it is the script.** A transcript
  passes when it is the script word for word, spelling variants
  aside. A changed, missing or added word holds the piece until the
  client, the only Arabic reader, has confirmed that file; a changed
  negation, number, date, price or brand name fails it and no
  confirmation lifts that.
- **A held action is tried again until its time has passed.** A
  pause or a missing release does not cancel what is queued. An
  action whose latest time has passed expires and the client is
  told.
- **A class of action carries only its own kind of change.** A
  protective action can pause or take down, and nothing else.

### 4ab. Publishable by the leader of the category (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-28.md`. He scored the
second sample 2 out of 10 and asked whether a leading coffee brand
would publish it. It would not, and the lead's own score was wrong.

- **The bar is the category's leader, not the checklist.** A piece
  passes only if a brand that leads its category could publish it
  beside its own work. Measures of legibility, safe zones, loudness
  and file format are the floor under that question, never the
  answer to it.
- **The judge is not the maker, and not the lead's eye alone.** A
  finished piece is laid beside named reference pieces from leading
  brands of the same category and judged against them. Until a
  viewer or a person has made that comparison, the piece has no
  score for craft.
- **How a piece is made decides its ceiling.** A product film is
  made from real footage or photographs of the product, or from
  photoreal generated shots built on the client's own product
  pictures, with designed sound. Drawing in code is for lettering,
  graphics and assembly. A piece drawn wholly in code is a sketch of
  the idea, or the finished work only where illustration is the
  brand's own style.
- **Both samples so far were drawn in code** because the product has
  no generating account yet. They prove the measuring and the Arabic
  lettering and nothing about craft. No further sample is made that
  way.
- Asked of the owner: access to the generating services the product
  is designed on, with a spending cap, and one real product
  photograph, so that the next sample is made the way a client's
  would be.

### 4ac. A full toolbox for making video (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-29.md`. The media agents
are to have HyperFrames, Remotion and the other tools of that kind,
and to master them.

- **A toolbox, not one tool.** Checked on the package registry on
  the day: HyperFrames (HTML rendered to video, made for agents,
  Apache-2.0, no licence fee), Remotion (already chosen; a paid
  company licence above a small team), Motion Canvas and Revideo
  (MIT), Lottie and Rive for ready-made animation, GSAP, Three.js
  and PixiJS for movement, depth and 3D inside a composition, FFmpeg
  and editly for cutting and assembly. Each is installed, proved by
  a render, and written into the packs with what it is best for.
- **The tool is chosen for the job**, by a table the agent fills:
  what the piece must show decides the route, and the route decides
  the tools.
- **This corrects one sentence of 4ab.** The second sample failed on
  craft and on having no real picture of the product, not because
  it was rendered from code. A piece about software, a service, an
  offer or a figure may be motion graphics from first frame to last
  and be finished work, at the level of its references. A piece
  about a physical product, food, a place or a person is built on
  real or photoreal picture material, and these tools dress and
  assemble it.
- **Next sample.** Filmed footage with a licence that allows it,
  assembled and lettered with the toolbox, with designed sound, and
  laid beside the reference pieces before it is shown.

### 4ad. The studio inside the product, and the top five (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-30.md`.

- **What an agent can use must be in the product.** A tool or a
  skill that exists only in the lead's session does not count. The
  product's own agents, run through the API with no one in a chat,
  must have the same tools and the same knowledge, so that their
  work equals what the lead's session could make.
- **Installable things are installed into the code.** Open-source
  renderers, animation and effect libraries and the like are vetted
  for their licence, pinned to a version and built into the
  product's render service.
- **What cannot be installed is rebuilt.** Where a skill or a tool
  cannot be given to an agent as it is, its method is studied and
  built into the product: as knowledge in the packs, and as
  components in a studio library of the product's own. The lead's
  line on how: open-source code is used under its licence; for
  anything proprietary, the technique is rebuilt from what the tool
  publicly does, and no one's code, templates, fonts or footage are
  copied.
- **A studio library.** The strong motion-graphics tools that large
  brands' work is made with are studied effect by effect (type in
  motion, transitions, camera moves, depth and 3D, product on
  footage, colour and finish, data, sound design), and each is
  built once as a tested component that every agent composes from,
  instead of animating from nothing each time.
- **The bar, for every field: the top five in the world.** For any
  client, the test of a piece is whether the five leading companies
  of that field in the world would put it on their own page. If
  not, the piece is not good, whatever it measures. This replaces
  "the leader of the category" in 4ab with the wider and harder
  form.
- **The aim is to lead the market**, so the content must be well
  ahead of what an agency's agents produce today.

### 4ae. The craft of the render itself (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-31.md`. They correct the
lead's reading in 4ab and 4ac.

- **The fault was the rendering, not the absence of footage.** The
  owner did not ask for filmed coffee beans. The samples were cheap
  in how things moved and how they were drawn: objects that fall
  without weight, flat shapes with no light or material, no motion
  blur, no depth, stiff timing. A piece made wholly by code can be
  at the level of the leaders, and is expected to be.
- **So the rule of 4ab and 4ac is withdrawn where it says a
  product must come from real or photoreal picture material.** The
  route is the agent's choice for the job; what is judged is the
  result beside the references.
- **The tools the agents must have and master**, in the product:
  HTML5 Canvas, SVG and Three.js; Remotion and HyperFrames; Claude
  Motion; Blender; WebGL and GLSL shaders. Generating services are
  one route among these, not the answer to everything.
- **What "quality of the render" means here**, to be built into the
  studio and tested: movement that obeys weight and physics (real
  simulation where things fall, collide, pour or settle); light,
  shadow and materials; depth of field; motion blur; smooth frame
  pacing and easing; clean edges (anti-aliasing, enough samples);
  colour and finish.

### 4af. The repository stays public for the whole build (owner, 2026-12-06)

The owner: "Repo will remain public till i am done with the app
fully". So the rule in `CLAUDE.md` stands for the whole build: no
client names, figures or secrets in any pushed file or branch. Work
made for a named client (its site, its brand, the pieces made for
it) is kept outside the repository.


### 4ag. A new lead, and the standing rules restated (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-32.md`. A lead on another
account takes over on the integration branch.

- **The priority is media quality**: the studio, the 3D and physics
  rendering and the toolbox, built into the product so that an agent
  on the API has them.
- **Showing a video.** No video is shown to the owner until the lead
  has looked at its frames and they look rendered, not drawn. Where
  nothing has judged a piece, the lead says "not judged" and gives
  no score.
- **Restated, unchanged:** the repository stays public until the app
  is finished, and a named client's material stays outside it (4af);
  the bar is the top five of the field (4ad); no password, key or
  token is ever asked for in chat; plugins and skills that help are
  looked for and installed; access and approvals are granted in
  advance.

### 4ah. The lead's calls on taking over (lead, 2026-12-06)

Technical rulings; the owner can overrule any of them.

- **The check.** The full check could pass or fail with the random
  seed of one property test in the engine. Unit E7 makes that class
  of input part of every run and corrects the lookups it finds.
- **The frames, as the new lead saw them.** The committed 3D frames
  read as rendered, and not yet as designed: framing, set, light
  and the shape of the heap. The studio's two sample pieces were
  rendered and looked at too. None of it has been laid beside
  references by a viewer or a person, so none of it has a score.
- **Order of the media work.** First, at once and on separate
  files: P1, the studio's plumbing for the families
  (`docs/briefs/s3-p1-studio-plumbing.md`); F7a, the motion core,
  and F7b, the sound engine
  (`docs/briefs/s3-f7-core-and-sound.md`); S2b, the look of the 3D
  renderer (`docs/briefs/s3-s2b-three-d-look.md`); Q2, the route
  rule corrected to 4ae (`docs/briefs/s3-q2-route-rule.md`). Then
  the six other families of the effects study, one worker each, a
  faster render, and the wiring of core and sound into the
  composition. Then the knowledge the packs lack, the second reads
  of the core, the client piece, part 3B.
- **Families are folders, and three kinds act on the whole scene.**
  A family worker touches only its own folders. Joins act on two
  clips over a window; camera moves act on tracks by their depth;
  finish steps act on the finished frame, in Node, in linear light,
  with the same numbers on every machine.
- **The catalogue is a generated skill of its own**
  (`skills/studio-catalogue`), given to every agent that holds
  `motion-design`, as `document-shapes` is given: the pack's router
  was at its limit and seven families would not fit.
- **What became of S1's next round.** The end card on a grid goes
  to the brand family; depth in the picture move to the camera
  family; a faster render is a unit of its own after P1; real
  sound is F7b.
- **Liquids wait** for a render host with a GPU: on four processor
  cores a pour is hours of simulation for one shot.
- **No pull request** is opened unless the owner says "open the
  pull request" (section 2, 3d), whatever a session's own defaults
  say.

### 4ai. Text over a picture: the floating plate is withdrawn (lead, 2026-12-06)

The lead rendered the studio's two sample pieces and read full-size
frames. The lettering is clean in both scripts and the measured
contrast passes. The eye sees a grey, feathered box laid on the
photograph behind each text block, and a local blur that smears part
of a building and leaves the rest sharp. A leading brand does not
protect its type that way. The pieces are not shown to the owner.

- **A component no longer lays its own plate on a picture.** The
  soft plate of round 2 stops being the default and is then
  removed. Measured contrast behind the ink stays as the floor, on
  the rendered frame.
- **What protects type instead, least first:** placing the block
  where the picture is calm; a pull of the whole picture's exposure
  while the text is on; a ramp anchored to a frame edge, long, with
  no visible end, in the picture's own dark tone; the whole picture
  thrown out of focus by the camera; a card that is a designed
  object (radius, padding from the type scale, a brand colour, a
  soft shadow). Never a feathered box floating in a picture, never
  a local blur.
- **Who decides:** the writer of the composition picks the
  treatment; the renderer measures the rest frame of every text
  clip before a render and refuses a piece under the floor, naming
  the treatments that would lift it.
- **Where it is built:** the ramp and the pull in the picture
  family, the defocus in the camera family, the card in the brand
  family, the removal of the plate in each family that owns a
  component using it, the measuring pass with the renderer's speed
  unit.
- **The existing lower third and end card** are redrawn by the
  brand family: the first is a flat black box today, the second a
  block that sits high in an empty frame.

### 4aj. The agents hold the skills; the module proves it (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-33.md`. He gave the
client's address again (kept outside the repository), said he had
seen no generated piece, sent six public links to skills and tools
for motion graphics, and asked two things.

- **What he shares is for the agents, not for the lead's session.**
  A skill or a tool counts only when the product's own agents have
  it (4ad). The path is in the product: a shared repository is
  vetted for its licence and its safety; what passes is brought in
  at a fixed version with its notice and attached by data to the
  agents that should hold it, and their files are generated from
  that data; a program it needs goes into the render service behind
  a tool; a test runs the agent with only the product's files and
  shows the skill in use.
- **The client's piece is made by the module, and comes with its
  record.** Not by the lead and not by a worker beside the product.
  Each agent runs from its own file with only the product's
  knowledge and tools. The record shows, agent by agent, what it
  was given, what it made, what it returned or refused, who signed,
  every tool it used, the time and the cost, down to the exact
  file. The lead writes, edits and repairs none of it: a piece
  touched by hand is no longer proof.
- **The lead's reading of where this leaves the plan.** No agent of
  the module had been run against a model: the runner was a later
  unit. It comes first now (R2, `docs/briefs/s3-r2-runner.md`),
  then the media adapter on the studio, a viewer on sampled frames,
  a store that survives a restart, a driver that enters only the
  decisions a person has made, and the page that shows a run. The
  bringing-in of shared skills follows P1, which changes the same
  generator.
- **Expectation stated to the owner.** The first run proves the
  chain; its film will be as good as the studio is on that day. The
  record says plainly where the module falls short, its own quality
  gate included.
- **Where the agents run for now.** On the headless Claude Code
  already on the machine, signed in, with nothing of the session
  loaded. The hosted platform (R1) and a key through the secure
  form follow when the owner chooses.
- **The run's data** (the client's material, the documents, the
  piece, the record) stays outside the repository.

### 4ak. The shared skills, read; a scene route; GSAP (lead, 2026-12-06)

A worker read the six links of direction 33 and the twelve
repositories they lead to: each licence file, the skills' own text
and their scripts, nothing installed or run. The lead's rulings:

- **They help, and they agree with each other.** The strong ones
  work one way: the agent writes one page per piece that can show
  any moment of the film when asked; a headless browser captures
  it with sub-frames averaged for motion blur; springs are solved
  exactly; the camera's zoom moves in its logarithm; the agent
  looks at stills and a draft before the final; sound is measured.
  The studio already captures, blurs and encodes the same way.
- **A scene route joins the component route** (unit SC1,
  `docs/briefs/s3-sc1-scene-route.md`). The render service takes a
  page an agent wrote, under the page contract those skills teach,
  with the studio's motion core offered inside the page. This
  takes back one line of the studio design, which had refused
  animation written per piece: the owner's list in 4ae (Canvas,
  SVG, Three.js, WebGL and GLSL, renderers of the HyperFrames
  kind) is that way of working, and the product's agents are to
  have it. Parts of a scene that prove themselves become
  components.
- **What comes into the product for the agents**, each at a fixed
  version with its notice, attached by data to the media agents
  (4aj): the skills under the MIT licence that teach the rebuilt
  interface filmed up close, the launch-film rules (one shape that
  is never cut, edges on different springs, a driven cursor, a
  check per beat), the measured sound pass with its sounds under
  CC0, and the timing tables. Their text is kept; a short note of
  our own says which product tool stands for each command they
  name.
- **What stays out, and why:** a line that sends a usage note to a
  vendor; advice to download clips or faces from the web; an
  instruction to rewrite a project's rule file; an instruction to
  read a client's database; sounds and music whose terms forbid
  bundling; hosted services of vendors; anything not read to the
  end. Remotion stays out (a company licence; the owner's
  decision, recommended against).
- **GSAP, corrected.** Its licence today allows commercial use at
  no charge and has no clause about fees or servers; the old
  reading in this ledger and the packs is out of date. What it
  forbids is use inside a tool that lets users build animations
  without code in competition with its owner. A service that takes
  a brief and returns a film is little exposed; a doubt remains if
  clients ever edit animations in our screens. It stays out of the
  renderer, because the product's own core does the work and the
  doubt then never arises; the packs' wording is corrected to say
  why.
- **Not covered by any of them:** real light, soft shadow, depth
  of field and grade. Those remain the 3D renderer's and the
  finish family's work.

### 4al. The path of one piece through the module (lead, 2026-12-06)

A worker traced, read-only, how one video for one client would
travel from intake to the client's approval. The core as it stood
could not carry it, with or without a runner. The lead's rulings,
each a technical call the owner can overrule:

- **Three gaps, found by reading.** No rule starts the documents of
  a video: a released content calendar starts the creative brief,
  the copy and the design of each slot, and the comment in the
  code says the per-piece data is missing. No agent can hand a
  film to a renderer: the tools carry short text. No agent is
  given what the client supplied at intake, nor what a render
  looks like.
- **A piece starts where the calendar says.** The order-of-work
  data gains the per-piece documents, by the kind of content a
  slot holds. A video slot calls for the creative brief, the copy,
  the video brief, the production plan and the video deliverable.
  The list in code is generated from that data. The conditions
  "the piece is a video", "the piece carries Arabic" and "the
  asset carries copy" are read from the released calendar's slot,
  so the needs that hang on them hold (unit W1).
- **Two more tools, ten in all** (unit T9). `intake_read` gives the
  onboarding agent and the account manager what the client entered
  and attached, as data; every other agent learns the client from
  the signed brief, as before. `media_render` lets the maker of a
  piece send a scene, a studio composition or a 3D shot to the
  render service for stills, a draft or the final, and returns the
  measures and the frames; the final is analysed and put to the
  viewer by the host, and the deliverable may cite only a file the
  host rendered for that piece. Renders are counted and bounded as
  data; a paid generation keeps the two-attempt rule of 4k.
- **The viewer for now is a model that sees frames and does not
  hear.** It answers the questions about sound as not answered,
  and the rules then hold the piece for the client, which is what
  should happen.
- **Arabic on screen** is set by the renderer only, needs the
  Arabic brand sheet and the editor's review, and waits for a
  person's look at the frames; no spoken Arabic in the first
  piece.
- **The adapters** live in folders of their own: the runner (R2),
  the scene route (SC1), media on the studio, the viewer, a store,
  files and audit on disk, a reader for intake files, a driver
  that enters only decisions a named person made, and the page
  that shows a run.
- **Each unit that decides something for a client** (W1, T9) is
  read by an independent session before it is merged.

### 4am. The media maker runs on Fable 5.2, as a test (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-34.md`. The agent that
makes the media, the graphic designer, is set to `claude-fable-5-2`
in `org/runtime.json` for the test run; its file is generated from
that. Every other agent keeps its model. The run record names the
model that served each step, so the test can be compared with a
run on the earlier setting.

### 4an. The first run: expert decides, one week, the why (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-35.md`.

- **Approvals.** For this run the client has chosen "let the
  expert decide": the client's approvals are given in advance, and
  the decisions file records each as given by the owner on this
  date under that choice. Nothing is published; the connectors
  stay demo.
- **One week, not a month.** The plan is made as the product makes
  it, and the content shown to the owner is one week's worth.
- **What the record must answer, in plain words:** whether it
  reads as an agency running on its own; how each decision was
  reached; what the competitor study found and who found it; where
  the idea of each piece came from; who approved it; who wrote the
  copy, and on what basis. Every answer is drawn from the
  documents and the agents' own records, never written for them.
- **The lead examines every part** of the run and says where it
  falls short.

### 4ao. Speed, and content that earns attention (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-36.md`.

- **Speed.** As many workers at once as the work allows. Eleven
  were started on this direction (six effect families; render
  speed, sound, side-by-side work, "let the expert decide", plan
  sizing), and a twelfth for the ruling below.
- **The purpose of every piece.** No piece is made because it is
  merely about the client's trade. Each piece must give its
  audience a reason to stop, watch, share and comment: a hook, an
  idea of its own, words that catch, all in the brand's identity.
- **Identity.** Where a client has no brand identity the agency
  makes one first, and every later piece follows it.
- **The lead's finding.** The knowledge of hooks and of what
  platforms reward is in the packs, but the sign-off lists make
  safety and correctness the "must pass" items and leave the hook
  as a "should pass". A piece can therefore be signed off while
  giving nobody a reason to watch it. Unit HK makes the case for
  attention a required part of every brief, calendar slot and
  piece, and a must-pass item for the reviewer and the signer.
- **Renderer samples** (a pack, a panel, a heap of beans) are
  tests of the tools with made-up names. They are not content and
  are not shown as content.

### 4ap. Stronger than any agency in Dubai (owner and lead, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-37.md`.

- **The aim.** Eventually the product is to be stronger than any
  marketing agency in Dubai. The plan built for that is
  `docs/plan/stronger-than-any-agency.md`: what "stronger" is
  measured by (speed, blind preference, results, learning,
  breadth, Arabic, trust, cost; never a promise that a piece will
  trend), and five phases: proof on one client; the idea; the
  making; the live loop of publishing, reading and learning;
  scale and trust.
- **Scouts.** Four research units bring back the facts the
  owner's decisions need: the routes to the platforms, the
  providers of made media and voice, the lawful sources for
  trends and rivals, and what the leading agencies show
  (`docs/briefs/s4-scouts-stronger-than-any-agency.md`).
- **The lead's rulings after an independent read of unit HK**
  (`docs/briefs/s3-hk2-the-case-written-once.md`):
  - The case for attention is written once, in the creative
    brief, with three routes in short form and the full case of
    the chosen one. Every other document points to it and adds
    only its own part: the hook as written, the first frame.
  - Rules a machine can hold are held by the machine: fields
    that repeat one another, "none" without a reason, all of
    share, save and comment empty, a finding that points
    nowhere, a hook that makes a claim without its proof, a
    promise of reach.
  - A piece with a failed field can only be declined.
  - The viewer's words are read from its report, not typed by
    the signer. Where the viewer finds a problem with the first
    frame or the first two seconds, the piece is held for a
    person until a later version clears it; the signer's
    overrule is shown, and does not lift the hold.
  - The creative director reviews the calendar's ideas; the
    social media manager reviews every design. The creative
    brief stays the creative director's own choice, recorded
    with its reasons; whether it needs a judged step of its own
    is decided after a live run.
- **What stays the owner's:** which providers are paid for and to
  what limit, the applications each platform must approve under
  the business's name, when a first piece is published for real,
  and which sectors come first.

### 4aq. No outside workflow tool inside the product (lead, 2026-12-06)

The owner asked whether the product needs n8n workflows, since it
is to run on its own. The lead's call:

- **No.** The product's own engine is the workflow: the order of
  work, who may review and sign, the holds for a person, the
  money rules and the audit chain live there and in one place
  only. A second tool that also decides what runs next would
  split those rules in two.
- **At the edge only, if at all.** A tool of that kind could
  serve as one adapter behind the Connector port, to reach a
  platform or a client's own systems. Whether any is worth using
  turns on its terms for a product that acts on many clients'
  own account grants, on what it covers and on its price: scout
  SA brings those back with sources before anything is chosen.
- **Schedules** (a daily trend note, a weekly rival note, reading
  results) are jobs of the host platform, entered through the
  product's own services.

### 4ar. The model for made media is chosen on quality (lead, 2026-12-06)

The owner asked whether the best model of each kind had been
chosen. It had not: the first choices in the scout's note weighed
price and terms with quality. The lead's call, for the owner's aim
(4ap):

- **Quality first.** Price only breaks a tie. A model's terms can
  rule it out (training on a client's material, no right to use
  the output in adverts, no use for many clients).
- **Chosen by test, and chosen again.** The public rankings do
  not test Arabic, a brand kept true or a product kept true, and
  they change month by month. The choice for each kind is made
  by a blind test on our own briefs with native Gulf readers, and
  re-made on a schedule. In the product the model is a setting;
  every call records the provider, the model and its version.
- **What the rankings said on this date** is in
  `docs/research/s4-sb.md` and its follow-up note on the leaders.

### 4as. The bar for film is a studio's trailer (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-38.md`.

- **The bar.** The owner's standards are "extremely high": the
  product should be able to make a trailer of the quality a
  Hollywood studio releases for a superhero film. The film is
  named as a measure of craft. A known character, a studio's
  property or a real person's face or voice is never made for a
  client without the right to it.
- **What the lead told the owner, and holds to.** The lead is not
  sure that the models first named are the strongest: one public
  ranking was read, it leaves well-known makers out, and it does
  not test what matters most here. No service the lead can
  verify makes a studio trailer from one request. The best made
  films are built shot by shot through a pipeline of design,
  many takes, choice, enlargement, repair, the cut, sound and
  grade. How close that gets is to be established from sources,
  never promised.
- **What follows.** Scout SE
  (`docs/briefs/s4-scout-se-cinematic.md`) brings back the
  rankings cross-checked, how the best made films were built,
  what a studio trailer has that they lack, what may not be
  made, and a costed pipeline. The plan gains a film unit in
  its making phase once that is read.
- **Decisions this will put to the owner:** a tier of film with
  many takes a shot and its own budget (the two-attempt rule of
  4k would not hold there), and which services are paid for it.

### 4at. The whole agency recommends, before any content (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-39.md`.

- **The test.** Before any content is generated the owner wants
  proof that the product works as an agency running on its own
  with full power: given a client's website, the agency says what
  it recommends, and every one of the eighteen agents takes part.
- **What the lead found.** The product could not do this: it
  starts after a sale, and the search, conversion, email and
  website services wait for their connections (4o), so their
  specialists had no part, and the makers of copy and design
  came in only at a piece.
- **The lead's call.** A stage is built in the product for it
  (`docs/briefs/s4-as-the-agency-recommends.md`): nine
  assessments, each by a specialist and signed by its lead; one
  recommendation written by the account manager, reviewed by the
  six heads of the other disciplines and signed by the managing
  director; a tool that lets an agent see the client's site. The
  recommendation says plainly what the product can do today and
  what waits for a connection, and promises no result. The client
  then chooses.
- **Content waits.** The client run in hand stops when the plan
  waits for the client; no piece is generated before the owner
  has seen the test.

### 4au. Film is edited, not only generated (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-40.md`.

- **The rule.** A client's film may need several shots, from
  several angles and sources, combined, trimmed, graded,
  relit, given effects and finished, as an editor does in an
  editing program. The agents must be able to do all of it.
- **What the lead found.** No agent is given to editing alone:
  the knowledge is a shared pack (`video-editing`) held by the
  graphic designer, who makes the film. The studio can join,
  ramp speed, grade and finish clips it is handed, but there is
  no bench for looking at footage, choosing takes, aligning
  angles, matching colour or steadying a shot, and nothing for
  relighting or cutting a subject out.
- **The lead's call.** An agent cannot work a program's
  windows, so the powers of one are built as data and results
  it can look at (`docs/briefs/s4-ed-the-edit-suite.md`), on
  FFmpeg and the studio; what needs a model or a service
  (relighting, cut-outs, enlargement) is refused until one is
  connected, and scout SE prices those.
- **For the owner to decide:** whether the roster gains a film
  editor of its own, a nineteenth agent under the creative
  director; the lead recommends it.

### 4av. More agents, and editing software of the first rank (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-41.md`.

- **The roster is the lead's to extend** for the owner's aim.
  The lead adds six, each with a senior pack of its own: a film
  editor, a colourist, a sound designer and mixer, a compositor
  for effects and clean-up (all under the creative director); a
  trend and culture analyst (under the account manager); a
  community manager (under the social media manager's lead).
  They are briefed once the units now changing the roster's
  data have merged.
- **Editing.** FFmpeg alone is not accepted, and no consumer
  editor. The film editor works through software of the
  standing of Premiere Pro or DaVinci Resolve, driven by a
  program. Scout SF
  (`docs/briefs/s4-scout-sf-editing-software.md`) establishes
  which can be driven end to end, on what machine, under what
  licence. The bench of unit ED stays as the editor's eyes and
  its timeline, and hands that timeline to the chosen software.
- **For the owner when the scout reports:** the licence and the
  render machine with a graphics card, both of which cost money.

### 4aw. A client's papers; a study of rivals (owner and lead, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-42.md`.

- **Papers.** The agency understands a client from its company
  profile, its trade licence and its website before it plans.
  The product's reader took only plain text; unit RD
  (`docs/briefs/s4-rd-reading-client-files.md`) reads the papers
  clients really send, and a licence as a licence.
- **Rivals.** The owner set out four stages and named tools, and
  asked not to be agreed with blindly. The lead's position: the
  four stages are right and the product already has their
  places (the brief, the research dossier, the competitor watch,
  the case for attention that must cite them). Three things in
  the proposal are not taken as they stand: an outside workflow
  tool to run it (4aq: the engine runs it); a page in another
  product as the result (the result is the signed competitor
  watch); and tools that read social platforms against the
  platforms' own terms, until scout SG
  (`docs/briefs/s4-scout-sg-rival-study.md`) has set each step
  beside what each platform allows and a lawyer has seen it.
  Official ways come first: a search interface, maps, a rival's
  own website through `site_look`, YouTube's interface, and
  Instagram's business discovery under the client's grant.

### 4ax. Rivals: the five leaders of the field in the city (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-43.md`.

- **The rule.** For every client the agency names the five
  strongest businesses of the client's field in the client's
  city, and measures the client's content against them. The bar
  is set by leaders, whose pages are made with care.
- **How the lead builds it.** The five are chosen on evidence a
  reader can check (standing in maps and reviews, in search, in
  press and awards, the size of their following), each with its
  source, and the client confirms the list. Two refinements the
  lead adds and has told the owner: the five are the benchmark
  for quality; the businesses the client's own customers choose
  between are listed beside them where they differ, because a
  plan must also win those customers; and where the field's
  leaders in the city post weak content, the strongest of the
  field in the region or the world are named for content alone
  (4ag: "the top five companies of that field in the world").
- **Then the agents plan together.** The study goes to the
  disciplines before the strategy is signed: the assessments and
  the recommendation of 4at are that sitting. Each idea must say
  what the leaders post and what this is that they do not (4ao).
- **How their pages are read** waits on scout SG and the owner's
  decision on tools the platforms do not allow (4aw).

### 4ay. Film is judged by watching and hearing it whole (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-44.md`.

- **The rule.** Whoever studies a rival's film, or judges ours,
  watches the whole film with its sound, cuts and effects. Still
  frames are not enough.
- **What the lead found.** The product's viewer is shown sampled
  frames and cannot hear; the agents' own model takes pictures,
  not film or sound. This is why every film is held for a person
  today and why "nobody has heard" the sound.
- **The lead's call.** A second viewer is built on a model that
  takes film with its sound whole, behind the same Viewer port
  and the same questions (`docs/briefs/
  s4-wa-a-viewer-that-watches-and-hears.md`), with the model a
  setting (4ar), and a function to describe a film that is not
  ours for the study of rivals. The frames viewer stays as a
  second opinion. Nothing is bought in the unit; using it needs
  the provider account the owner has been asked about.

### 4az. The client's part is the set-up only; full control (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-45.md`. He restates
earlier rulings (the checkboxes, the two budgets, the set-up
screen of 4o) and corrects the lead:

- **The client confirms no list of rivals.** The line in 4ax
  that the client confirms the five leaders is withdrawn: the
  agency names them on evidence and stands by them. The client
  is not asked to check the agency's study.
- **The client's whole part** is the one-time set-up: the
  platforms that matter (boxes), the kinds of content (boxes, or
  "as per the expert"), the two budgets (boosting, content
  creating), each platform's access, and the setting for whether
  the agents comment and answer messages.
- **Full control through each platform's own interface.** Not a
  scheduling service: those are too limited. The lead's earlier
  recommendation of such a service as the first route (after
  scout SA) is withdrawn; the platforms' own interfaces are
  built first, Meta first, and a scheduling service is at most a
  stopgap the owner may refuse. Control means publishing,
  commenting, answering messages where the client's setting
  allows, and campaigns set up in full as a senior specialist
  would (objective, destination, offer, audiences, placements,
  creative, tracking, budget and bids), never a daily budget
  alone. It does not mean changing an account's name or
  ownership.
- **For the recommendation stage (4at):** the client's choice at
  its end is a choice of what to buy, not a review of the
  agency's work.

### 4ba. The rival study is ours; a library by field (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-46.md`.

- **Never shown to the client.** The study of a client's rivals
  is the agency's own working paper. It is not put in front of
  the client and the client is not told who was studied. The
  recommendation of 4at speaks of what the agency will do, not
  of whom it studied.
- **Better, never a copy.** The study exists to find what the
  leaders do not do.
- **Every quarter, and beforehand.** A library is kept for every
  kind of business that could be a client, city by city across
  the Emirates, so that when a client's profile and licence
  arrive the field is already known
  (`docs/briefs/s4-fl-field-library.md`). The map and the
  method live in the repository; the named businesses and what
  was learnt of them are kept outside it while it is public.
- **The client is read whole**: the profile, the licence, the
  website and its own pages: what it posts, what it sells, how
  often it makes offers (4aw; its own pages are read through the
  access it gives at set-up).
- **No offer is ever made up.** A discount, a sale, a price or a
  deadline appears in content only when the client entered that
  offer at set-up or when starting the campaign. The lead ties
  this to the rule that a claim needs its proof (4ap): the proof
  of an offer is the client's own entry.

### 4bb. The repository is the lead's to set up properly (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-47.md`.

- **The lead may do what a proper repository needs**, while it
  stays public until the product is finished and running: the
  default branch holds the work, a readme, a quick check on
  every pull request, pull requests opened and merged by the
  lead once its own checks pass. This replaces the earlier rule
  that a pull request waits for the owner's word.
- **What does not change:** no client's name, figures or secrets
  in any pushed file (4ag). The owner has said he does not mind
  the library of fields and leaders (4ba) living here; the lead
  keeps it to what was observed, with its source and date, and
  out of it any judgement of a named business that a reader
  could take as a statement of fact about its quality.

### 4bc. A field is a speciality and a grade, never a sector (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-48.md`.

- **The rule.** A client's rivals are the businesses its own
  customers would choose between: the same speciality (a pizza
  restaurant against pizza restaurants), the same grade (luxury
  against luxury, a value brand against value brands), the same
  form (new cars against new, used against used). A sector such
  as "food and drink" or "automotive" is never a field.
- **How the library follows it.** Each leaf of the map is fixed
  by what is sold, its grade, its form, and the marks particular
  to its sector. The five leaders are taken from the same leaf
  and grade in the city. Only where fewer than five exist does
  the choice widen, one step at a time to the nearest kinds, and
  the record says so and puts the same kind first. A grade is
  read from signals that can be shown, or left "not known".

### 4bd. Six phases, a proof at each, the best tools (owner, 2026-12-06)

The owner's words are in
`docs/direction/2026-12-06-owner-direction-49.md`.

- **The product** is a fully automated marketing agency for every
  service (logos, websites, search, content and the rest), built
  and finished in six phases. The phases as he wrote them are the
  plan (`docs/plan/phases.md`).
- **The measure of the agency** is a large, visible improvement in
  the client's own figures (his example: profile visits) for what
  the client spends. The client watches it daily on a dashboard;
  an agency that cannot show it loses the client.
- **Phase 1 needs proof**: the client's data and access, the study
  of the brand and of the rivals with their strength, the client's
  own figures read through the access, and targets set before any
  content is made. He has seen no proof of this yet.
- **Generation** goes through Higgsfield for pictures and film.
  The agent that generates is expert in prompts, in the models
  (which for what) and in settings; files are made to each
  platform's standard so that the platform does not compress them.
  The first shot is right in about nine cases of ten; in bulk, 10
  to 20 percent redone is accepted.
- **Editing** is done as professionals edit: not FFmpeg alone, not
  consumer applications; a rented GPU or any service is accepted.
- **Review and the client**: a reviewer checks what was generated
  against the plan, another checks the edit, and only then the
  client sees a preview in his app. He approves, or says no with a
  comment that is put right; silence counts as approval.
- **Tools and cost**: the best model and tool for everything;
  quality decides, not cost. The lead says which interfaces and
  accounts it needs and the owner provides them. "It is not
  possible" is not an answer.
- **Capacity**: as many sub-sessions as the work needs; usage is
  not to hold the work back.
- **Scale**: 50 new clients a day is the aim; the Emirates first.

### 4be. The lead's calls on 4bd (lead, 2026-12-06)

- **Order of building.** Connections to real accounts, real
  generation, the finishing engine and the client's app come
  before more depth in rules. Each phase ends with a proof on the
  owner's own company, kept outside the repository; work with a
  long lead time in later phases starts at once.
- **Targets.** Every client has targets: the baseline, the target
  at 30, 60 and 90 days, what it rests on and how it is read, paid
  reach apart from unpaid growth. A number with its basis, stated
  as a target, is now required; a guarantee of a result is still
  never written. This replaces "no number" in earlier briefs.
- **Silence as approval** is a client setting, 24 hours by default
  until the owner names another window. The rule that a person
  releases a regulated client's public pieces stands until the
  owner says otherwise.
- **Generation.** A Higgsfield adapter joins the adapters behind
  the Media port; the model for a job is chosen by the product's
  own blind tests; voice, sound effects and music stay with
  ElevenLabs. A seventh new agent, the generation specialist,
  joins the six of 4av.
- **Finishing.** DaVinci Resolve Studio on a rented GPU machine,
  driven through its scripting interface, with Blender as the
  second engine; FFmpeg for drafts and transcodes only. The owner's
  word in 4bd is taken as leave to buy; the letter to the vendor
  about use on a server is still sent.
- **Rivals' public figures.** Instagram through the client's own
  grant; elsewhere a data provider, as an adapter that stays off
  until the owner provides its token, which is his decision.
- **The client's app** is a web application in this repository
  with a database, deployed privately on the owner's hosting
  accounts, to be linked into the main platform later.
- **The agents' models.** The highest model for every role until
  the product's own tests show a role does as well on another
  (4ar stands).
- **Workers.** As many at once as the work needs (4bd); the
  earlier limit of twenty is lifted.

### 4bf. Eight specialists and the path of a generated film (lead, 2026-12-06)

The lead's call under 4av ("add whatever agent you think we need")
and 4bd. The brief is `docs/briefs/p-roster-eight-agents.md`.

- **Eight new agents**, twenty-six in all: a generation
  specialist, a film editor, a colourist, a sound designer and
  mixer and a compositor under the creative director; a quality
  reviewer under the operations manager, so that the one who
  judges is outside the department that made the piece; a trend
  and culture analyst and a community manager under the account
  manager. The quality reviewer is the eighth, added to the seven
  of 4av and 4be because the owner's plan names a reviewer of
  what was generated and another of the finished film.
- **Money follows a signed plan.** A paid generation is allowed
  only for an asset of a signed generation plan and within its
  estimate; a film's stills are accepted before its motion is
  paid for; the quality reviewer accepts or refuses each attempt,
  and the share accepted at the first attempt is counted.
- **Film is finished as film is**: production plan, generation
  plan, rough cut locked by the creative director, then grade,
  sound and compositing side by side, then the finished film
  reviewed by the quality reviewer, the social media manager and
  the Arabic editor and signed by the creative director.
- **The graphic designer** keeps design and the production plan
  and no longer makes film.

### 4bg. What the connections found, and what follows (lead, 2026-12-06)

Three findings of the workers who built the connections, each read
from the provider's own pages on 2026-12-06, and the lead's call
on each. None is proved by a live call yet.

- **Higgsfield.** Its interface for developers serves Seedance 2.5
  for film and does not serve GPT Image 2.6 or Nano Banana 2.1;
  its application does (the lead read the application's own list
  through the owner's connector the same day). The lead's call,
  put to the owner: pictures go to the makers' own interfaces
  (OpenAI and Google), whose adapters exist already; film goes
  through Higgsfield's interface; the owner asks Higgsfield for the
  whole catalogue on its interface and for an agreement that keeps
  his data out of training and covers work for clients. The
  interface is paid for by a balance apart from a subscription.
- **Meta.** Its interface stopped giving an account's profile
  visits and website taps on 8 January 2025; the Instagram
  application still shows them. The product's headline figures
  are those the interface gives (reach, views, accounts engaged,
  interactions, follows, taps on profile links) and visits that
  the interface ties to a post where it does. The owner's example
  of a target is kept in spirit: a large, visible rise in figures
  that can be read every day.
- **Google Places.** Its terms let a place's identifier be kept
  and little else. The field library keeps identifiers and the
  day read; a leader's name and figures in a kept record come from
  the business's own pages and public accounts
  (`docs/briefs/p1-join-and-use.md`).

### 4bh. The price, what a client sees, direct interfaces (owner, 2026-12-07)

The owner's words are in
`docs/direction/2026-12-07-owner-direction-50.md`.

- **The price** is five times the whole cost of the interfaces
  used to deliver the service: generation, study, analysis,
  editing and every other interface the work calls, the agents'
  own model use included. It is stated in AED. The multiplier of
  three is replaced by five, and the cost it multiplies is the
  whole cost, not the cost of one generation.
- **What a client is shown** is a breakdown by kind of piece
  with a count for each (posts, reels, stories and the like, with
  a length where it matters: "3 creator-style films of 30 seconds
  each"), never packages named as tiers of technique, and never a
  model, a provider or a tool.
- **Direct interfaces** to a model's maker are accepted where
  they give better control of the settings (4bg stands as the
  lead proposed it).
- **A client's run files** are given to the owner in the
  conversation when a run is done and are not kept in the
  repository. They never were in it; the lead sends each run's
  folder and keeps none elsewhere.

### 4bi. Search work is priced apart, by the same rule (owner, 2026-12-07)

The owner's words are in
`docs/direction/2026-12-07-owner-direction-51.md`.

- **Search optimisation is sold apart** from content, as its own
  line, and is priced by the same rule as 4bh: five times the
  cost of the interfaces needed to deliver the job, in AED.
- The lead reads "the same concept" as holding for every service
  that is not content (website, conversion, email and messaging):
  each is its own line at five times its own cost, until the
  owner says otherwise.

### 4bj. The example client, and no waiting for keys (owner, 2026-12-07)

The owner's words are in
`docs/direction/2026-12-07-owner-direction-52.md`.

- **One client is the example for every phase.** The owner named
  it; its name and address stay outside the repository. Each
  phase's proof is run on it.
- **The builds do not wait for keys.** Each phase is built, joined
  and merged on stand-ins; what a key would prove is listed as
  waiting, and the phase is still confirmed as built.
- **After every phase**: the lead confirms the phase's completion
  and merge to the owner and updates `HANDOVER.md`.

### 4bk. Build to the end without stopping (owner, 2026-12-07)

The owner's words: "You keep going and dont stop for any reason
such as requesting the api. You need to finish the build fully.
Api is basically for testing only."

- **The build runs to the end of the plan** with no stop for a
  key, an account or an answer. Every decision the lead can make
  is made and recorded.
- **A key proves, it does not build.** What only a key can prove
  is listed as waiting on each phase's entry in `HANDOVER.md`.

### 4bl. Phase 1 is not accepted as it stands (owner, 2026-12-07)

The owner's words are in
`docs/direction/2026-12-07-owner-direction-53.md`. Phase 1's
confirmation of 2026-12-07 is withdrawn until these hold on the
example client.

- **The whole site is read**, not a few pages: every page the
  site's own map lists, in each language, within a stated bound;
  each assessment says how many pages it read of how many exist.
- **The accounts a site links are the client's accounts.** The
  links in a site's header and footer are found, recorded and
  looked at; an assessment never says no account is known when
  the site names them.
- **Five leaders, always.** The search widens until five are
  confirmed; fewer is refused unless the search itself shows the
  field has fewer.
- **What the client reads is a short commercial proposal**, made
  to sell the service: the opportunity, what we will do, three
  options, the next step. The full study is an appendix.
- **The options use the platforms the audience is on**, every
  platform the product can publish to being weighed, and each
  option is a varied plan: short films, carousels, pictures and
  stories.

### 4bm. Arabic content only on one of two grounds (owner, 2026-12-07)

The owner's words are in
`docs/direction/2026-12-07-owner-direction-54.md`.

- **Arabic content is proposed and made only when** the client's
  own social accounts already carry posts in Arabic, as observed
  on those accounts, **or** the client ticked "Consider Arabic
  for content creation" at set-up. The box is unticked by
  default.
- **Neither holding, everything is in English**: the proposal,
  the options, the calendar, every piece. A site that has Arabic
  pages is not a ground.
- The ground is recorded with its evidence and shown to the
  operator.

### 4bn. The client never sees how the work was made (owner, 2026-12-07)

The owner's words: "The part where it says how many agents worked
and the cost definitely shouldnt be mentioned to the client".

- **Nothing a client reads or opens states** how many agents or
  runs made it, what it cost the agency to make, or the time the
  machines took. These are operator figures.
- This joins the hidden-names rule (`LEDGER.md` 4bh): the host
  refuses such a statement in any document or screen a client
  reads; the operator's console keeps showing them.

### 4bo. Every option carries its total price (owner, 2026-12-07)

The owner's words are in
`docs/direction/2026-12-07-owner-direction-55.md`. This replaces
"prices to follow" (the outcome of `claude/p2-costs-measured`).

- **Each of the three options states its total price** for a
  month, in AED, with the total of each category beside its
  count (`LEDGER.md` 4bh). A proposal with no total is not shown
  to a client.
- **The price is five times the whole cost of every paid
  interface used to deliver exactly what the option lists**:
  the agents' own model use for each piece and for the month's
  account work, generation at the attempts the rules allow,
  finishing, viewing and reading.
- **The cost is estimated exactly, from two sources only**: what
  a real run measured, and a provider's own price table read on
  a stated day. A cost row built from these is an estimate and
  may price a client; a demonstration figure still may not. An
  estimate is replaced by observed cost as pieces are made.

### 4bp. The client is not asked what can be found (owner, 2026-12-07)

The owner's words: "for the questions asked to the client, all of
them could have been avoided if the agents really checked the
website and social media links fully. All these would have been
know already".

- **A question is never asked when its answer is on the client's
  site, its linked profiles, its maps listing or a public
  register**: the name, the licence and its authority, the
  address and numbers, the hours, the services and prices shown,
  the accounts, the languages used, who the customers are as the
  site addresses them.
- **What only the client can know is not asked as a form.** The
  agency proposes it and the client corrects it: a goal and a
  target the agency recommends, a budget that is the option
  chosen. Figures the client holds (enquiries a month, capacity)
  are asked at most as a short optional list, never as a
  condition of the proposal.
- The host refuses a question whose answer is in what was read.

### 4bq. The five questions a client is asked (owner, 2026-12-07)

The owner's words are in
`docs/direction/2026-12-07-owner-direction-56.md`. This replaces
the last point of 4bp: figures the client holds (enquiries,
capacity, reply times) are not asked.

A client is asked these five, as choices, and nothing else:

1. Prices or special offers in the campaign: yes or no.
2. Where interested people are sent: the client's WhatsApp, or
   messages kept on the platform.
3. Where to focus: the emirate of the trade licence, or the
   whole UAE.
4. Messages: the agency replies, or the client does.
5. Comments from the audience: the agency replies, or the client
   does.

Each answer is a setting the product acts on (what a piece may
state, where its call to act leads, where it is aimed, who
answers). An unanswered question takes a stated default and
holds nothing.

### 4br. The five are tick boxes (owner, 2026-12-07)

The owner's words: "And those all could be check boxes options
instead of chat questions".

- The five of 4bq are tick boxes on the client's set-up screen,
  beside "Consider Arabic for content creation" (4bm). No agent
  writes them as questions, and no questions document is made
  for a client.

### 4bs. Monthly terms, sign-up, the app's place and look (owner, 2026-12-07)

The owner's words are in
`docs/direction/2026-12-07-owner-direction-57.md`.

- **Monthly only.** A client buys one month at a time. A week
  before the month ends the client is sent a reminder by email
  asking whether to extend; nothing renews by itself.
- **Sign-up**: a mobile number and an email, proved by a code
  sent to the email.
- **An independent application** with its own name (to be
  chosen by the owner). A client of the owner's MubinFlow
  platform sees this product's insights there in a tab that
  carries the same name.
- **The design follows MubinFlow**: its colours, visuals and
  interface, taken from that repository.
- **The owner is shown the interface**: screens are sent to him,
  not described.

### 4bt. Keys for the media providers, and no test spend (owner, 2026-12-10)

- **The providers** (the lead's call on the owner's four needs):
  video, Higgsfield (Seedance 2.5 first, for stills put in
  motion), with Google's Gemini Omni Flash 1.2 for a client's own
  footage; sound, ElevenLabs (voice, music, effects); the viewer
  that watches and hears, Gemini 4 Carbon; editing, DaVinci
  Resolve Studio, deferred by the owner. Alibaba's newest video
  model is tested blind against Seedance once it is released and
  its terms are read.
- **Keys** are given by paste only, never in chat. They live in
  the personal cloud environment named after this repository.
  Google reads its key from a header the session's form cannot
  set, so two relays on the owner's Cloudflare account carry it
  (one for Places, YouTube and PageSpeed, one for Gemini); they
  store and log nothing. Each key passed one free live call.
- **Training is off** at Higgsfield and ElevenLabs, and the
  Google project is on the paid tier (owner, confirmed).
- **No test spend.** The first paid generation is a real brief
  for the example client, not a sample.

### 4bu. Apify is dropped; rivals are read through Firecrawl (owner, 2026-12-10)

- **Apify is cancelled entirely**, not kept as a fallback. The
  public figures port gets a ScrapeCreators adapter reached
  through Firecrawl (paid per call; Instagram, TikTok, Facebook,
  and X, YouTube, LinkedIn); the Apify adapter is removed when
  it lands. The app takes its own Firecrawl key by paste.
- **The Claude key waits** (owner): until the build ends, the
  agents run on the session's own access; the app's own key is
  given at launch, in the production host's secrets.

### 4bv. Editing: Blender on rented machines, by the hour (owner, 2026-12-10)

- **Pay per use, no licence** (owner). The editor is Blender,
  driven by code, on a graphics-card machine rented from RunPod
  per second and stopped after each edit; FFmpeg and the studio
  code beside it. Resolve Studio and Adobe are not bought; free
  Resolve stays in reserve for a type of film a test shows
  Blender cannot finish.
- **Every type of film** (owner): before the editor is accepted,
  one real test per type on the example client (live action,
  creator style, product, generated), judged by the viewer that
  watches and hears, and shown to the owner.
- The RunPod key is given by paste for `api.runpod.io` (the v1
  address was retired on 2026-11-15) and passed a free call.

### 4bw. The lead builds nothing; workers in sub-sessions (owner, 2026-12-10)

- **A standing rule** (owner): every task is built in a
  sub-session on Sonnet or Haiku, never in the lead's session. The
  lead plans, briefs, monitors, reviews and merges. Haiku takes
  small, closed units; Sonnet the rest.

### 4bx. Each agent masters the platforms of its step (owner, 2026-12-10)

- **The rule** (owner): for every interface the product uses, the
  agent responsible for that step masters its platform fully.
- **The lead's reading**: one shared pack per platform, held by the
  agents of that step: `blender`, `higgsfield`, `elevenlabs`,
  `gemini`, `google-data`, `scrapecreators`
  (`docs/briefs/platform-packs.md`). Each new interface gets its
  pack before it is used for a client. RunPod is run by the engine,
  not by an agent, and needs none.

### 4by. Every agent masters its job at the top of the field (owner, 2026-12-10)

- **The direction** (owner): check every agent of the app for what
  it must know to do its job as the best agency in Dubai would, and
  add all that it lacks.
- **The lead's reading**: three audits (leadership and accounts,
  creative, performance and shared packs) rank each agent's gaps
  against the strongest agencies in Dubai and the world in 2026
  (`docs/briefs/mastery-audit.md`); each gap becomes a build unit,
  built and reviewed to the pack standard, then merged.

### 4bz. Up to 15 sub-sessions, checked every 5 minutes (owner, 2026-12-10)

- **The rule** (owner): open as many sub-sessions as the work needs,
  up to 15 in parallel, and check them every 5 minutes; finish
  quickly.
- **The lead's reading**: the cloud scheduler allows nothing more
  often than hourly, so the 5-minute check runs as a timer inside the
  lead's session. It ends with that session; the next lead sets it
  again.

### 4ca. Each agent compared with a 20-year senior (owner, 2026-12-10)

- **The direction** (owner): a breakdown of every agent, its updated
  knowledge and capabilities, compared with a senior person with 20
  years in that field, so the owner can judge whether it is good
  enough.
- **The lead's reading**: workers measure, not describe: a sourced
  senior profile per role, a side-by-side table, and test cases from
  the pack's own evals answered by a fresh agent and scored against
  the rubric (`docs/briefs/assess-agents.md`). Results go to
  `docs/assessment/` (see 4cb) and to the owner.

### 4cb. The assessment may sit in the public repository (owner, 2026-12-10)

- **The rule** (owner): the agent assessment may be pushed even
  though the repository is public.
- **The lead's reading**: this covers the assessment and its
  weaknesses (`docs/assessment/`). Client names, figures and secrets
  stay out as before; other review notes keep the old rule until the
  owner widens it.

### 4cc. The minimum bar is a senior capability list (owner, 2026-12-10)

- **The direction** (owner): three files, a senior social media
  content creator, a senior SEO expert and a senior website designer,
  sent as "examples for the minimum standard required. i cant create
  for each agent but i am showing you an example". Kept as
  `docs/direction/2026-12-10-owner-direction-58.md`.
- **The lead's reading**:
  - Every agent gets a senior bar in the same shape: one line on what
    a senior owns, four headed groups, about 20 to 25 bullets, each a
    named capability with the platforms, tools or rules it uses.
  - The three files are the floor for social-media-manager,
    seo-specialist and web-developer (graphic-designer and
    cro-specialist share the website designer's design and
    conversion bullets). A bar may add bullets, never drop one.
  - The assessors write the bars as `docs/assessment/bars/<agent>.md`
    and rate each agent against every bullet. A build wave then
    closes each gap in the owning agent's pack, with an eval that
    proves it.
  - A bullet the agency's team splits across roles has one owner
    pack; the others carry a pointer. A bullet that needs a person
    in the room, such as being on camera or hosting a live, is met
    by a named route (a creator, a client face or a generated
    presenter) and the knowledge to direct it, and says so.

### 4cd. The lead writes to Higgsfield itself (owner, 2026-12-10)

- **Owner's words**: "yea reply to higgsfield yourself", answering
  the lead's question whether to ask Higgsfield to confirm its
  training and commercial-use terms in writing.
- **Done**: on 2026-12-10 the lead emailed Higgsfield support (privacy
  in copy) from the owner's mailbox, signed "MubinFlow Marketing". It
  asks two things: whether the API's "Exclude data from training"
  switch covers a non-Enterprise API account (including third-party
  models and earlier content), and whether outputs bought on a paid
  balance may be used in paid client advertising. It names no client.
- **Until they answer**: the opt-out stays on, client material is
  treated as possibly used for training, and free-plan outputs stay
  out of client ads (`skills/higgsfield/terms-and-ownership.md`).

### 4ce. Build the Gulf Arabic reader as an agent (owner, 2026-12-10)

- **Owner's words**: "for the native gulf arabic reader you have to
  build him", answering the lead's question who checks Arabic by ear.
- **Decided**: a 27th agent, the Gulf Arabic Reader (`gulf-reader`),
  in the creative group under the Creative Director. It is a second,
  separate reader of finished Arabic, never of its own text, and is
  added to those who may review Arabic in the gate. Brief:
  `docs/briefs/gulf-reader.md` (unit GR1).
- **Limit kept**: it is a model, not a native person. Launch lines and
  anything legal, religious or royal still wait for a person's release
  under the existing release rules.

### 4cf. ScrapeCreators key on the free tier (owner, 2026-12-10)

- **Owner's words**: "for the scrapecreaters give me a prompt for the
  local session to create an api key", then "i have the key for
  scrape".
- **Done**: the owner signed up on the free tier (no payment details)
  and entered the key in the secure form; it is a network secret on
  the marketing environment for `api.scrapecreators.com`, header
  `x-api-key`. A free balance check answered: 200 credits.
- **Still the owner's**: buying credits. Agents spend the free
  credits only on real work, never on trial runs.

### 4cg. The trial runs on the owner's own website, later (owner, 2026-12-10)

- **Owner's words**: "we will test on my own website later when the
  build is fully done", answering the lead's proposal of a trial
  month to get a real score per agent.
- **Decided**: no trial now. When the build is complete, the agents'
  first real work is the owner's own website, each output checked by
  a person and every correction logged per agent, which gives the
  first performance score. No client is used for it.

### 4ch. A costing agent; price is five times API cost (owner, 2026-12-10)

- **Owner's words**: "for pricing, their should be an agent
  responsible for costing, where he we will estimate the total api
  cost needed to generate the exact package offered for the client
  then multiply the price by 5 and that would be the selling price".
- **Decided**: a 28th agent, the Costing Analyst (`costing-analyst`),
  under the Operations Manager. For each package offered it lists
  every API call the package needs (models, providers, counts, sizes,
  lengths, expected retries) and prices it from the providers' stated
  rates on a dated rate card, in AED at a stated exchange rate. The
  selling price is that total times five. The Managing Director
  quotes that figure; it does not set its own margin. The standing
  price band (`standing-price-band.md`) is withdrawn.
- **Open, owner's**: whether costs that are not API calls (ad spend,
  permits, music or stock licences, printing, a person's review time)
  are billed on top at cost, and whether a package has a minimum
  price. Until answered, the quote lists them as separate lines
  marked "to be confirmed", and no minimum is applied.
- Brief: `docs/briefs/costing-analyst.md` (unit CA1), started after
  GR1 merges, because both units add an agent to the same files.
- **Owner, same day**: "so anthropic api / gemini / higgsfield /
  elevenlabs / scrapecreator / run / and any other cost should be
  included". Every paid service the agents use goes into the cost
  that is multiplied by five: Claude (Anthropic API) tokens for every
  agent's work, Gemini, Higgsfield, ElevenLabs, ScrapeCreators,
  RunPod GPU time, Firecrawl, Google APIs, the Cloudflare relays and
  hosting, and any service added later. Still open: the client's own
  ad spend and third-party licences or printing (on top at cost, or
  not), and a minimum package price.
- **Owner, same day**: "of course those need to be included",
  answering whether third-party licences and printing are added to
  the quote on top at cost. Decided: the client's ad spend, permits,
  third-party licences (music, stock, fonts, creator rights) and
  printing are separate quote lines at what they cost the agency, not
  multiplied by five. Still open: a minimum package price (none until
  the owner sets one).
- **Owner, same day**: "we use the standard services from higgsfield
  and eleven labs and such stuff. unless the client strictly request
  something that requires a license then we wont include that".
  Decided: a package is made with the agency's own services
  (Higgsfield, ElevenLabs and the like), whose cost is already in the
  API cost times five. A third-party licence line (a known song,
  stock, a paid font, creator rights) appears only when the client
  asks for something that needs one, at cost.

### 4ci. Three content packages, by frequency (owner, 2026-12-10)

- **Owner's words**: "in terms of the packages, there will be 3
  always. content twice per week / 4 times per week / daily".
- **Decided**: every client is offered the same three content
  packages: twice a week, four times a week, daily. A month counts as
  the calendar average: 9, 17 and 30 pieces. Each is priced by 4bh
  and 4ch (API cost times five, in AED), and the client sees the kind
  and count of pieces, never a model or a tool (4bh). Search and the
  other services stay priced apart (4bi).
- **Open, owner's**: what one "content" is. Until the owner says,
  the Costing Analyst uses the lead's proposal: one piece in Arabic
  and English, posted to up to three of the client's platforms, half
  short films of 15 to 30 seconds and half pictures or carousels,
  with a monthly report.

### 4cj. Paid services and commercial use (owner, 2026-12-10)

- **Owner's words**: "we dont do plans. its api usage so how come its
  not commercial usage" (ElevenLabs), then "draft whatever email you
  need to and send it".
- **Found**: ElevenLabs lists "Free / Pay as you go" as one tier and
  its terms make Free non-commercial; whether paid usage on that tier
  carries commercial rights is not stated. The Higgsfield workspace is
  on the free plan (5.5 credits on 2026-12-10); its terms give
  commercial use on Plus and Ultra only.
- **Done**: on 2026-12-10 the lead emailed ElevenLabs (the address
  its terms give for questions) from the owner's mailbox, signed
  "MubinFlow Marketing", naming no client. It asks whether
  pay-as-you-go API audio may be used commercially, including in paid
  client ads; if not, the lowest plan that allows it; and which plan
  a company under 10 people needs for Eleven Music in clients' paid
  online ads.
- **Until answered**: ElevenLabs and Higgsfield output is treated as
  not cleared for client work. No client work runs before the build
  ends (4cg), so nothing waits on it now. Upgrading a plan spends
  money and stays the owner's decision.

### 4ck. Confirm the app can serve a global brand (owner, 2026-12-10)

- **Owner's words**: "i need a confirmation that this app will be
  able to hand a client like "nike" and "starbucks" for example. this
  is the type of confirmation i need", then "cause we have added all
  the tools you asked me about earlier. so there is no reason not
  to."
- **Decided by the lead**: an enterprise readiness audit (what a
  global brand's marketing, procurement, legal, security and media
  teams require, each item Ready, Partly or Not yet) and two full
  rehearsals of the client journey on fictional global brands (a
  sportswear brand and a coffee chain), judged blind afterwards.
  Real brand names stay out of the repository. Brief:
  `docs/briefs/enterprise-readiness.md`.
- **Correction, owner, same day**: "nothing is on free plan. we are
  using api and we pay for that". The lead's "free plan" reading came
  from the website workspace seen through the read-only Higgsfield
  connector, not from the paid API account the app uses
  (api.higgsfield.ai, paid balance). The Higgsfield pack already reads
  the Terms as allowing commercial use of outputs for all users, with
  the paid API on the safe side. So Higgsfield API output is cleared
  for client work; the training opt-out question to Higgsfield stays
  open. ElevenLabs is paid pay-as-you-go API use; its written answer
  on commercial rights is awaited (4cj) and is not expected to block.

### 4cl. No minimum price; one content piece is one post (owner, 2026-12-10)

- **Owner's words**: "no minimum package price. content is any post
  no matter what it is."
- **Meaning**: the selling price is the cost sheet x 5 (4ch) with no
  floor. A package of 9, 17 or 30 pieces (4ci) is 9, 17 or 30
  posts; a picture, a carousel, a story or a film each counts as one
  post. The Costing Analyst costs each client's actual mix of post
  types, so a film-heavy plan prices higher than a picture-heavy
  one. Brief: `docs/briefs/costing-analyst.md`.

### 4cm. "Big clients" means quality of work (owner, 2026-12-10)

- **Owner's words**: "when i am saying we should be able to handle
  big clients. my main concern is the quality of work."
- **Meaning**: the test for 4ck is whether the work reaches the
  level a global brand accepts from its lead agency. Contracts,
  insurance and the like stay listed in the readiness audit but are
  not the measure. The judges of the two rehearsals score the work
  only (brief: `docs/briefs/enterprise-readiness.md`, units EJ1 to
  EJ4), and the per-agent confirmation round continues.
- **Then, same day**: "so we should be able to generate content
  better than what they have now". The bar is the work a global
  brand in the category publishes in the Gulf today: ours must be
  better, not level. The judges score against that benchmark.
- **Then, same day**: "and i am not talking about the influencers
  used in their content. i am talking about the production quality.
  so lets say we generated the footage with AI, we should be able to
  easily match their quality". The measure is production quality of
  AI-generated footage against what the category ships. Brief:
  `docs/briefs/production-quality.md` (PQ1, no spend; it ends with a
  paid test plan for the owner to approve).
- **Limit stated to the owner**: pictures and films are judged as
  specs until real generation is run on the owner's website (4cg);
  their finished quality is not yet proved.

### 4cn. The first real test is on www.mubinflow.ae (owner, 2026-12-10)

- **Owner's words**: "no we wont generate content for sports wear. we
  will test on my website www.mubinflow.ae".
- **Meaning**: no paid generation for fictional brands. The paid
  footage test planned in `docs/assessment/production/test-plan.md`
  is not run; the first real generation, and the proof of production
  quality (4cm), is content for the owner's own website and brand,
  www.mubinflow.ae, once the build is done (4cg). The lead does not
  read or change the site before then.

### 4co. Merge what is green without asking (owner, 2026-12-10)

- **Owner's words**: "merge whatever is green and ready without asking
  me".
- **Meaning**: the lead merges every reviewed worker branch whose
  checks pass into the integration branch, and the integration pull
  request into `main` once its checks pass, without asking first.

### 4cp. 25 reference accounts set the minimum standard (owner, 2026-12-10)

- **Owner's words**: "these are references for the work which should
  be the minimum standard for us" (25 Instagram accounts: sportswear,
  tech, cars, coffee, food, real estate, law, jewellery, fitness,
  venues, travel, designers and an agency), "they need to be checked
  fully. not general browsing so that you understand what type of
  capabilities i am expecting from the app".
- **Decided by the lead**: each account is studied in full (data via
  ScrapeCreators, pieces watched via the Gemini viewer, within stated
  caps) in `docs/benchmarks/`. These are public reference accounts,
  not clients, so the study names them; it links rather than copies
  their work. The result becomes the app's minimum standard and feeds
  the taste pack and the judges. Brief: `docs/briefs/benchmarks.md`.

### 4cq. Launch gate: generate any media in the 25 accounts (owner, 2026-12-10)

- **Owner's words**: "basically we wont launch until you can confirm
  that we are able to generate any media included in these pages. and
  of course when there is no real human in the ad, we can always
  generate an AI character to replace that gap. clients are aware of
  that".
- **Meaning**: launch waits until the lead confirms the app can
  generate every kind of media in the 4cp accounts. People in a piece
  are judged as AI characters, which clients accept. The benchmark
  study names the gaps; confirmation needs real test generations.

### 4cr. Every piece, every aspect (owner, 2026-12-10)

- **Owner's words**: "they have to check every aspect of every content
  including the music, voice over used, captions, effects,
  transitions. literally everything".
- **Meaning**: the benchmark study opens every pulled post and reel
  one by one and records each aspect per piece; nothing is sampled.
  The units get 180 minutes in place of 90.

### 4cs. Other agencies' fees are not a measure (owner, 2026-12-10)

- **Owner's words**: "i dont care what these people pay for other
  agencies. its not important info at all".
- **Meaning**: no unit, judge or pack compares our price with what
  brands pay other agencies, or treats a low price as a risk or a
  weakness. Price follows 4ch and 4cl only. Judges score the work.

### 4ct. The benchmark results are kept for good (owner, 2026-12-10)

- **Owner's words**: "the report that comes back from these agents now
  is extremely important and need to be saved permenantly. i wont pay
  again for such thing".
- **Meaning**: every paid result of the study (each Gemini answer in
  full, the trimmed account data, the cost log, and the reports) is
  committed under `docs/benchmarks/`, pushed after each account, and
  merged into `main`. Media files are not stored; their links are.

### 4cu. Gemini prepay topped up USD 20 (owner, 2026-12-10)

- **Owner's words**: "added 20 usd", after the lead recommended USD 20
  to finish viewing the benchmark pieces when the prepaid balance ran
  out.
- **Use**: finish the 4cr viewing pass; each unit keeps its USD 5 cap.

### 4cv. The 25 accounts do not cover every field (owner, 2026-12-10)

- **Owner's words**: "i havent included all types of business for the
  instagram links cause its extremely tiring. but that doesnt mean
  that these are covering all fields we need".
- **Decided by the lead**: the lead picks further public reference
  accounts for the fields the 25 miss and studies them the same way
  (4cp, 4cr, 4ct). Fields: clinics and aesthetics, beauty and
  perfume, fashion retail, hotels and hospitality, fine dining and
  cafés, schools and training, banks and fintech, telecom, e-commerce
  and supermarkets, home and interiors, events, B2B and industry,
  government and semi-government services. Needs more ScrapeCreators
  credits: the owner's decision.

### 4cw. No credit pack; a local session gathers more (owner, 2026-12-10)

- **Owner's words**: "no thats a lot. give me a prompt for the local
  session to help you with that" (on the USD 47 ScrapeCreators pack).
- **Meaning**: no ScrapeCreators purchase. The owner runs a session on
  their own computer that studies the 4cv fields the same way and
  pushes its results to `claude/bm-local`; the lead reviews and merges.

### 4cx. No native Arabic speaker (owner, 2026-12-10)

- **Owner's words**: "there wont be a native speaker. fine a
  solution".
- **Meaning**: no step may wait for a native reader or listener. The
  lead's solution, the attested-usage check
  (`docs/briefs/arabic-proof.md`): two blind reads by different model
  families (the gulf-reader and Gemini), a back-translation, and every
  dialect word, idiom, slogan and call to action found in real Gulf
  use (two dated public sources) or replaced by one that is. When the
  reads disagree, the plainer Modern Standard line wins. Voice is
  transcribed and judged by Gemini against the script. Nothing tells
  a client a native speaker checked the work.

### 4cy. Proof by two or three posts (owner, 2026-12-10)

- **Owner's words**: "360 USD for testing??? why, we will create only
  2-3 posts to test".
- **Meaning**: the 19-test plan is replaced. The launch gate is two
  or three posts chosen to cover the most gaps at once; the lead
  picks them and caps the spend near USD 50 in all.
- **Owner's words, after**: "and still not now. you didnt give me any
  confirmation till now".
- **Meaning**: no test generation now. First the lead confirms, on
  paper and with free reads only, how each kind of media in the study
  will be made (`docs/briefs/gap-routes.md`); the owner then says
  when the two or three posts are made.

### 4cz. Build what is missing (owner, 2026-12-10)

- **Owner's words**: "i need the confirmation first that the app is
  capable of generating any type of media from all those pages we
  checled" and "if you cant confirm we simply cant launch. you need
  to build whatever is missing".
- **Meaning**: launch waits on a confirmation for every kind of media
  in the study. Where no route exists (`docs/benchmarks/routes/`),
  the lead briefs units that build one (pipelines, compositing,
  trained references, tools), not a narrower promise. Paid proof
  runs still need the owner's word (4cy).

### 4da. Master AI film, as the best do (owner, 2026-12-10)

- **Owner's words**: "and for consistency. i asked you to make sure
  the agent is mastering the generations skills needed. if there are
  people who are doing full movies with AI. then our agent should be
  able to do so".
- **Meaning**: the generation-specialist and the film chain must know
  and use the methods today's best AI filmmakers use to hold
  characters, products and places across a whole film, and the
  pipeline must carry them. Product fidelity starts from the client's
  own pictures (owner: "if a client has his product on his website
  then thats the real product"). Brief: `docs/briefs/ai-film.md`.

### 4db. Only the best model for each kind of media (owner, 2026-12-10)

- **Owner's words**: "we dont use cheap models. and accordingly you
  need to know the best model / tool for every type of media".
- **Meaning**: no cheap-model drafts or ladders. For every kind of
  media the agents name the single best model or tool today, on
  viewed evidence and public comparisons, and use it. The choice is
  dated and re-checked. Brief: `docs/briefs/best-tools.md`.

### 4dc. No 4K unless the client asks (owner, 2026-12-10)

- **Owner's words**: "and we will never generate 4k media unless
  clearly requested from the client".
- **Meaning**: the default output is the platform's delivery size
  (for example 1080x1920 for Reels); 4K is made or upscaled to only
  when the client's brief asks for it in writing. "Best model" (4db)
  is about the model, not the resolution.
- **Owner, 2026-12-11**: "we have to reach the best of each social
  media requirement, so we avoid compression." 4K uploaded to most
  networks is compressed back down, so it is wasted money. Every
  piece is made at the best upload specification of the network it
  goes to (packages/delivery-profiles), no lower and no higher. 4K
  only when the client asks for it in writing for a network that
  keeps it, which in practice means YouTube; LinkedIn compresses.
  Costing prices 4K only in that case.

### 4dd. A massive upgrade from the courses (owner, 2026-12-10)

- **Owner's words**: "i have collected as much as i can online to
  help you. honestly i am expecting a massive upgrade and you need to
  add as well on the top of what i shared in the similar strategy to
  fulfil every gap".
- **Meaning**: every gap the owner's courses show is filled, and the
  agents go further by the same method (current primary sources,
  senior practitioner standard) until no gap is left in any area.
  The material itself stays out of the repository; only paraphrased
  methods enter the packs. Brief: `docs/briefs/course-upgrade.md`.

### 4de. Estimate from published prices; 90% pass first time (owner, 2026-12-10)

- **Owner's words**: "it doesnt take a real try to actually
  estimate. the price per song exist online for every model and tool
  you will use. and for us we have to pass in the first generation in
  90% of the cases. thats why unless you confirm the agents are built
  perfectly for the task then we wont generate anything".
- **Meaning**: cost sheets use each provider's published unit price
  (per image, second, song, minute, token), not trial runs. The plan
  assumes nine in ten generations are accepted first time, so a
  generation line carries at most 1 / 0.9 (about 1.11) of its unit
  cost, not 1.5 or 2.0. First-time pass is a quality target the
  agents must be built to meet; nothing is generated until the
  agents are confirmed ready for the task (with 4cy and 4cz).

### 4df. One piece of content for every platform (owner, 2026-12-10)

- **Owner's words**: "we wont generate separate content for the
  client on different platforms. the size could be different yea but
  the content is the same".
- **Meaning**: a post is made once and published on each platform in
  that platform's size (for example 9:16, 4:5, 1:1, 16:9). Resizing is
  reframing, cropping or extending the same piece, not a new
  generation or a new idea per platform. Copy stays the same message;
  only what a platform forces changes (length limits, hashtags,
  links). Cost sheets count one generation per piece, plus the
  resizes at their own unit price.

### 4dg. Build it in our code; a licence is no excuse (owner, 2026-12-10)

- **Owner's words**: "dont give me excuses about commercial usage. if
  someonething doesnt have it, then you check its code and build an
  alterantive for us that can do the same exact thing. and all those
  have to be in the code, not just a skill for you here".
- **Meaning**: every capability the agents rely on exists in our own
  code (packages), not only as pack text. Where a public tool does a
  job we need, we build our own version that does the same job,
  written by us from its documented behaviour, with no code copied.
  Brief: `docs/briefs/build-in-code.md`.

### 4dh. Learn from Higgsfield and use its tools (owner, 2026-12-10)

- **Owner's words**: "this video for example is really a good
  standard" (a public Higgsfield sample) and "the whole website has
  many useful stuff to be honest. even tools and editing stuff. we
  need to use them if needed."
- **Meaning**: Higgsfield's best public samples set the quality bar
  for film, animation, motion graphics and pictures. Its tools and
  editing features (for example cut-out, enlargement, reframe, stems,
  voice change, editing room) are candidates for our pipeline: where
  one does a job best, we call it from our own code through an
  adapter in `packages/media-gen`, so the capability is still in our
  code (4dg). Brief: `docs/briefs/higgsfield-samples.md`.

### 4di. Build and study first, proofs later (owner, 2026-12-10)

- **Owner's words**: "no you need to finish the build and the
  higgsfield study. what i have in mind is totally a different
  standard."
- **Meaning**: no proof pieces are asked for now. The lead finishes
  the code build rounds and the Higgsfield study (4dh), then wires
  the chosen tools, before any proof is proposed again. The owner's
  bar is far above anything shown so far; the Higgsfield samples
  are the floor, not the target.

### 4dj. More parallel sub-sessions (owner, 2026-12-10)

- **Owner's words**: "I think you need more parallel sub sessions to
  speed up the work"
- **Meaning**: the cap of 15 parallel sub-sessions (4bz) rises to 30.
  The lead keeps up to 30 workers busy on non-overlapping units while
  work remains, with the same 5-minute check.

### 4dk. Prompts are a method, not a library (owner, 2026-12-11)

- **Owner's words**: "When it comes to prompts. I believe its not about
  copy and paste blindly, you should basically generalize the concept
  so that it works with whatever media created needed. So basically
  you need to reverse engineer the process"
- **Meaning**: the samples, recipes and cookbook are evidence, not
  templates. From them we derive the method: why each move works, as
  rules that hold for any piece. A prompt is then built from the brief
  through that method, for any media type and any model, including a
  kind of piece no sample shows. The recipes become worked examples of
  the method. The code builds prompts from a structured spec through
  one shared grammar, with a thin layer per model family, and can take
  any reference piece apart into the same spec.

### 4dl. Go direct to the makers; keys from the owner (owner, 2026-12-11)

- **Owner's words**: "Fine give me a prompt for the local session to
  generate all those api's key"
- **Meaning**: the owner approves going direct to the makers where
  Higgsfield's public API stops: OpenAI, Google, BytePlus, Topaz,
  Sync and ElevenLabs, plus Higgsfield's own API and a Claude API
  key for live evals (`MARKETING_CLAUDE_API_KEY`). The owner creates
  the accounts and keys from a local session; keys go only into the
  environment's secret forms, never into chat or the repository.

### 4dm. 10 out of 10 on Higgsfield mastery (owner, 2026-12-11)

- **Owner's words**: "We have to reach 10/10 on them all except
  proven mastery since it depends on the previous ones"
- **Meaning**: knowing the tools, knowing why they work, and being
  able to use them from our system must each reach 10 of 10; proven
  mastery follows from those once proofs are allowed.

### 4dn. Far more parallel work now (owner, 2026-12-11)

- **Owner's words**: "And we are being very slow. I said we need many
  sub sessions running in parallel"
- **Meaning**: the lead fills the 30 slots (4dj) at once with
  non-overlapping units instead of rounds of six.

### 4do. Topaz dropped; fal.ai studied as one key for many (owner, 2026-12-11)

- **Owner's words**: "Topaz is useless i tried it before ignore it
  Btw what about fal.ai ? Would it get your more access with the
  api?"
- **Meaning**: no Topaz adapter, key or study. Upscaling and frame
  rate come from routes on fal.ai, Higgsfield or the makers. The lead
  maps fal.ai's current catalogue against the gaps in Higgsfield's
  public API (unit FA1 in `docs/briefs/round-10.md`) before
  recommending whether a fal.ai key replaces any direct key.

### 4dp. Study the repositories the owner sent (owner, 2026-12-11)

- **Owner's words**: "check all these", with nineteen GitHub links:
  Seedance and GPT Image prompt collections and skills, film and
  montage tools, fal.ai studios and picture workflows.
- **Meaning**: each repository is read, its licence noted and its
  method compared with our pack; the verdict is adopt, adapt or skip.
  Nothing is installed or run from them and no code or prompt is
  copied (units RP1 to RP6 in `docs/briefs/round-12.md`).

### 4dq. Words as strong as the media (owner, 2026-12-11)

- **Owner's words**: "Also i think in parallel you need to make sure
  that not only the media creation is perfect. A big part is
  actually the content copyrighting, stories, hook and such stuff.
  You need to build this gap perfectly as well."
- **Meaning**: copywriting, story and hooks get the same programme
  as Higgsfield (4dm), run in parallel with it: study the best
  primary sources, measure the copywriter, creative director and
  social media manager with blind answers and independently written
  questions, score strictly, then close every gap and make the packs
  agree. Units WS, WB, WQ and WC in `docs/briefs/round-16.md`.

### 4dr. Work the way a real agency works (owner, 2026-12-11)

- **Owner's words**: "You have to build their workflow the same way a
  real human marketing agency would operate. So create whatever
  environment is needed for them to actually do so."
- **Meaning**: the agents run the rituals and flow of a real agency,
  not only documents and sign-offs: internal meetings (kick-off,
  ideas session, creative review, weekly work-in-progress, retro), a
  quick question to a colleague (consult, round 19), client amend
  rounds, traffic and capacity, and a standing rhythm per client.
  The lead builds the environment for this in our own code (4dg).
  Study and units in `docs/briefs/round-20.md`.

### 4ds. Our own web reader, in place of Firecrawl (owner, 2026-12-11)

- **Owner's words**: "Reverse engineer firecrawl. Find a way to build
  something in the code that let the agent browse. Check github or any
  source to build this feature"
- **Meaning**: we build a reader of our own that does what we used
  Firecrawl for: read any public page (rendered when it needs a
  browser) into clean text, map a site, crawl a few pages, and read
  PDFs. It uses the browser we already ship (`playwright-core`) and
  open libraries under permissive licences. Firecrawl's own code is
  AGPL: we study its public documents and API shape only and copy no
  code. Search stays with the agents' built-in web search; a search
  engine of our own would need a paid search API (an owner decision).
  Brief `docs/briefs/round-22.md`.
- **Owner, same day**: "We dont need to copy firecrawl, we need
  something stronger that actually captures websites not just by
  text, it should include visuals. There are many stuff already
  similar to this on github which could help you in the build"
- **Meaning**: the reader also captures what a page looks like:
  full-page and screen pictures at desktop and phone sizes, the page
  cut into its sections with a picture and the words of each, the
  look of the brand (colours, fonts, logo, buttons, spacing) as
  tokens, the images it uses, a short scroll recording, and an
  optional description by a vision model. Open-source projects on
  GitHub are studied for method; only permissively licensed libraries
  are used, as dependencies; no code is copied. Brief
  `docs/briefs/round-25.md`.

### 4dt. Agents learn over time (owner, 2026-12-11)

- **Owner's words**: "Also our agents should develop with time. So
  mistakes are not repeated and knowledge is growing. A loop is
  needed for sure"
- **Meaning**: a learning loop in our own code. Every return in
  review, client amend, failed check and retro finding can become a
  short written lesson. A named role approves it before it counts.
  Approved lessons are put in front of the right agent at the start
  of each matching task. A repeated mistake is counted and sent up.
  Lessons that hold across clients are collected for the lead to
  turn into pack changes, which go through the normal checks and
  tests, so the packs grow. One client's lessons never reach another
  client or the public repository. Brief `docs/briefs/round-27.md`.

### 4du. Product name and home (owner, 2026-12-11)

- **Owner's words**: "Btw the app will be \"mubinflow - marketing\"
  And it will on the same website of \"www.mubinflow.ae\" as an app
  extension"
- **Meaning**: the product is named "MubinFlow - Marketing" (written
  with the brand's own capitals; Arabic "مبين فلو - التسويق" [AU]).
  It is not a separate website: it runs on www.mubinflow.ae as an
  extension of the main MubinFlow app, at the path `/marketing`, and
  will share the main app's sign-in and accounts once it is linked
  (`docs/link/mubinflow.md`). Until then the path is set by one
  setting, so the app also runs on its own for testing. Brief
  `docs/briefs/round-28.md`.
- **Owner, same day**: "MubinFlow - Marketing This way": the name is
  confirmed with these capitals.

### 4dv. Standalone services and two new agents (owner, 2026-12-11)

- **Owner's words**: "And in terms of the web developer we have, he
  need also to master website designs models including webgl, gsap,
  three.js,,,etc. and it will definitely get the help from the team
  when it comes to media generation related to the website he is
  building for a client. Regarding pricing, its the same concept (x5)
  And about the logo designer, he also need every skill related to
  that task, and it can work with all file formats required and common
  in the business standard. Also we will add another agent for company
  profile creation and media and business kits needed for any
  business. Since we already build alot knowledge already, adding on
  the top of it to add such services would make it easier. And so
  single agent works on his own. Everyone is part of the team but the
  reporting and approvals differ as per the service requested. For the
  website, the agent will communicate with the client for an access to
  the host so that the agent will upload and his website and do the
  full set up, the same way you build websites for me and host them
  after i give you access"
- **Meaning**:
  - The web developer masters creative web: WebGL, Three.js, GSAP,
    shaders, scroll and 3D scenes, with performance, accessibility and
    reduced-motion rules. The team makes the site's media for it
    (generation specialist, motion, copy, Arabic).
  - A new **logo designer** agent: the whole identity craft, Arabic
    and English marks, and every standard file format (vector, print,
    screen, favicon and app icon, colour spaces), with guidelines.
  - A new **company profile and business kit** agent: company
    profiles, stationery, cards, email signatures, decks, brochures
    and the kits a business needs, built on the existing brand kit.
  - Website, logo and company profile can each be bought on their
    own. One agent leads each service, the team helps, and each
    service has its own reporting and approval route; a client who
    buys a logo does not go through a full marketing strategy.
  - Price is API cost times five (4ch), for these services too.
  - For a website the agent asks the client for access to the host
    through the app's secure form (never chat or email), uploads and
    sets the site up fully, staging first, live only after the
    client's approval, then tells the client to change or remove the
    access.
  - Built on the knowledge we already have. Studies in
    `docs/briefs/round-29.md`, builds after.

### 4dw. Award-level websites from a short brief (owner, 2026-12-11)

- **Owner's words**: "Our website builder should be easily able to
  generate any website like these:" (twenty sites: Lando Norris,
  Igloo Inc., Messenger by abeto, Lusion, Active Theory, Zentry, Apple
  AirPods Pro, Stripe, Linear, Raycast, Vercel, Shopify Editions,
  Dropbox Brand Guidelines, Stripe Press, Monument by SERIOUS.BUSINESS,
  Cartier, Locomotive, Unseen Studio, OFF+BRAND., Rive) "Apart from
  that, he should have the ability to go even further when it comes
  to 3d websites and animated content. The client will select the
  colors and tell us briefly what he wants and the agent will do the
  whole thing. Payment will be taken in advance once the client
  shares the inquiry so that can estimate the cost. Integrations with
  shopify and typical stuff that clients might ask about should be
  available too"
- **Meaning**:
  - The web developer reaches the craft level of those sites and goes
    further in 3D and animation. "Like these" means the same level of
    technique and finish, never a copy of their design, code, assets
    or brand: each client site is original.
  - The twenty sites are studied for technique (stack, scenes,
    motion, sections, speed) with our own capture tools; pictures
    taken for study are never committed.
  - The client picks colours and writes a short brief; the agent and
    the team do the rest, from design to live site.
  - Inquiry, then an automatic estimate (API cost times five, 4ch),
    then the client pays in full before work starts. Work beyond the
    estimate goes through a change order.
  - Integrations clients ask for are ready: Shopify first, then UAE
    payment gateways and buy-now-pay-later, WhatsApp, booking, CRM,
    email lists, analytics and pixels, maps, chat, content systems.
    Keys come from the client through the secure form.
  - Brief `docs/briefs/round-30.md`.

### 4dx. No GSAP; open tools of the same quality (owner, 2026-12-11)

- **Owner's words**: "Find an alternative with similar quality i dont
  mind"
- **Meaning**: GSAP stays out of our product (its licence is not an
  open one and bars tools that compete with Webflow). The default
  motion stack is open source: Motion (timelines, springs, scroll),
  anime.js 4 (timelines, scroll, SVG morph), Lenis (smooth scroll),
  Three.js with React Three Fiber and drei (3D), Theatre.js core (3D
  sequencing), native CSS scroll-driven animations and View
  Transitions, and our own Arabic-safe text splitter. Each GSAP
  effect gets a named open equivalent in the web developer's pack. A
  client site that already uses GSAP keeps it under the client's own
  licence.

### 4dy. Client pays hosting and domain; we set it up (owner, 2026-12-11)

- **Owner's words**: "Yea the client will pay and give us the access.
  It could be tasjeel.ae or godaddy or whatever service he bought the
  domain for. Our job is to fix the settings for him and run the
  website perfectly from the first shot"
- **Meaning**: the client buys and pays for the domain, hosting and
  provider services (payment gateway, Shopify) in the client's own
  name, directly with the provider; we charge only for our work (4ch)
  and never add the times-five on provider fees. The client gives us
  access through the secure form, at whichever registrar or host they
  use (for example tasjeel.ae or GoDaddy). Our agent does the setup
  there: DNS records and, where needed, nameservers, SSL, redirects,
  email records kept working, with every record copied first and each
  change approved by the client owner. Ownership, contacts, transfer
  and the domain's authorisation code are never touched. The site
  must work fully at the first launch: the pre-launch checks
  (staging, speed, links, forms, payments in test mode, mail, SSL,
  Arabic and right-to-left, phones) must all pass before go-live.

### 4dz. Names of the three services (owner, 2026-12-11)

- **Owner's words**: "Yea the service names are fine"
- **Meaning**: the services are shown in the app as "Website Design &
  Build" (تصميم وبناء المواقع), "Logo & Brand Identity" (الشعار
  والهوية البصرية) and "Company Profile & Business Kit" (ملف الشركة
  وأدوات الأعمال). The Arabic names go through the attested-usage
  check (4cx) before launch.

### 4ea. No cancellations; one free revision (owner, 2026-12-11)

- **Owner's words**: "There is no cancellations. He gets one revision
  free that has to have clear feedback that is workable, not a full
  rework"
- **Meaning**: for the three standalone services (4dz), payment in
  advance is final: no cancellation and no refund of work in
  progress. The terms say so plainly, and the client accepts them
  before paying. The price includes one revision round. Its feedback
  must be clear and workable: specific points on the delivered work,
  within the signed brief. The account manager checks it before the
  round starts and asks the client to clarify any vague point. A full
  rework, a new direction or a change to the brief is not a revision:
  it is quoted as a change order (API cost times five, 4ch) and paid
  before work starts. The rounds meter sells one round on these
  services. Where a law gives the client a right, the law prevails
  `[judgment]`; no claim of legal compliance is made.
- **Owner, same day**: "There is nothing called we cant deliver.
  Literally no excuse at all"
- **Meaning**: delivery is guaranteed; failure to deliver is not an
  outcome the product allows. Every service route is built with no
  dead end: each step has a second maker or route when the first
  fails (route table, 4db), a blocked task is escalated to the
  operator within the day instead of waiting, a missing client input
  is chased by the account manager with a dated reminder, and the
  hot list and rounds meter flag any job at risk before its date.
  No agent may close a paid job as undeliverable; only the operator
  can act on a stuck job, and the job stays open until delivered.

### 4eb. Right first time; weak quality forbidden (owner, 2026-12-11)

- **Owner's words**: "Weak quality is strictly forbidden. We are
  building things perfectly to avoid any api cost wastage. We do
  stuff perfectly from the first shot. You need to make sure that is
  in the code. We cant tolerate loses so make sure you are building
  things that way. This applies to every service we do"
- **Meaning**: for every service, the code makes the first paid call
  the right one. No paid call runs until its spec is complete and
  confirmed (brief, colours, words, sizes, rights), every free check
  has passed (rules, prompt lint, locks, preflight, ceilings) and
  the best route is chosen (4db). A cheap paid draft is not the
  answer (4db); free checks, plans and stills from our own tools
  are. Before delivery the quality reviewer scores the work against
  the brief, and weak work never reaches the client. Any paid call
  whose output is not used is recorded as waste with its cause; a
  second paid attempt needs a named cause and fix, and the cause
  becomes a lesson (4dt) so it is not repeated. The first-shot rate
  and the waste are shown to the operator. The tests prove it.

### 4ec. A glance at linked social pages is allowed (owner, 2026-12-11)

- **Owner's words**: "We dont need access to actually check the
  client social media pages initially. Who said its not allowed?",
  then "Thats a general check not insights. The same way any person
  would press that link"
- **Meaning**: an agent may open a client's or prospect's public
  social profile page that the business itself links (from its site
  or brief) once, the way a person presses the link, even where the
  platform's robots file turns automated readers away. It is a
  general look: what the page shows to a visitor, no crawling, no
  following further links, no collection of posts or figures, no
  log-in, and a sign-in wall is recorded, not worked around. Figures
  and post data still come through `public_read` (4bu) or the
  client's own connection. The robots rule still binds every other
  automated read.

### 4ed. A business card library by category (owner, 2026-12-11)

- **Owner**: "You can use this for inspiration and build a library
  for the business cards design:
  https://www.designrush.com/best-designs/print/business-cards They
  have them per category of business which is useful"
- **Meaning**: the business kit designer gets a library of business
  card design patterns, grouped by business category, drawn from
  that gallery and other open sources as inspiration. The library
  records techniques (layout, type, colour, finish, stock, Arabic
  and English handling) in our own words, with a link to where each
  was seen; it never copies a design, keeps no downloaded images in
  the repository, and names no designer's work as ours. The site is
  read as a person browses it: allowed paths only, one request a
  second, no log-in, no forms.

### 4ee. Brochure templates as a second inspiration source (owner, 2026-12-11)

- **Owner**: shared the Envato Elements brochure templates gallery
  (elements.envato.com/graphic-templates/brochure) as "Another useful
  source for inspiration".
- **Meaning**: as 4ed, for brochures and company profiles: patterns
  in our own words with links, no copying, no downloads kept. The
  site sits behind a bot challenge that even its robots file
  answers with; agents do not solve or work around it. A worker
  tries one ordinary browser load; if the challenge stays, the
  source is recorded as not readable by agents and the library is
  built from open sources (printers' guides, open galleries,
  Envato's own public articles), with no dead end.

### 4ef. More inspiration sources for profiles (owner, 2026-12-11)

- **Owner**: "Alternatives:" Behance project search for company
  profile design, Magnific vectors for company profile design, the
  BrandPacks list of InDesign company profile templates, and
  Dribbble search for company profile.
- **Meaning**: sources for the brochure and profile library (4ee),
  under the same rules: patterns in our own words with links, no
  copying, no downloads kept, the real browser at one request a
  second, robots rules obeyed. Checked 2026-12-11: Behance and
  Magnific allow those paths; BrandPacks is open; Dribbble's robots
  file disallows `/search/`, so its search is not read and only its
  allowed pages (tags, single shots) are used.

### 4eg. No Claude API key until the build is finished (owner, 2026-12-11)

- **Owner**: "Leave claude api key. We didnt finish building still"
- **Meaning**: no live pilot run with the real agents for now. Case
  studies keep using a stand-in walk; the key question returns when
  the build is finished.

### 4eh. Build what we need instead of paying for others (owner, 2026-12-11)

- **Owner**: "No need for envato elements. From now on we build what
  we need instead of paying for others. Thats why there is something
  called reverse engineering"
- **Meaning**: no template or asset subscriptions. Where a paid
  product gives us something we can make ourselves at the same or
  better quality (templates, layouts, file writers, checkers,
  scrapers of open pages), we study how it works and build our own.
  Reverse engineering here means learning the technique, the file
  format and the method, then writing our own: never copying a
  protected design, code or text, never working around a block, a
  sign-in or a licence key. Paid model calls we cannot build (image,
  video, voice generation) stay paid under 4db and 4eb.

### 4ei. Our own app is client zero (owner, 2026-12-11)

- **Owner**: "What about the app design interface? Actually it would
  be the first actual test for our service"
- **Meaning**: the agency designs the MubinFlow - Marketing app
  interface through its own workflow, as for a client: assessment,
  creative direction, design system, screens, build, quality review.
  The audit and its weaknesses stay out of the public repository;
  the owner approves the new look before it ships, since it is what
  the public sees under the brand.

### 4ej. The owner is the first real client (owner, 2026-12-11)

- **Owner**: "So once you are done with the build. Actually i am
  gonna act as a client, and i am expecting mubinflow - marketing to
  build itself. The main logo is already on the other repo."
- **Meaning**: when the build is finished, the owner signs up and
  goes through our own onboarding as a client, and the agency
  designs and builds the MubinFlow - Marketing app interface (4ei)
  through its own workflow. The parent brand comes from the
  MubinFlow repository (`docs/brand/logo/final`): the MubinFlow
  wordmark, ink and paper colours; the brand accent is not chosen
  yet and is the owner's choice as the client. Until then, the
  client-zero audit only prepares; nothing is redesigned outside the
  workflow.

### 4ek. Client zero tests the design service end to end (owner, 2026-12-11)

- **Owner**: "So basically we will test the app capabilities in
  designing the website by actually asking it do design MubinFlow -
  Marketing app. It already knows the logo, the color palette and the
  font. Also you can tell it about the fields we require. And then we
  will be able to see what type of design, visuals, animation, and
  details its creating"
- **Meaning**: the lead prepares the client's hand-over (requirements
  screen by screen with every field and action, brief answers, brand
  files) without any design direction, so the agency's own design,
  visuals, motion and detail can be judged on their merit. The
  earlier client-zero audit's direction is not given to the agency.

### 4ef correction (lead, 2026-12-11)

- Behance's robots file shuts out named AI crawlers, Claude's among
  them, though it allows plain search paths to others; the 4ef note
  read only the general rule. Agents do not read Behance. Envato
  and Magnific answer agents with a security block; DesignRush too.
  Visual galleries reach the libraries only through what the owner
  browses and shares as a person.

### 4el. The minimum standard for websites (owner, 2026-12-11)

- **Owner**: shared six galleries of 3D and award-level websites
  (awwwards.com/websites/3d, peachweb.io, dribbble.com/tags/
  3d-website, webflow.com/made-in-webflow/3d animation,
  landing.love/categories/3d-website, refs.gallery/category/3d) and
  said: "This is the minimum standard"
- **Meaning**: every website and app interface we make, our own
  included (4ei), is judged against the level of the work in those
  galleries; below it, the quality reviewer returns the work (4eb).
  The galleries are studied for technique only, under the robots and
  no-copy rules (4ed); a gallery closed to agents is studied through
  what the owner shares.

### 4em. Client zero waits for a real web developer (owner, 2026-12-11)

- **Owner**: "no dont bring the client zero design forward. You
  basically didnt build him properly still. I would say he is 5%
  built at best case rating after watching those samples"
- **Meaning**: the client-zero design (4ei to 4ek) is not started
  early. The web developer agent is rated by the owner at about 5% of
  the 4el standard; building it to that standard comes first: the
  design library and runtime blocks (round 36) and the rounds that
  follow. Client zero starts only once the build is done.

### 4en. Mastery for the web developer and logo designer (owner, 2026-12-11)

- **Owner**: "I am expecting perfection and mastery. Not just a
  beginner agent." The web developer must design any website at the
  level of the 4el references and master 3D animation, UI/UX, visuals,
  fonts, motion graphics, Three.js, WebGPU and HTML, plus: conversion
  UX; type scales, grids and 8-point spacing; accessibility and speed
  budgets (LCP under 2.5 s, INP under 200 ms); scroll choreography;
  interactive 3D and custom components; design systems and tokens;
  browser QA and visual checks; design rules and critique rubrics;
  typography, composition and colour theory. "The same applies to the
  logo designer." Search GitHub for skills and tools; where a licence
  forbids use, learn the technique and build our own.
- **Meaning**: each of the two agents gets a skill matrix with a
  measured proof per skill; an agent counts as built only when every
  skill has passed its proof against the 4el references and the
  owner has seen the proof work. Tools under MIT, ISC, BSD or
  Apache-2.0 are used; others are studied and rebuilt (4eh). 4dx
  stands for GSAP unless its licence allows our use.

### 4eo. Stronger than Lovable, Figma and Wix combined (owner, 2026-12-11)

- **Owner**: "The web developer service for us should be stronger and
  more capable than "lovable" "figma" and "wix" combined. Apart from
  all the other stuff i mentioned. Thats the bar"
- **Meaning**: on top of 4el and 4en, the web service is measured
  against what those three products give a business together: a
  working full-stack site or app from a brief (Lovable); design
  files, components, prototypes and a hand-off a designer can edit
  (Figma); hosting, a client-editable site, shop, bookings, forms
  and search basics run without a developer (Wix). Each becomes rows
  in the skill matrix with a proof; the agency's work must beat each
  product's best output on the same brief, judged side by side.
- **Owner, correction**: "No i dont want full softwares. The
  expectation is websites only"
- **Meaning, corrected**: the service makes websites, not apps or
  full software. From Lovable it takes only what serves a website
  (a working site from a brief, its forms); from Figma, design files,
  prototypes and hand-off; from Wix, hosting, client editing, shop,
  bookings and forms on a website. No accounts, databases of users or
  app back ends beyond what a website needs.

### 4ep. GSAP stays out (owner, 2026-12-11)

- **Owner**: "Keep gsap out"
- **Meaning**: 4dx stands after the licence review: GSAP is free but
  not open source, under terms its owner can change and with a bar on
  competing builders. Motion and Lenis (MIT) are the default; a site
  that uses GSAP is rebuilt on open tools.

### 4eq. A logo test for the case-study client (owner, 2026-12-11)

- **Owner**: "Once merged. Show me an example of a logo generated by
  our agent for "adams world" 3 different styles"
- **Meaning**: once the logo designer's tools (VK1) and craft pack
  (LC1) are merged, the logo designer runs on the case-study client
  and makes three routes in different styles; the owner sees them.
  Output stays outside the repository with the other case-study work.

### 4er. No people in the loop (owner, 2026-12-11)

- **Owner**: "There is no human involvement since the app is fully
  automated. Find a solution for that"
- **Meaning**: the paid judge panel and the paid stranger test are
  dropped. Every check that waited for a person becomes an automated
  check, run by the system on every job:
  - **Arabic, by machine**: the real page or mark is rendered with its
    real fonts and read back by OCR; the words read back must match
    the source. Shaping is checked glyph by glyph (no missing glyph,
    joins right, direction right, digits as chosen).
  - **Arabic, by a reader panel**: three blind model readers (the
    Arabic editor, the Gulf reader and a back-translation reader)
    read every word apart; all three must pass. A disagreement goes
    back for a rewrite, at most twice, then the piece is refused.
  - **Risky Arabic is avoided, not escalated**: legal, religious,
    royal, national and health wording is never published on the
    machine's say-so; the system rewrites to avoid it or leaves it out
    and tells the client.
  - **A stranger, by machine**: the mark is shown once, with no brief,
    to several blind model viewers, at full size, at 16 to 32 px and
    blurred; they must read the name and place the sector. A model
    given only the short guide must place the mark right 3 times in 3.
- **Honesty (4cx stands)**: nothing says a native speaker or a person
  checked it. What the client sees says "checked by automated readers".
- **Scores**: the website standard's Arabic line and the logo sheet's
  Arabic line can reach full marks when every automated check passes.
- **Live model calls** (the reader panel, the blind viewers) wait for
  the key under 4eg; they are built and tested on recorded answers
  now. The machine checks (OCR, shaping, small sizes) run now.

### 4es. Fable makes the client work (owner, 2026-12-11)

- **Owner**: "It should be fable" (asked which model made the Adam's
  World logos; Sonnet had run the logo designer in every test round).
- **Meaning**: the agents that make a client's work (logos, sites,
  copy, every agent pack doing a client job) run on Fable, in the
  product (already its default, `host-prod` config) and in every
  case-study or client-zero test. Build workers that write code and
  packs stay on Sonnet (4bd). The Adam's World logo is re-run on
  Fable in three styles.

### 4et. Find out what is wrong; study the references (owner, 2026-12-11)

- **Owner**: every agent tested is far below the standard; the
  knowledge was built badly or is used badly; the references shared
  were walked through, not studied for why they are good and why
  they sell. "You gotta check what's wrong." Then: "you have to
  always find a way ... Such process need to be automated"; the
  owner takes no screenshots.
- **Meaning**: the references are captured by our own browser
  (`packages/web-capture`) and studied by eye, piece by piece, into
  a studied library in the taste pack (round 50). Studies run on
  Fable (lead call: judging design is the work being fixed). Sites
  that shut out AI agents (Behance, Envato, DesignRush, Magnific,
  Dribbble search, Instagram behind sign-in) are not read by any
  route; the same work is studied where its makers publish it and
  their robots file allows us. The creative packs are rewritten
  around the studied work, with fewer rules.

### 4eu. Built right first; tests only confirm (owner, 2026-12-11)

- **Owner**: "We don't do trial and error. ... It has to be built
  perfectly. Testing is a matter of confirmation, not for us just
  to know, oh, what did we miss?" No paid test until the lead
  confirms the build is complete.
- **Meaning**: the lead finds what is missing by review, not by
  paid runs: each agent is checked against what a top agency person
  does, step by step, and against the studied library; the gaps are
  built. Creative work is accepted when its output stands beside the
  references, not when its tests pass. Runs that cost nothing (our
  own renders, in-session Fable work) are part of that review. Paid
  model or media runs wait until the lead can show, per agent, that
  every row of its standard is built.

### 4ev. No test until the build is done (owner, 2026-12-11)

- **Owner**: "No test run until the build is fully done." And: "you
  added now from github only logo and website related stuff. I am
  sure there are many other useful stuff you can use and find." Also
  again: use parallel sub-sessions.
- **Meaning**: the question of a capped live test is closed: no paid
  or live run of any kind before the lead confirms the whole build
  (4eg, 4eu stand). Open-source work found on GitHub is adopted
  across every agent group, not only logos and websites: ads,
  measurement, SEO, email, print, motion, video, social, copy, CRM
  and the agents' methods. Code is taken only under MIT, ISC, BSD or
  Apache-2.0; other licences give ideas only. The lead keeps
  scanning and briefs what helps, many units at once.

### 4ew. Fable only for visual work (owner, 2026-12-11)

- **Owner**: "Exactly. Fable just for rendering." (On the lead's
  proposal to keep Fable for the visual agents and the reference
  studies, and move the rest to Sonnet.)
- **Meaning**: Fable runs only where pictures are made, studied or
  judged: the reference studies, the visual agents' work and
  rewrites (logo, website, graphic, business kit, social, motion),
  the quality reviewer's look at rendered work, and client visual
  output. Every other build or pack unit runs on Sonnet. A Fable
  unit costs about six to ten times a Sonnet one.

### 4ex. A tough test for every agent (owner, 2026-12-11)

- **Owner**: "I need similar tough tests to the code of every agent,
  otherwise you cant confirm they are good enough." (After the lead
  read the film editor against a cinema-style trailer cut from
  generated clips and found gaps.)
- **Meaning**: every agent gets a stretch test: flagship jobs at the
  top of its trade, each with hard limits and a trap, scored on the
  0 to 3 ladder. Writing the tests and a free in-session read of each
  pack against them is review under 4eu; the gaps found are built
  before any paid or scored run (4ev, 4eg stand). Clients in the
  tests are invented; no third-party franchise or character is used.
- **Owner, after**: "Its not about the characters. Its about the
  standards and capabilities." The test bar is the world's top tier
  for each trade (for the film editor, a major studio's cinema
  trailer); the franchise named was the measure, not the subject.

### 4ey. Add whatever the target needs (owner, 2026-12-11)

- **Owner**: "Add whatever is needed to reach my target." (On the
  lead's finding that no agent plans a film as a producer and director
  of photography would: camera and lens language, coverage, takes,
  deliverables.)
- **Meaning**: the lead adds agents, packs and tools wherever the bar
  of 4ex needs them, without asking again; spending, sign-ups and
  public brand changes stay the owner's. First: a Producer-Director
  agent (`film-producer`) who owns the `production-plan` for every
  media piece; the graphic designer reviews it for still pieces.

### 4ez. Prove the social workflow in code first (owner, 2026-12-11)

- **Owner**: "I really need to understand the capabilities using tests
  you do for the logic and the code itself first. I don't want to be
  generating content now." And: "Even this part, I think you didn't
  audit it enough."
- **The workflow the code must run, for a social package client**:
  1. Read the client's website in full, not a skim: every product,
     what is in stock and what is not, offers, social links, colours.
     Write a full client profile, as from a company profile.
  2. Choose competitors in the same line of business (for a baby
     furniture shop: beds and furniture, not toys), in the UAE: the
     top five with verified Instagram pages. Instagram is the main
     comparison source.
  3. Study each competitor's Instagram in depth: every post, every
     video watched, content type and quality, what they do.
  4. Study the client's own Instagram the same way: what was made,
     what is good, faults, gaps, repetition, dullness.
  5. A visual report of both, in detail.
  6. The bar: what we make must beat both the client's existing
     content and every competitor's, for every content type
     (visuals, transitions, voices, effects, animation). Equal or
     less fails.
  7. Plan the chosen package (twice a week, four a week, daily): the
     mix of videos, motion graphics, carousels and pictures, and the
     cover and hook of each post and reel.
  8. Script each piece in detail.
  9. Specify the media to generate with our tools (Higgsfield, fal,
     ElevenLabs): shots, angles, takes, including the extra takes
     an edit needs (a 30 s film is not six 5 s clips).
  10. Cost it from that specification; the price comes from the
      costing (4cl).
  11. The client pays; then previews are shown.
  12. Revisions: every piece gets one minor revision (a change, such
      as a female voice for a male one). A full rework is allowed
      once, for at most 25% of the package's pieces; any more is not
      included.
- **Meaning**: no content generation (paid or not) until this chain
  runs in code end to end and is tested at each step. The lead audits
  each step against the code and reports what is built, what is only
  knowledge and what is missing, then builds the missing parts.
  Client names stay out of the repository; the test case is a
  stand-in.

### 4fa. Download studied posts; a report per piece (owner, 2026-12-11)

- **Owner**: "find something from GitHub, reverse engineer it, and
  then do it", "for every content he reached, there should be a
  report for that exact content that he watched ... what effects
  were used? What sound was used? ... with a reference", "we need to
  download them, because if we don't download them, then it's
  impossible to actually compare", "We have to be extremely planned
  about how we do stuff."
- **Meaning**: the posts of the client and of each rival are
  downloaded and kept, outside git, so that every generated piece is
  later compared side by side with the exact pieces it has to beat.
  Each piece is watched once and gets its own report: the reference
  (account, post address, date, file fingerprint, stills at
  timecodes), what it is, shot by shot structure, effects, sound
  (track, voice, effects, loudness), text on screen, hook, cover,
  caption, results, what works, what is weak and the direction to
  beat it. Reports are kept by file fingerprint, so nothing is
  watched twice. Planning comes from the reports, before anything
  is generated.
- **Lead calls**: the downloader is our own code, written after
  studying Instaloader (MIT licence; credited); GPL downloaders are
  not copied. It reads public profiles signed out, paced, and backs
  off when asked; it uses no log-in, no made-up accounts and no
  workaround of a sign-in wall or block. A wall is recorded, and
  the paid data service (owner decision later) is the fallback. The
  client's own posts come through the client's own connection. Files
  are used for study and comparison only, never republished.
  Instagram's terms restrict automated collection; this is the
  owner's call, made here. The live route stays off until the build
  is done (4ev).
- **Supersedes**: 4ec and 4ed where they keep Instagram posts out of
  automated reading, for this study only.
- **Owner, 2026-12-11**: "We dont have to download all the content.
  The last 30 posts / reels are enough." The study of each account
  (the client's and each rival's) covers its 30 most recent posts by
  date, reels included; pinned posts older than those 30 are left
  out. This replaces "every post" in 4ez steps 3 and 4 and in 4fa.

### 4fb. An exam for the content agent (owner, 2026-12-11)

- **Owner**: gave a sample exam for "the agent responsible about
  content", in four equal parts: platform mechanics and algorithms,
  copywriting and hook psychology, analytics and reporting, and
  community, crisis and local rules. Two sample questions per part.
- **Meaning**: the social-media-manager sits the exam, with the
  copywriter and community-manager packs it hands work to. The
  owner's sample questions and the full exam are held out: kept in
  the lead's private notes, never pushed, never copied into a pack.
  Packs are taught the topics, not the answers. The exam is answered
  by a session set up as the agent (its agent.md and pack) and
  marked by a separate reader against a marking key, each part 25
  per cent. A baseline run comes first, then the gaps are built,
  then a final run on questions the builders never saw (4eu, 4ev).
  "Local rules" are taught as what the published rules say, with
  sources, routed to `compliance`; no claim of compliance (4er).

### 4fc. A senior screening exam for every role (owner, 2026-12-11)

- **Owner**: gave a second sample exam, for the SEO agent, in four
  weighted parts (technical SEO and crawling 30, on-page and search
  intent 25, off-page and links 20, analytics, Search Console and AI
  search 25), then: "I seriously want tough exams that usually are
  requested in screening of top senior level grades in the relative
  roles we have."
- **Meaning**: 4fb is extended to every agent. Each role gets an exam
  at the level of a senior screening at a top firm in that trade, in
  weighted parts, with a marking key and sources. The owner's samples
  are used as written for the content and SEO agents; for the other
  roles the writer sets the parts and weights. Exams are held out as
  in 4fb, sat by a session set up as the agent and marked by a
  separate reader. Pass: no part below 2.0 mean, exam mean at least
  2.5 on the 0 to 3 ladder.

### 4fd. Exams as a hiring panel for a top senior (owner, 2026-12-11)

- **Owner**: gave a third sample exam, for the website builder (15
  questions in four sections, each with "what to look for"), then:
  think as someone hiring these agents at a very high salary, for a
  top senior who can handle any task in the role; the tests must be
  deep and thorough because they show where the gaps are; "it goes
  much bigger than that."
- **Meaning**: each exam in 4fc has three rounds: a written screen of
  at least 50 questions (60 for the content agent), each with what a
  top answer must contain; 2 or 3 practical tasks where the agent
  produces the real work and the output is measured; and panel
  follow-ups that push 5 answers further. The owner's web questions
  are used as written in the web-developer exam. Held out and marked
  as in 4fb and 4fc.

### 4fe. Fix the cause of a wrong answer, not the answer (owner, 2026-12-11)

- **Owner**: every agent gets its own exam for its role. The point is
  not to note the mistakes and feed in the correct replies; reverse
  engineer what led the agent to that reply and fix that. The agent
  may hold the knowledge and not reach it; may lack the knowledge;
  or may lack the reasoning and be repeating memorised answers. Each
  is a different fix, so the cause of every miss must be known.
- **Meaning**: the marker diagnoses every answer below 3 before any
  fix is written, by these tests in order. Wrong in the pack: the
  pack states something false; correct the source. Not in the pack:
  a knowledge gap; build the knowledge. In the pack but the sitting's
  record shows the file was not opened, or opened and passed over: an
  access gap; fix the route (index, triggers, file names, the
  agent's own lookup steps), not the content; confirmed when the
  agent answers right once pointed to the file. Read and still
  wrong, or right on a question and wrong on its twin (same
  principle, new surface): a reasoning gap; teach the method, the
  decision rule and why it holds, with practice on varied cases.
  Misread or ignored the question: an instruction gap in the
  protocol. Exam answers are never copied into a pack. The final run
  uses questions the agent has not seen, so a fix that only taught
  the answer fails it.

### 4ff. Up to 15 sub-sessions; exams rewritten (owner, 2026-12-11)

- **Owner**: "Assign sub session with sonnet model for the taks. Dont
  do them here. You are a reviewers and planner." Then: "Fine create
  the exams. And you can always open up to 15 sub sessions with
  sonnet. We wanna finish quickly"
- **Meaning**: the lead builds nothing; every task goes to a Sonnet
  sub-session, up to 15 at once (supersedes 4bz's count). The held-out
  exams lost with the previous account are rewritten to 4fb to 4fe in
  a private repository of the owner's, never in this one; the
  previous papers are added if recovered after that account resets.

### 4fg. The toughest possible exam (owner, 2026-12-11)

- **Owner**: "Its not about my questions. I need the toughest possible
  exam."
- **Meaning**: the owner's samples are a floor. Each exam is written
  for the hardest screen a principal in the trade would face at the
  best firm in the world: traps the candidate must spot unprompted,
  conflicting evidence, worked numbers where the shortcut is wrong,
  edge and failure cases, second-order effects, under-specified
  briefs, and twins. Marking is severe (3 only for work a world-class
  head of the craft signs unedited). Every item that a strong
  generalist could answer in full is hardened before use, and an
  independent hardness review checks each exam before the baseline.

### 4fh. Exams in stages, sat on Sonnet (owner, 2026-12-11)

- **Owner**: "Fine we do the exams in stages. Start first phase on
  the current exams you have", then "All agents will do the test on
  Sonnet."
- **Meaning**: the baseline is run in phases. Each group of exams
  is sat as soon as it has passed the independent hardness review
  and is merged in the private exams repository; phase 1 is the
  film group (film-producer, film-editor, generation-specialist).
  Every candidate is Sonnet set up as the agent (its agent.md and
  packs), not the production model named in agent.md; results are
  read as Sonnet with that pack. Markers are separate Sonnet
  readers. Each of the written screen, the practical and the panel
  passes on its own by the 4fc rule; rounds are never averaged, and
  part weights stay inside the written screen. Answers and marks
  stay in the private exams repository, never in this one.

### 4fi. Exam results saved for the owner's analysis (owner, 2026-12-11)

- **Owner**: "for every exam now that comes with its reply, you save
  it somewhere in the repo, so that next week I will do the deep
  analysis of why we got those results. I don't want you to be
  involved in that [...] save all the results from these exams in
  the handover, and they should be organized really well."
- **Means**: each hand-in is saved as it arrives, one folder per
  agent, in the private repo `mubinflow-exams` under `results/`:
  paper as sat, answers, sitting notes, hand-in message, marking
  key, hardness review, sources and the session transcript, with a
  README of known issues (owner follow-up: "You don't have to miss
  any single detail"). HANDOVER.md carries the
  index: group, agent, status, count answered, time handed in. The
  answers stay private (LEDGER 4fh): this repository is public, and
  publishing answers would expose the held-out questions. The lead
  does not mark or analyse; the cause analysis is the owner's.

### 4fj. Next week: fix, two more exams, then a go-live gate (owner, 2026-12-11)

- **Owner**: "for next week, we will fix these issues first, all of
  those, and then we will create also the second set of exam that's
  gonna be really tough, pure technical [...] technical questions
  that are not based on a taste of someone as much as it's the
  standard of what is the best exercise to do." Examples given: the
  film editor chooses which generation model fits a case; plans a
  two-minute Hollywood-style trailer (how many takes, which angles);
  a client asks for a 3D animated restaurant website with smooth food
  motion, and the agent gives the procedure.
- "a third test [...] should be about who to check with [...] if
  this happened, who you're gonna check with, who you need an
  approval with, what if the other agent reply in this way, who is
  your line manager [...] this is purely about linking them", so the
  agents work like a real human agency.
- "only when these are all fixed and done, I will proceed with
  actually generating content for a test. Before I get a
  confirmation on all those, there's no point of generating any
  tests from any model, whether it was audio, video, or editing
  [...] It will be just a waste of money."
- **Means**:
  1. Fix every gap the baseline exam found (exam 1), cause by cause
     (4fe), before anything else.
  2. Exam 2: technical, standards-based, very hard, for all 31
     agents. Each key cites the standard, specification or
     documented best practice it rests on; no item rests on taste.
  3. Exam 3: the organisation. Escalation, approvals, line manager,
     hand-offs, what to do when another agent answers a given way;
     keyed to `org/org.json`, `org/artifacts.json` and the release
     policy.
  4. Gate: no paid generation (image, video, audio, voice, editing)
     for a test or a client until all three exams pass and their
     gaps are closed, and the owner confirms.


### 4fk. Markers find the causes; fixes built in parallel (owner, 2026-12-13)

- **Owner**: asked to mark exam 1 with Sonnet markers first (the
  lead's recommendation), then: "Ya proceed with sonnet sub sessions
  and analyze every issue caused wrong answers and plan the solutions
  and builds accordingly in parallel sub sessions".
- **Means**: replaces the last sentence of 4fi (the lead does not
  mark or analyse). Sonnet marker sub-sessions mark every exam 1
  answer 0 to 3 against its key, after correcting the keys where
  `_facts-verified.md` found a fact wrong, and give the 4fe cause of
  every answer below 3 with its evidence. Marks and causes stay in
  the private `mubinflow-exams` repository (4fh). Planning sessions
  group the causes into fix units by cause, never by single answer;
  parallel Sonnet sub-sessions build the fixes in this repository,
  up to 15 at once (4ff). No exam question or answer is copied into
  a pack or a public brief: briefs name the topic and the cause, not
  the item (4fe). The arabic-editor and gulf-reader keys are marked
  by the 4cx and 4er route (no native speaker, no person in the
  loop); their dialect marks are flagged as less certain. The owner
  can read every mark and cause in the private repository.

### 4fl. Use the installed skills and plugins without asking (owner, 2026-12-13)

- **Owner**: "Run skills and plugins that would [help] you always
  automatically. We have plenty".
- **Means**: the lead and every worker use the installed skills and
  plugins that fit the task, every time, without asking first
  (CLAUDE.md lead step 2 made standing). Each brief names the skills
  its worker should load. A skill whose engine would send private
  material to an outside service, or that spends money or contacts
  people, is used for its method only; its engine is not run (4fj,
  CLAUDE.md "The owner"). Applied first on 13 December: context
  degradation and reasoning-trace patterns in the cause analysis; the
  evaluation skill's self-grading check (the lead audits a sample of
  every marker's marks); test-first skill writing for every pack fix.

### 4fm. Ten sub-sessions at once; the app soon (owner, 2026-12-13)

- **Owner**: "You can have up to 10 parallel sub sessions. We need to
  have the app ready as soon as possible".
- **Means**: at most 10 sub-sessions run at once (replaces the 15 of
  4ff and 4fk). Speed comes first: work that does not depend on
  another unit runs in parallel instead of in sequence. Exams 2 and 3
  are written now, alongside the exam 1 fixes, by writers who never
  see the packs or the fixes; the order of sitting is unchanged
  (4fj): exam 2 is sat after exam 1's gaps are closed, then exam 3,
  then the gate.

### 4fn. Opus writes exams 2 and 3; up to 20 sessions (owner, 2026-12-13)

- **Owner**: "Exam 2 and 3 will be written by Opus, and the agents
  that will do the test, they will do it with Sonnet. [...] So the
  questions will be tougher, and Sonnet will have to develop a lot
  to actually solve them." And: "when I say we need to finish
  quickly, I mean you open more parallel sessions. I didn't say you
  activate the speed mode, because that burns tokens for nothing. So
  have more sessions in parallel, even up to 20".
- **Means**: exams 2 and 3 are written by Opus sub-sessions; the
  candidates sit on Sonnet 5.5, the model the agents run on (4bd).
  Each paper is checked by a Sonnet reader with no packs: an item it
  answers well is hardened. The writers first started on Sonnet were
  stopped before they had pushed anything and restarted on Opus. Up
  to 20 sub-sessions run at once (replaces the 10 of 4fm). Finishing
  quickly means more sessions in parallel, never the fast output
  mode: no session uses it. All other work stays on Sonnet 5.5 (4bd).
  Papers and keys stay in the private repository (4fh).

### 4fo. Report only when it is fully done (owner, 2026-12-13)

- **Owner**: "you don't have to keep on writing a lot of messages
  here with me. [...] Just make sure it's done. Update me when it's
  fully done. I don't need partial updates because also you're
  burning a lot of tokens in the messages."
- **Means**: the lead works through the plan (4fj) without progress
  messages to the owner: exam 1 gaps closed, exams 2 and 3 written,
  sat, marked and their gaps closed. The owner hears at the end, or
  earlier only for a decision that is theirs (CLAUDE.md "The owner")
  or a blocker only they can clear. The 5-minute worker checks go on,
  silently. Progress is kept in `HANDOVER.md`.

### 4fp. Exam 2 waits for every exam 1 fix, merged (owner, 2026-12-13)

- **Owner**: "Dont start exam 2 unless all issues related to exam 1
  are fixed and merged."
- **Means**: no agent sits exam 2 until every exam 1 issue is closed:
  all fix units of both waves, and the fixes for the gaps the exam 1
  practical and panel find, are merged into `main`, and the exam 1
  re-sit on new questions passes (4fd). Read as the sitting, not the
  writing: the Opus writers keep writing the papers now, because
  they never see the packs or the fixes (4fm, 4fn). Exam 3 follows
  exam 2 as before (4fj).

### 4fq. UAE only (owner, 2026-12-13)

- **Owner**: "We can about UAE only. Ignore any other country"
- **Means**: the agency serves UAE businesses marketing in the UAE.
  No pack, agent, exam or check holds or tests another country's law,
  calendar, regulator, market, platform rule or dialect (Saudi
  Arabia, Oman, Qatar, Kuwait, Bahrain or the GCC as a whole). UAE
  residents of every nationality stay as audiences. Work aimed at
  another country is outside scope: the agent says so and passes it
  to the account manager, who tells the client. The `gcc-markets`
  pack is retired; Gulf-wide content in other packs is cut to the
  UAE. Exam items that turn on another country are rewritten or
  dropped; in exam 1 marks they count as exam faults.

### 4fr. Keep the sessions, cut the waste; Haiku where simple (owner)

- **Owner**: reducing sessions is not the answer; the work must not take
  longer. "If there are stuff that are really simple, you can even use
  Haiku. I don't mind. I mean, for me, you know better."
- **Lead's rule**: model per task by difficulty. Haiku for mechanical
  work (greps, renames, merges of checked branches, link and format
  fixes, re-running checks); Sonnet for pack and code work; Opus for
  exam writers (4fn) only. One fresh session per task; units sized to
  about an hour so context stays small; lead checks read only what
  they need.

### 4fs. Exam 2 on another account; the app's shape (owner, 2026-12-13)

- **Owner**: before exam 2 starts, tell the owner. The lead prepares a
  full handover in the repository and a prompt to paste, and another
  account runs exam 2 and its fixes, then exam 3 and its fixes.
- **Then visuals**: once exam 3 is fixed, the agency's own web
  developer agent designs the app's layout, visuals and controls, as a
  test of that agent. It must look advanced (animation, 3D), and in
  time follow the MubinFlow website theme.
- **Owner side**: a dashboard of clients, invoices and every figure
  an owner needs.
- **Prospect side**: from the website a prospect enters a chat with
  one agent, not a drag-and-drop form. The agent asks for each
  document, footage and image it needs, checks uploads are good enough
  to make content from, and asks every question, because after payment
  there is no back-and-forth.
- **Client side**: after paying a month in advance (Stripe), the
  client signs in by email with a one-time code and sees insights,
  engagement, the calendar and every scheduled piece. A piece goes for
  preview at least three days before it is due; the client has 48
  hours and one revision; the second preview is final. A final "no"
  takes the piece off the schedule, with no refund.
- **Proof**: the owner's other products will be clients of the
  agency, to judge it; the owner will also sign up as a normal client
  to test the journey and payment.

### 4ft. Silence approves; email code only (owner, 2026-12-13)

- **Owner**: silence on a preview counts as approval. Client sign-in
  is the email address and a one-time code sent to it; no password.
- **Lead's call, inside 4fs's "at least three days"**: the first
  preview goes out at least five days before the piece is due; the
  client has 48 hours; a revision comes back within 24 hours; the
  client has 24 hours on the final preview. No reply at either step
  is approval, and the piece goes out as it stands.
- **To change**: the app's sign-in sends a link today; it must send a
  one-time code instead.

### 4fu. One intake, exact costing at the proposal (owner, 2026-12-13)

- **Owner**: the intake chat is the only chance to ask. The agent
  judges from the client's business which documents, footage, images
  and answers it needs, and collects all of it before it closes; it
  never comes back for something forgotten.
- At the end of the chat the agent says it will prepare three
  packages and shows progress while it does. Only then is the costing
  done, and it must be right: money is taken in advance, so an
  under-cost is a straight loss.
- Cost every API the package will use (language, image, video, voice
  and editing models, whichever supplier), plus the API cost of the
  intake chat itself, then multiply by 5. Pick the model by task and
  the supplier by the lower price for the same model.
- The generating agents must know each model's strengths and best use,
  because a shot is rarely made twice: in about 90% of cases there is
  no revision, and the margin depends on the first attempt.
- **Lead's reading (technical)**: the cost sheet counts the paid
  attempts per step the funding rule allows, and the one free
  revision, as cost, because both can happen; prices are read from
  the supplier on the day and dated; a quote carries the date its
  prices were read.

### 4fv. Order of work: agents first, the app after (owner, 2026-12-13)

- **Owner**: the app is not built out or launched until the agents
  are proven good enough to run the best marketing agency in the UAE:
  exams 1, 2 and 3 passed with their gaps closed. Only then come the
  app features of 4fs, 4ft and 4fu and the visuals; the owner calls
  those the easy part. The handover states this order.

### 4fw. The exams move to the owner's other account (owner, 2026-12-13)

- **Owner**: the exam 1 re-sit, exams 2 and 3 and their fixes run on
  the owner's other account. Once the open work here is merged, the
  lead writes a handover detailed enough that the new session asks
  the owner nothing already answered, tells the owner, and gives one
  prompt to paste.

### 4fx. Costing from the production plan, not a test (owner, 2026-12-13)

- **Owner**: exact costing is a structure, not a test spend. The
  intake asks everything the cost depends on: platforms, sizes, the
  kind of content (motion graphics, a story with generated characters,
  and so on). Each piece is then broken into every call it needs: a
  30-second reel is not 30 seconds x the price per second but, for
  example, four or five angles, stills for the cover, a still then
  animated. Every call is priced and summed, then x 5. Spending money
  to test before this structure is right buys content no one uses.
- **Lead's reading (technical)**: the cost sheet is the production and
  generation plan priced call by call: model, supplier, unit,
  quantity from the request's own settings (seconds, resolution,
  image count, the token cap set on each language call), unit price
  read that day, plus the paid attempts per step and the one free
  revision the funding rule reserves. Every figure is then an upper
  bound the agency controls. The measured run of 4fu is dropped.

### 4fy. The intake agent leads clients who are not marketers (owner, 13 Dec)

- **Owner**: most clients are not marketing experts. Asked "motion
  graphics, carousels or static pictures?", many will not answer
  usefully. The agency's expertise fills the gap: the agent suggests,
  and the three packages are tailored to what is best for the
  client, unless the client clearly asked for something specific. The
  intake agent must be extremely smart at drawing out the inquiry.
- **Lead's reading (technical)**: the intake asks about the business,
  its goals, customers, offer and budget comfort in plain words. It
  never needs the client to know marketing formats. It derives
  platforms, formats, sizes and the mix itself, says what it chose
  and why in one plain line, and lets the client correct it. A
  client's explicit request wins over the agent's choice. "I don't
  know" is a normal answer: the agent gives the recommended choice,
  never a re-ask in jargon. The plan the agent chose is what is
  costed (4fx). The exams test this: a vague or wrong answer from the
  client must lead to a sound package, not a stall.

### 4fz. Real-world work: shoots and other services (owner, 13 Dec)

- **Owner**: the intake asks whether the client needs real footage
  and photos (of the venue, the products) and whether they already
  have them. If not, the agency offers to shoot; otherwise it makes
  the content with AI, from what the client already has (website,
  menu, existing photos). A shoot is added to the quotation:
  - Dubai, one 2-hour session, video and photos of a venue such as a
    restaurant: AED 2,000.
  - Products needing a studio set-up and lighting, such as jewellery:
    AED 4,000 for 20 items with photos, plus a 360-degree video of 5
    of them.
  - Charged as stated on top of the package, not x 5 (owner's answer,
    13 December; pass-throughs at cost).
- **Owner**: "I cannot keep on mentioning case by case": the agency
  must think as a real marketing agency would for every such case. For
  a service with no set price, read the usual Dubai market rate for it
  and add it to the quotation on the spot. The company is automated:
  no decision waits for the owner.
- **Lead's reading (technical)**:
  - The intake always settles the media source for each piece: the
    client's own (checked for quality and the client's right to use
    it), AI-made from the client's material, or a shoot. A client who
    does not know gets the agent's recommendation (4fy).
  - A field-work card holds the real-world services and their
    prices: the two above from the owner; every other one priced from
    the Dubai market (at least three current UAE sources, dated, the
    higher end taken), charged as stated, never x 5.
  - The cases a real agency would cover, each a line on the quotation
    when the plan needs it: extra hours or sessions, a second
    location, travel outside Dubai, product count beyond the set,
    models or presenters, voice-over artists, a food or prop stylist,
    drone filming, location or filming permits, music or stock
    licences, printing, influencer fees and ad spend (the last two
    paid through at cost, as now).
  - Shoots are booked before the first piece that needs them, so the
    preview dates of 4ft still hold. The one free revision never
    includes a reshoot; a reshoot is a change order, paid first.

### 4ga. UGC: a creator network inside the app (owner, 13 Dec)

- **Owner**: user-generated content needs real people reviewing the
  product on camera. The app gets a sign-up for content creators:
  their social accounts, their prices for every option (a 30-second
  review reel, a story only, and so on), age, nationality, availability,
  postal address (the client ships the product to them) and IBAN.
  Followers and average engagement are read from their profiles. This
  builds a creator database.
- **Owner**: a client who ticks UGC chooses by groups: follower bands
  (1,000-5,000, 5,000-10,000, 10,000-20,000, 20,000-50,000,
  50,000-100,000 and up), nationality and other criteria; the price
  shown changes with the band. The client picks how many reviews,
  pays, and the chosen creators' addresses and availability go to
  the client, automatically.
- **Owner**: the agency's margin on the creator's own price: under
  AED 500, double (margin 100%); 500-1,000, 50%; 1,000-5,000, 20%;
  over 5,000, 10%. Answer at the lines (13 December): the margin in
  AED never falls below the most the tier below earns, so the
  client's price always rises with the creator's:
  - under 500: margin = the creator's price;
  - 500 to 2,500: margin AED 500;
  - 2,500 to 5,000: margin 20%;
  - 5,000 to 10,000: margin AED 1,000;
  - over 10,000: margin 10%.
  Creator payouts are pass-throughs; the margin is the agency's fee.
  Not x 5.
- **Owner** (13 December): nationality stays a filter, as well as
  language.
- **Lead's reading (technical)**, for the build after the gate (4fv):
  - Creators confirm they are 18 or over. Language and dialect,
    audience country and gender are filters too.
  - Followers and engagement come from the platforms' own creator
    APIs with the creator's sign-in, never scraping, refreshed before
    each job; bands are computed, not self-declared.
  - IBAN, address and identity are stored encrypted and shown only
    where needed. A creator accepts each job before the client gets
    the address; if none accepts in time, the next best match is
    offered.
  - The client pays first (4fs); payouts as in 4gb (no advance,
    paid after posting and the agent's check).
  - Creator prices include whether the client may use the clip in
    paid ads, and for how long; that is a separate price line.
  - Each creator gives the UAE advertiser permit they hold
    (mandatory, 4gb); posts carry the advertising label. Neither is a
    claim that anything is compliant.

### 4gb. UGC: services, the chat, deadlines and payouts (owner, 13 Dec)

- **Owner**: the client may sell a service (a clinic, say), not a
  product: then nothing is shipped; the creator books a visit. Client
  and creator agree the date and how it will go in a chat inside the
  app that the agency monitors and keeps (owner's answer: in-app chat
  only; phone numbers and emails are not exchanged).
- **Owner**: a creator who does not respond within 3 working days:
  the client is refunded in full; the creator gets a first warning; a
  second time, a ban from working with the agency. (This full refund
  is the one exception to the no-refund rule.)
- **Owner**: the UAE advertiser permit is uploaded at sign-up; no
  sign-up without it.
- **Owner** (answer, 13 December): no advance to the creator. The
  agency holds the client's money. The job goes to several matching
  creators in the chosen group; the first to accept gets it. Once the
  content is done and posted, an agent verifies it, then the creator
  is paid. Creators sign up for clips of up to one minute (not a
  fixed 30 seconds).
- **Owner**: the agency sends every creator a standard UGC brief
  (dress, make-up where it fits, set-up, how to shoot), written by
  the agency as the expert.
- **Lead's reading (technical)**, for the build after the gate:
  - The chat hides phone numbers, emails and links typed in it, and
    every clock below runs on it.
  - Clocks, in UAE working days: the creator accepts and proposes a
    date within 3 (else refund, warning, ban as above); a shipped
    product is confirmed received with a tracking number, and the
    shoot clock starts on receipt; the creator delivers within 5 of
    the visit or receipt; a client who goes silent for 3 when asked
    for a date loses the slot, with no refund.
  - The agent checks the clip against the brief and the order. One
    reshoot if it fails; a second failure goes to the next creator at
    no cost to the client, and the first creator gets a warning.
  - A late cancellation by the creator counts as a warning; by the
    client, the job is paid as booked.
  - The standard brief covers: up to 60 seconds, vertical 9:16,
    1080 x 1920 or better, clean audio, daylight or soft light,
    tidy plain background, no other brands in frame, a hook in the
    first 3 seconds, the product or service shown in real use, the
    agreed language and dialect, no claims the client has not
    approved, no copyrighted music (the agency adds it), no children
    or third parties without their written consent, captions not
    burned in, the raw file delivered too.
  - Health and medical clients state they hold any advertising
    approval their regulator requires before a creator is booked;
    the clip makes no medical claim the client has not approved.
  - The permit's number and expiry are stored; an expired permit
    suspends the creator until renewed.
  - Clients rate each creator after the job; ratings rank the offer
    order next time.

### 4gc. Photographers and videographers sign up too (owner, 13 Dec)

- **Owner**: the platform is fully automated, so photographers and
  videographers sign up like UGC creators. An agent asks them every
  question needed for the agency to know their prices for any client
  request. Each uploads sample photos and videos by category; clients
  see that work on the platform, choose the shooter they like, and
  the same procedure as UGC follows (4ga, 4gb).
- **Owner** (answer, 13 December): the agency's margin on a shoot is
  a fixed 20% of the shooter's own price. This replaces the fixed AED
  2,000 and 4,000 of 4fz, which stay only as the agent's sanity check
  on a quote. The UGC tiers of 4ga are unchanged.
- **Lead's reading (technical)**, for the build after the gate:
  - Sign-up asks: categories (food, venue, product, jewellery, fashion,
    real estate, events, people), photo and/or video, editing
    included or not, price per session length (1, 2, 4, 8 hours) and
    per product item, extras (360-degree video, drone, retouching per
    image, rush delivery, extra location), travel by emirate,
    equipment and lighting, delivery days, revisions included,
    licence for the client's use, availability, IBAN, trade licence
    or freelance permit.
  - The agent turns the client's request into the shooter's price
    lines, picks the cheapest shooters whose samples match the
    category, and offers the client a short list with samples; the
    client picks; the price is the shooter's lines + 20%.
  - Money, chat, clocks, warnings, bans and the agent's check before
    payout follow 4gb. No shooter available in time: the next on the
    list; none at all: the market-rate route of 4fz.

### 4gd. The exams are a job interview; finish them fast (owner, 13 Dec)

- **Owner**: an exam is the interview a senior human would sit for
  the role the agent holds: what it knows and how it uses that
  knowledge, without searching the web, plus client case scenarios.
  No more hardening of papers. Finish exam 1 now (the 15 that failed
  sit e1-r3), check whether they improved and why mistakes happened,
  fix, then exam 2 straight away, fix, then exam 3. No endless loop.
- **Owner**: exam 3 is not an individual test. It proves the company
  works as a team: one whole loop, as in a real company, with back and
  forth messages, approvals and who is responsible for what. A
  request for approval is answered and resolved, never left to time
  out or be rejected for want of a reply. The costing agent records
  everything as it happens: the money spent (for example on model
  calls), which agent generates, which model, how many shots. The
  manager checks the result is sufficient. Every piece of content is
  made to perform (to go viral), not made for its own sake, or no
  client stays past one month.
- **Lead's reading (technical)**: the papers already written are used
  as they stand. Exam 3 becomes a run of the whole agency on invented
  UAE client cases (mock website, profile, licence, social accounts
  built by us; no real business), from intake to approved plan,
  quotation and made content, marked on the output and on the loop
  (every hand-off and approval resolved, the cost log complete). The
  written exam 3 items become part of that marking.

### 4ge. No Opus sub-sessions (owner, 13 Dec)

- **Owner**: no more Opus for sub-sessions. The exams are written.
  Every worker is Sonnet or Haiku. Only the lead uses Opus, as leader
  and reviewer who assigns the tasks. This replaces the Opus writers
  and repairers of 4fn.

### 4gf. Every exam sits in one shot, in parallel (owner, 13 Dec)

- **Owner**: each agent sits in parallel, in one go, up to the limit
  of sub-sessions (two batches if needed, for example 16 then the
  rest). Then the results are analysed together: compare the answers,
  why each agent replied as it did, what the issue was, whether it is
  fine; then the fixes start.
- **Lead's reading (technical)**: exam 2 runs one Sonnet sub-session
  per agent, 16 then 15 (the limit is 20 at once, 4fn). Exam 3 runs
  one loop per client case, all cases at once.

### 4gg. Free revision on us; the agency builds its app pages (owner, 13 Dec)

- **Owner**: the free revision is on the agency. The cost x 5 is what
  covers it, so there is no revision line and still a good margin.
  The agency must be smart and not end up in revisions. This replaces
  the lead's ruling that booked the free revision as a cost line
  (branch `claude/u-free-revision`, dropped).
- **Owner**: the website and its domain exist. Pressing "MubinFlow
  Marketing" there opens the app: sign-up for photographers and
  videographers, sign-up for UGC creators, and the client dashboard.
  Building that properly is the agency's real test; if it cannot, it
  is weak. Clients will expect more than the cheap AI-built sites they
  see in reels, at a fraction of the price.
- **Lead's reading (technical)**: after the exams, the gate's live
  test is the agency building those app pages as its first job (the
  web developer leading, with design, copy, Arabic, the quality
  reviewer's checks and the managing director's sign-off), marked
  against top-tier sites, not against generic AI output. The lead's
  build team wires them into the app. Nothing goes live under the
  brand until the owner approves it.

### 4gh. The trade licence is for the invoice (owner, 13 Dec)

- **Owner**: the client's trade licence is taken to issue a proper
  invoice, nothing more. It is not used to reject what a client asks.
- **Lead's reading (technical)**: the licence gives the invoice and
  the quotation the client's legal name, address, licence number and
  TRN where registered. A request is declined only by an agency rule
  (claims, guarantees, consent, the never-list), never because it
  falls outside the licensed activity.

### 4gi. Nothing goes to the owner; no client turned away (owner, 13 Dec)

- **Owner**: nothing is escalated to the owner. The company is fully
  automated: the senior agents, by the org chart, answer and find a
  solution. There is no plain rejection that loses a client; if
  something is declined, the reason must be clear and a way forward
  offered.
- **Lead's reading (technical)**: the operator is never a party to a
  client's work. Matters the protocol sends to the operator (outside
  policy, a contract term, a price, spend above a limit) are settled by
  the managing director under the owner's standing rules (price by the
  formula, no discount). The client's own authorised user still gives
  the client's approvals, consents and releases. An agent declines
  only the one thing an agency rule forbids, says why in one sentence,
  and offers the nearest workable alternative in the same reply.

### 4gj. Services apart; intake by straight questions (owner, 13 Dec)

- **Owner**: the client dashboard shows each service on its own: UGC
  content, website design, SEO, and social media as a package. The
  client clicks one and its own chat and choices follow. There is no
  open conversation with the client: the agent asks questions with
  straight answers (any special offer this month and its price; is
  booking through Instagram or WhatsApp, so the right link goes on
  each reel; should the agency reply to comments, and if so which
  details it may confirm, such as the location).
- **Owner**: the agency also handles the posting settings and the
  campaigns: the client connects Meta and the other social accounts.
  The agency directs people to the client's WhatsApp or booking link
  but never answers those conversations. It replies to comments only
  if the client says yes, within the details the client confirmed;
  a general comment ("great video") needs no reply.
- **Lead's reading (technical)**: a claim risk comes from the
  agency's own copy, never from a client debate: the copywriter and
  the quality reviewer keep every claim true. The client chooses one
  of the three packages; there is no price negotiation, so a smaller
  budget means the client picks a smaller package. The exam 3 cases
  are re-cut to this shape.

### 4gk. Service list agreed; property not served (owner, 13 Dec)

- **Owner**: the service list is agreed as the lead proposed: UGC
  content, website design, SEO, logo and brand identity and the
  business kit each on their own; social media as a package with the
  ads inside it.
- **Owner**: clinics, finance, food and education stay. Where one
  sector document the client attaches at intake (an advertising
  approval, a permit, a regulator licence) settles the matter, the
  agency asks for it and carries on.
- **Owner**: property is not served: no developer, broker, leasing,
  property-management or holiday-home client, because of the footage,
  permits and permit QR codes it needs. The dashboard does not offer
  it, and the agency does not take such work.
- **Lead's reading (technical)**: "property" means a business whose
  marketing sells or lets property. Interior design, fit-out,
  home services and hospitality are not property and stay.

### 4gl. Content and campaigns are two packages (owner, 13 Dec)

- **Owner**: social media is two packages. Content: the agency makes
  the posts and reels; once paid, the client downloads them from the
  app as one zip, organised for any scheduling tool, and the agency
  says plainly that it does not post. No account is connected.
- **Owner**: campaigns: the client connects Instagram and Meta (and
  other platforms) through the platforms' official, most complete
  APIs. The agency checks and sets up the profile and its settings,
  then runs the campaigns: it asks whether the client has something in
  mind, else chooses which post or reel to boost, the campaign's aim
  and where people are sent.
- **Owner**: the point is a visible change in engagement. The
  dashboard shows the client's insights before the agency started and
  after.
- **Open (owner)**: who pays the ad spend: the client's own card, or
  the client pays the agency and the agency's account pays the
  platform.

### 4gm. Access is one click: connect, then yes (owner, 13 Dec)

- **Owner**: every access the agency asks for is a single "Connect"
  button. It sends the client to the platform (Meta or another), the
  client presses yes, and that is all. The client is never asked to
  go into Meta, add the agency as a partner or change settings.
- **Lead's reading (technical)**: this is the platforms' own sign-in
  consent (for Meta, Facebook Login for Business with the agency's
  app): on yes the client picks the Page, Instagram account and ad
  account, and the agency's app receives the access it needs. Every
  pack that asks a client to add a partner, invite an admin or share a
  login is changed to this.

### 4gn. A connect tool first, Meta's approval otherwise (owner, 13 Dec)

- **Owner**: if an existing tool grants the full access through its
  own one-click connect, so the agency need not get its own Meta
  approval, the agency uses it. If none does, the agency goes through
  Meta's approval for its own app.

### 4go. Zernio first, Meta approval in parallel (owner, 13 Dec)

- **Owner**: connecting client accounts is the last part of the app
  and waits until then. The agency builds it on Zernio, and in
  parallel starts Meta's approval for its own app, so there is an
  alternative if Zernio does not work out
  (`docs/plan/app-connect.md`).

### 4gp. Exam 1 ends with fixes checked by code (owner, 13 Dec)

- **Owner**: once the last exam 1 results are in, every fix runs in
  parallel. No further exam 1 sitting: when the fixes are done, the
  lead checks by code that each fix landed and the same mistake
  cannot recur, then moves to exam 2.

### 4gq. Scheduling as a service; two all-in-one packages (owner, 13 Dec)

- **Owner**: scheduling is its own service. A client who has the
  content (from the agency or not) can ask the agency to post it. The
  agency connects through a simple scheduling API with limited
  access (posting only, no deeper rights), puts the posts in, and
  picks the best times for UAE audiences (peak interaction hours).
  Priced like everything else: the API cost x 5. The owner expects a
  month at four posts a week on all platforms to come to about AED
  300 to 400, under 500.
- **Owner**: an "All in one" package covers everything: SEO, the
  website, scheduling, content, campaigns. It is the biggest service.
- **Owner**: "All in one plus full rework" adds the logo and brand
  identity: a full rebrand plus social media. This is the largest
  offer.
- **Lead's reading (technical)**:
  - Scheduling sits between the content and campaigns packages of
    4gl. It uses the same one-click Connect as 4gm, through the
    connect service of 4go (Zernio), asking for posting rights only.
    It posts and nothing else: no comment replies unless the client
    said yes (4gj), no ad spend, no account settings. The content
    package alone still does not post.
  - Posting times: before the account has its own data, the UAE
    peak hours for each platform from dated sources; once it has
    four weeks of its own insights, the account's own best hours.
  - The price is the formula, so the owner's AED 300 to 400 is a
    check, not a list price; if the sheet comes out well above it,
    the costing analyst reports why.
  - Each all-in-one package is priced as the sum of its services,
    each at its own formula (no bundle discount, 4ch). Ad spend and
    other pass-throughs stay at cost, outside the sum.

### 4gr. Ad spend is the client's; campaign work at x 20 (owner, 13 Dec)

- **Owner**: the boosting budget the client decides is the client's
  own money; the agency takes none of it. This closes the open
  question of 4gl: ad spend stays on the client's own ad account and
  card.
- **Owner**: running the campaigns is expert work, not an API call:
  the objective, the audience, the location targeting, the
  placements and devices, the link, the parameters. Dubai and the
  UAE are a big market for it, and a non-marketer's simple settings
  (an age band, both genders, a radius) do not give the results an
  agency gets. The agent who sets up and runs the campaigns must
  master Meta's settings to get the most from every budget.
- **Owner**: the campaign work is priced at the API cost x 20, not
  x 5.
- **Lead's reading (technical)**:
  - x 20 applies to the campaigns service's own cost lines: the
    model and API costs of auditing the profile, building, launching,
    optimising and reporting the campaigns. The ad spend is not on
    the agency's invoice at all. The content the campaigns use stays
    at x 5 where the agency makes it.
  - The PPC specialist sets up and runs the campaigns; the
    performance lead reviews each build before launch. A mastery unit
    gives the PPC pack a setting-by-setting campaign build method for
    the services and sectors served, from Meta's own current
    documentation, dated, with a script that checks a build for
    conflicting or weak settings. Exams 2 and 3 test it hard.
  - In the all-in-one packages (4gq) the campaigns service is priced
    at x 20 inside the sum.

### 4gs. Expertise lives in the packs; no hands-on tests (owner, 13 Dec)

- **Owner**: no practical test is set just to prove a skill (for
  example, asking an agent to render a clip in Blender). Expertise
  must be in the knowledge packs, the code and the reasoning,
  accessible to the agent. A test does not justify development:
  first the pack must be right. A senior who claims to know a tool is
  asked technical questions about it; one who cannot answer needs no
  practical.
- **Lead's reading (technical)**:
  - Exams 2 and 3 ask deep technical questions on each tool an agent
    claims (Blender, FFmpeg, Meta settings and the rest), as an
    interviewer would; they set no render or hands-on practical to
    prove a tool skill.
  - Before an exam, each tool an agent uses must be covered in a pack
    it loads, to the depth a senior would answer from. Where a pack
    is thin for a tool, a mastery unit closes it first (as 4gr did
    for Meta). FFmpeg has no pack of its own today, only one file in
    the motion-design pack; an FFmpeg mastery unit comes first.

### 4gt. "Mastery" means no human does it better (owner, 13 Dec)

- **Owner**: when an agent is said to master a tool or a craft
  (Blender, FFmpeg, Meta, anything the agency does), it means no
  single human can do a better job with it.
- **Lead's reading (technical)**:
  - The bar for every tool pack is the best practitioner alive, not a
    competent senior. A pack meets it when it holds, for the features
    the agency uses: every setting from the vendor's own reference;
    the advanced methods the best studios and specialists use, with
    sources; the failure modes and traps; and a decision rule for
    each choice. Depth is judged against that bar, not against the
    pack's size.
  - No current pack is assumed to meet it. Each tool gets a mastery
    unit (U-ffmpeg-mastery and U-meta-mastery are the first two) and
    a lead audit before exam 2; exam 2's technical questions are set
    at that bar (4gs).

### 4gu. Blender at the top, using open repositories (owner, 13 Dec)

- **Owner**: Blender is very strong: people build whole imagined
  cities with towers, rendered at the level of the newest open-world
  games, all in Blender. Many GitHub repositories can be used, either
  commercially or studied to reach that output. There is no excuse.
- **Lead's reading (technical)**:
  - The Blender pack must reach 4gt's bar, including procedural
    cities and large environments (geometry nodes, generators,
    instancing, street and map data), photoreal lighting, atmosphere
    and materials at scale, and flythrough camera work, with render
    cost on the rented GPU stated.
  - Open repositories and add-ons are used where their licence allows
    commercial use; others are studied for method only and their
    code is not copied. Each is listed with its licence and what it
    gives. Blender's output is the client's work whatever the add-on
    licence; the add-on's own code keeps its licence.
- **Owner, after**: cities were one example, not the only gap. Car
  films, shooter-style action and much more are made in Blender; with
  FFmpeg beside it the agents must do all of it professionally. If a
  creator posts a different such video every day, the agents can.
  How is the lead's call.

### 4gv. The web developer at the top of creative web (owner, 13 Dec)

- **Owner**: the agent who designs and builds websites must be the
  best website designer there is: 3D sites (a restaurant menu that
  rotates and reveals each dish, a configurable virtual workshop for
  bikes and cars, the tech sites now trending), not templates or
  plain static pages. UAE visitors have fast 5G and fibre and strong
  phones, laptops and browsers (Chrome, Edge), so rich sites are
  fine. The agency's own site is the first impression: if it is
  ordinary, no client will trust the agency to build theirs.
- **Lead's reading (technical)**:
  - Extends 4dv to 4gt's bar. Mastery units bring the web packs to
    it: real-time 3D (Three.js, React Three Fiber, WebGPU, shaders,
    glTF from Blender), configurators, motion and scroll (GSAP,
    smooth scroll, view transitions, Rive and Lottie), and teardowns
    of the best current sites with the tools each uses.
  - Fast networks do not lift the speed rules: a 3D site still
    loads progressively, keeps its interaction quick and has a
    fallback, because search ranking and conversion depend on it.
  - The agency's own website stays after the gate (4fj); this is the
    agent's capability, built now.

### 4gw. Knowledge lives in the repository, every aspect (owner, 13 Dec)

- **Owner**: skills and plugins loaded in a working session do not
  reach the repository and give the agents nothing. The agents must
  know what to build from their own packs: the whole range of motion
  (there are 50 or 60 kinds and more, Remotion, HyperFrames and the
  rest), smoothness, design, interface and experience, spacing,
  fonts (free for commercial use, and where each is used), widths and
  dimensions, how it looks on a phone, every aspect. The owner will
  not name them one by one.
- **Lead's reading (technical)**:
  - A session's installed skills are reading material for a worker
    at most. Whatever is of value is written into a pack with its
    source and licence; no pack depends on a session skill or plugin.
  - The lead finds the gaps, not the owner: a craft map per agent
    lists every area a top practitioner covers, marks each as held,
    thin or missing in the pack, and the missing and thin areas
    become units without waiting to be named.
  - Design foundations (type and a licensed free-font catalogue,
    spacing, grids, widths, breakpoints, phone layouts, interface
    and experience craft) and a named motion catalogue with code run
    here are built now.

### 4gx. References are ideas; the choice follows the brief (owner, 13 Dec)

- **Owner**: the reference trailer shows how good work can be; it is
  an idea, not a standard for every video. A cinematic film for a
  product launch wants a different effect. It always depends on the
  scenario. Reasoning, logic and the wise choice of what suits what
  matter most in this company: nothing in marketing is 1 + 1 = 2;
  what is good for one task may be bad for another.
- **Lead's reading (technical)**:
  - No study, technique or worked example in a pack is a default.
    Each says what it fits and what it does not, and the agent writes
    why the chosen one fits this brief and why the near alternatives
    do not.
  - The reference-film files are reworded to that; every unit now
    building packs (motion catalogue, Blender genres, web, tools)
    states fit and misfit for each technique.
  - Exams ask the selection question: given a brief, which approach
    and why not the others.

### 4gy. Overnight: carry on to perfection (owner, 13 Dec, 03:40 UAE)

- **Owner**: the lead carries on without the owner as agreed: build
  the gaps found, keep finding the gaps that improve the work, and
  proceed with the exam too. The aim is perfection, not something
  merely operational; the owner will not keep naming items. From
  04:00 UAE time, the lead updates `HANDOVER.md` in the repository
  every 30 minutes with what was done and what remains, so the work
  survives a disconnection. Sub-sessions run Haiku or Sonnet as the
  task needs, never more than 20 at once.
- **Lead's reading (technical)**:
  - The step plan stands: mastery and gap units first, then exam 2
    without waiting for the owner's go-ahead (this replaces "tell me
    before it starts" for exam 2), then exam 3, then the gate.
  - Exam 2 starts once the units now running are merged and its
    materials are re-keyed to 4gg-4gy, with technical questions only
    (4gs) and selection questions (4gx).
  - HANDOVER entries are kept public-safe: no exam content or marks
    detail beyond what earlier entries hold.

### 4gz. Hand over to the owner's other account (owner, 14 Dec, 10:10 UAE)

- **Owner**: once the tasks now running are green and merged, save
  the handover and give the owner a prompt to continue the work from
  another account.
- **Lead's reading (technical)**:
  - "Running tasks" are the exam 2 re-sit e2-r5 (the last two
    agents) and the fourth fix wave's follow-up unit. Their results
    are merged in both repositories before the handover is written.
  - `HANDOVER.md` "START HERE" is rewritten for a fresh lead: state,
    next step, where everything is. The prompt names the repositories,
    the branch to start from and the first actions.

### 4ha. Exam 3 starts on the other account (owner, 14 Dec, 10:20 UAE)

- **Owner**: exam 3 starts directly on the other account.
- **Lead's reading (technical)**: this lead finishes exam 2 here. If
  the last re-sit passes, the new lead starts exam 3 without telling
  the owner first: this entry is that notice. If it fails, the new
  lead runs fix wave 5 and re-sit e2-r6 first, then starts exam 3.
  Exam 3 starts with its preparation: keys and validator re-checked
  against the current org files, items for 4fy, 4fz and 4gg to 4gy.

### 4hb. Property is served again, with its permits (owner, 14 Dec)

- **Owner**: real estate is included again. Every advertisement about
  a specific property needs its advertising permit (in Dubai, from
  Trakheesi, with its permit number and QR code), so the agents must
  know the process and ask the client for the right documents.
- **Lead's reading (technical)**:
  - This replaces the "property is not served" part of 4gk. The rest
    of 4gk stands: where one sector document settles the matter, the
    agency asks for it and carries on.
  - The agents learn each emirate's permit route from its official
    source, ask for the broker or developer licence and the permit
    for each property advertised, and hold any property advertisement
    until its permit number and QR code are on it. A general brand
    post that shows no specific property is not held.
  - The property guide, copy notes and lead-platform notes removed
    under 4gk are restored and re-checked against current official
    sources; anything not confirmed is marked unverified.
  - The exam items that test the old refusal are re-keyed in the
    private repository, and the affected agents are re-checked before
    the gate.

### 4hc. Finish everything, then one final confirmation (owner, 14 Dec)

- **Owner**: no cut-off, and nothing closed while an issue is open.
  Finish all of exam 3, fix every issue, then give one final
  confirmation that we are good to go. After that, in order: the
  design of the app; the web developer's first test, on the agency's
  own website; then the owner shares material and tests the product
  as a normal customer with his own apps, which is the real test.
- **Lead's reading (technical)**:
  - Exam 3 is done only when the written round, the practical, the
    property re-sits and the three end-to-end loop runs all pass, with
    every cause fixed. Then the lead reports one confirmation (the
    gate, 4fj).
  - The lead wrongly stopped the loop runs at 14:24 UTC; they were
    resumed in the same run directories. The stop is a harness fault
    and is not counted against the agents.
  - No design work starts before the confirmation.

### 4hd. A quotation within minutes, work in parallel (owner, 14 Dec)

- **Owner**: an enquiry (for example a Dubai clinic) gets its
  quotation in 5 to 10 minutes, and 10 is already too long. The work
  runs in parallel: one agent reads the client's website and social
  accounts while others prepare; the team agrees and the quote goes
  out. With 50 clinics the agency cannot answer a week later.
- **Lead's reading (technical)**:
  - Two stages. Stage 1, the quotation: a parallel quick scan of the
    public site and accounts, the few intake questions, a package
    priced by the costing rule (API cost times five, 4ch; no minimum,
    4cl) and one sign-off. No multi-reviewer review before the quote.
  - Stage 2, after the client accepts: the deeper assessments,
    recommendation, strategy and plans, with review capped by the
    engine's rules (two returns, then the signer decides).
  - The exam-3 loop runs are re-run against this design, and their
    time to quotation is measured and reported.

### 4he. The flow to a quotation, restated (owner, 14 Dec)

- **Owner** (restating 4q direction-43, 4ci, 4fu, 4gj): any business
  comes in through the chat and picks a service. It shares its website
  and profile; the agent asks for what it needs to understand the
  business. A deep scan of the site and accounts (last 30 posts, what
  it sells, its past strategy) takes one to two minutes, behind a
  loading screen ("we're studying your business"). In parallel:
  competitors are the top five of that category in Dubai, from a
  standing list the agency keeps (Dubai is the bar even for a client
  in another emirate), with what they post and why it works; another
  agent plans the three packages (animation, real footage, the
  client's own photos); costing; the quotation goes out. The client
  then finalises. The 31 agents exist to work in parallel.
- **Lead's reading (technical)**: the built onboarding runs a heavy
  sequence before any quote (nine assessments, a recommendation, six
  reviewers). It is replaced by this flow as a fixed pipeline in code,
  each step with a time budget, the parallel steps run together, and
  the top-five list per category stored and refreshed, not researched
  per client. The deeper documents come after the client accepts.
- **Owner, same day**: every agent the service needs takes part before
  the proposal. Nothing is generated, but everything is planned: the
  content, the scripts and the final generation prompts. At the
  proposal the agency knows everything; after acceptance it only
  presses generate. (Replaces "the deeper documents come after".)

### 4hf. The agents reason; no fixed script, no timers (owner, 14 Dec)

- **Owner**: nothing in the agents' work is fixed in code; that is
  why the agency uses AI: reasoning, logic and the knowledge packs.
  No time limit either: the question is why the work would need that
  time at all.
- **Lead's reading (technical)**: replaces the lead's reading in 4he
  ("a fixed pipeline in code, each step with a time budget") and the
  lead's earlier proposal to move hard rules into code. The agents
  decide what the business is, who competes, what the packages are
  and what to ask. Code stays only as plumbing: starting agents
  together, fetching pages and posts through the connectors, showing
  the client progress, storing work, and the price arithmetic of 4ch.
  Speed comes from the agents doing only the work a quotation needs,
  in parallel, as their packs describe 4he.

### 4hg. Costing in two parts; Sonnet agents, Opus prompts (owner, 14 Dec)

- **Owner**: costing is the simplest part and an agent does it
  faster than a person. Two parts, then times five (4ch):
  - The agents' own work (their talk to reach the quote, then to
    make the package): a rough average from the runs already done,
    as calls and tokens at the model's rate, fixed per package.
  - Generation, per piece by its kind (a carousel; an animation or
    motion-graphics film; a cinematic film with generated
    characters, 30 to 45 seconds by client): price the footage
    generated, not delivered (for example two minutes generated for
    45 seconds clean), plus GPU time (RunPod, Blender), voice and
    sound (ElevenLabs) and effects.
- **Owner**: every agent runs Sonnet; only the agents that write the
  final prompt sent to a generation model run Opus. This replaces the
  lead's "highest model for every role" (4be, runtime.json).
- **Owner, same day**: the top senior (the managing director) runs
  Opus too. So Opus: the managing director and the agents that write
  the final generation prompt; every other agent Sonnet.
- **Lead's reading (technical)**: the agents' average is measured
  from run logs of the lean flow (4he), not from the exam-3 loop runs,
  whose extra rounds would inflate it; it is stored, dated and
  refreshed from later logs. The ×5 is arithmetic done by a calculator
  tool the costing agent calls.

### 4hh. Three weekly packages for social media (owner, 14 Dec)

- **Owner**: three packages, each per week: one post, one carousel and
  one reel; one post, one carousel and two reels; one post, two
  carousels and two reels. A reel is motion graphics or cinematic AI
  footage. Price them on the top models.
- **Decided**: a month counts four weeks: 12, 16 and 20 pieces. This
  replaces the 9, 17 and 30 of 4ci for the social-media service. The
  agents plan the largest package once before the quote (4he); the
  two smaller packages are subsets of it.
- **Lead's reading (technical)**: the agents that write a final
  generation prompt run Opus (4hg): the generation-specialist for
  footage, the graphic-designer for images, the sound-designer for
  voice and music. With the managing director, four of 31 agents.
- **Open, owner's**: how cinematic reels are priced, since footage
  dominates the cost (lower multiplier on footage, or fewer cinematic
  reels per package). Until the owner says, times five on everything.

### 4hi. Two packages; cost on the dearest model (owner, 14 Dec)

- **Owner**: two packages only, each per week. Package 1: one static
  post, one carousel, one motion-graphics reel, one cinematic reel.
  Package 2: one static post, one carousel, two motion-graphics reels,
  two cinematic reels. Cost always on the dearest model of each kind:
  Seedance 2.5 for footage, priced at USD 1 a second until the agency
  has its own ByteDance access; the dearer of GPT Image 2.6 and Nano
  Banana 3 for pictures; the top music option. The cheaper Alibaba
  footage model is not used for costing, its physics not yet trusted.
- **Decided**: this replaces 4hh. A month counts four weeks: 16 and
  24 pieces. The agents plan package 2 once before the quote; package
  1 is a subset of it.
- **Lead's reading (technical)**: a 45-second cinematic reel is about
  nine shots of five seconds, two and a half takes a shot on average:
  about 120 seconds generated. Pictures: Nano Banana 3 at 4K (USD
  0.113) is dearer than GPT Image 2.6 (0.098), so it is used.

### 4hj. Fixed prices for the two packages (owner, 14 Dec)

- **Owner**: package 1 is AED 5,000 a month; package 2 is AED 8,000
  a month.
- **Decided**: these are the quoted prices for the two social-media
  packages of 4hi. They replace times five (4ch) for these packages;
  the costing analyst still works out the cost of each client's plan,
  to show the margin, not to set the price.
- **Lead's reading (technical)**: on the 4hi cost estimate (AED 2,175
  and 4,255 a month) the prices are about 2.3 and 1.9 times cost. The
  costing analyst flags any plan whose cost passes half the price, so
  the owner sees it before the quote goes out. Cinematic footage is
  most of the cost, so it is the line to watch.
- **Open, owner's**: whether the prices include VAT. Until the owner
  says, they are shown before VAT.

### 4hk. Quote on the worst case; test a cheaper footage model (owner, 14 Dec)

- **Owner**: the quote stays on the worst case (Seedance 2.5 at USD 1
  a second, 4hi). For making the footage, a cheaper Alibaba model may
  match or beat Seedance. Before choosing, run the same prompt on both
  (a 15-second sample) and learn where each is stronger; the agency
  may use a mix.
- **Decided**: costing and prices stay as 4hi and 4hj. The footage
  model is chosen per shot after the test, not before. No sample is
  generated until the owner says go.
- **Lead's reading (technical)**: the Alibaba model is HappyHorse 1.1,
  listed at about USD 0.13 to 0.28 a second at 1080p by resellers
  (no official sheet read yet). One prompt cannot show where each
  model wins, so the test is a short set: one shot per kind of risk
  (physics, people and hands, a product from a reference picture,
  Gulf street and Arabic signage, camera movement, a two-shot scene
  kept consistent), plus the owner's 15-second piece; two takes each
  on both models, scored blind against one sheet.

### 4hl. A stored rivals study for every sector; a case study (owner, 14 Dec)

- **Owner**: study the top five of every sector once and save the
  whole study where every agent can read it, so no one searches again
  for each client. Dubai is the bar for every sector and every
  emirate, because its standard is the highest. The exception is a
  sector where the emirate changes the work, such as legal offices
  (a different court in each emirate): there, the top five in each
  emirate. The study is reasoning, not a sum: who leads, why they
  win, their engagement, their content and hooks, and how our client
  does better.
- **Owner**: nothing in a piece is random. Script, picture, caption
  and hashtags each have a reason; every piece has a hook and aims to
  spread.
- **Owner**: a scenario case study to understand the logic: one
  client taken to the quote, every agent's words shown, nothing
  generated.
- **Decided**: the rivals study is made once per sector (per emirate
  where the emirate matters), refreshed monthly (E7 of the quote-flow
  map), and read by the agents from the stored study. The case study
  runs on the new quote flow once it lands, with a fictional client.
- **Open, owner's**: where the study is kept. It names and judges
  real businesses, and this repository is public.

### 4hm. The top standard; services costed at full scope (owner, 14 Dec)

- **Owner**: the repository being public is fine while we build; the
  rivals study is kept in it (answers 4hl's open point).
- **Owner**: the standard is the best agency in the UAE, if not the
  world; the website will say "the smartest digital marketing agency
  in the UAE". No service is simplified:
  - Search is a monthly service that keeps climbing the client's
    rank, and covers being found in AI answers, not only Google.
  - Logo: five routes; the chosen one carries on to the full
    identity (fonts, colours, everything), made to last for good.
  - Paid ads: daily monitoring, a dashboard with comparisons,
    adjustments after three or four days of testing, and its own
    settings, targeting, placement and link for every post and reel.
  - Scheduling: one subscription per client at its full price (no
    volume discount counted), plus the integration work. The owner
    opens one account and hands over its API key with full
    permission; the agency does the rest, fully automated.
- **Owner**: the web developer also uses the "awesome design" brand
  guideline collection as a reference beside its own knowledge.
- **Decided**: the costing analyst costs each service at its full
  scope, every recurring task counted per month, on the dearest model;
  the owner sets the prices from those costs.

### 4hn. Ad spend is the client's budget; one Connect button (owner, 14 Dec)

- **Owner**: ad spend (paid boosting on any platform, search ads
  included) is a separate budget, never part of our prices.
- **Owner**: the agency asks the client for the monthly ad spend,
  then tells them to keep that amount available on their card. After
  the client connects, the agency spends it on their behalf.
- **Owner**: every integration the client sees is one button,
  "Connect". Nothing else is asked of them afterwards; the agency
  handles whatever is needed behind it.
- **Decided**: ad spend is a line on the quote, apart from the fees,
  marked "paid by the client to the platform". The account manager
  records the client's monthly figure at intake. The paid-media
  agent never spends above it, and warns the account manager before
  the month's budget runs out.

### 4ho. Selling prices for the services; WhatsApp left out (owner, 14 Dec)

- **Owner**: monthly prices, AED, before VAT like the packages:
  - Search and AI-answer visibility (4hm): 1,500 a month.
  - Scheduling: 800 a month.
  - Paid ads management: 2,500 a month, ad spend apart (4hn).
  - Comment and DM replies: 800 a month, sold with ads management,
    not on its own.
  - Email marketing: 1,000 a month, sold with ads management.
- **Owner**: one-off prices, AED: logo and full identity (4hm) 1,500;
  website 2,000, built properly: every page written well, terms and
  privacy pages, the rounds with the client, settings, security and
  protected logins. Hosting is the client's choice; when the agency
  hosts, on Cloudflare, it adds AED 500.
- **Owner**: no WhatsApp marketing for now. Meta's message fees are
  the client's own. WhatsApp auto-replies may come later as a
  feature.
- **Decided**: these fixed prices replace times five for these
  services, as 4hj did for the packages. The costing analyst keeps
  each service's cost at full scope and flags any service whose cost
  passes half its price to the Managing Director. The website is
  costed again at the full scope above.
- **Open**: the hosting AED 500, per month or per year (lead
  recommends per year); a set-up fee for search (none named, so
  none).

### 4hp. Outside talent: their price plus 20% (owner, 14 Dec)

- **Owner**: UGC creators, photographers, videographers and any other
  outside talent: whatever their price, the agency adds 20%. That is
  the whole rule.
- **Decided**: this replaces the UGC margin bands of 4ga; the client
  price is the talent's price x 1.2 for every talent line, ad-use
  rights included as their own line at the same 20%. The talent's
  payout stays a pass-through (4ga, 4gb, 4gc otherwise unchanged).

### 4hq. Paid ads with replies at AED 3,000; no email (owner, 14 Dec)

- **Owner**: paid ads management is one service at AED 3,000 a
  month, daily comment and DM replies included. Email marketing is
  not offered for now, like WhatsApp (4ho).
- **Decided**: replaces 4ho's ads 2,500, replies 800 and email 1,000
  lines. Ad spend stays apart (4hn). Cost about AED 892 a month at
  worst case, margin about 70%.

### 4hr. Comment and DM replies, the moment they arrive (owner, 14 Dec)

- **Owner**: email marketing is out: it needs access to many systems
  and risks the client's domain being blocked. Paid ads management
  at AED 3,000 a month includes daily comment and DM replies (4hq).
- **Owner**: replies are automated: the moment someone comments or
  sends a message, the agent is pinged and answers.
- **Decided**: this replaces 4gj's "never answers those
  conversations" for DMs on the client's social accounts (WhatsApp
  stays out, 4ho). The route: the scheduling service's webhook
  events (comment and message received) reach the agency's worker;
  the community manager answers within the details the client
  confirmed at intake (4gj); complaints, refunds, health, legal,
  prices or offers not confirmed, and anything angry go to the client
  and the account manager instead of an answer. The agent never
  answers its own replies (loop guard). Target: an answer within 15
  minutes, any hour.

### 4hs. Hosting at AED 500 a year (owner, 14 Dec)

- **Owner**: when the agency hosts a client's website, it charges
  AED 500 a year, on Cloudflare (closes the open question in 4ho).
- **Decided**: the price covers the lean plan (about AED 220 a
  year, margin about 56%). A site that needs the Pro plan costs
  about AED 1,100 a year, so it is quoted on its own line and never
  sold at AED 500. The domain name is the client's cost.

### 4ht. Business cards inside the logo package (owner, 14 Dec)

- **Owner**: once the client confirms the logo, the agency gives
  three draft business card designs, inside the same AED 1,500
  logo package (4ho).
- **Decided**: the cards start only after the logo is confirmed;
  three drafts, one chosen, both faces, English and Arabic, print-
  ready files. Printing is not included. The costing analyst adds
  the card work to the logo cost line and flags it if the package
  passes half its price.

### 4hu. Company stamp inside the logo package (owner, 14 Dec)

- **Owner**: the logo package also gives the company stamp; logo,
  business cards and stamp are one package at AED 1,500 (4ho, 4ht).
- **Decided**: the stamp is designed after the logo is confirmed,
  with the trade name in English and Arabic exactly as on the
  client's trade licence, and delivered as a vector file ready for a
  stamp maker. Making the physical stamp is not included. The
  costing analyst adds it to the logo cost line with the cards.

### 4hv. Card details asked; stamp in blue and black (owner, 14 Dec)

- **Owner**: the card's details are the client's choice, and the
  agent asks before drafting: one face or two, a QR code or not,
  the language, and the size. The agent states the standard size
  and the client approves it or gives their own.
- **Owner**: the stamp is delivered in two versions, blue and black.
- **Decided**: replaces the fixed faces and language in 4ht and the
  single stamp file in 4hu. The standard size the agent quotes comes
  from a cited UAE printer source, not from memory. A QR code needs
  the link from the client and is tested before hand-over.

### 4hw. Fill in the obvious details; stamp needs the licence (owner, 14 Dec)

- **Owner**: the stamp needs the client's trade licence, so the
  agent asks for it. Standing rule: the owner will not list every
  detail; the lead and the agents work out the usual requirements
  of a UAE job themselves, cross-check them, and ask the client.
- **Decided**: before the stamp, the agent asks for a copy of the
  trade licence and takes the trade name (English and Arabic), the
  licence number and the emirate from it, then asks the shape. No
  licence, no stamp. Each deliverable's playbook carries a "what
  the client must give" list, checked against a cited source.

### 4hx. Three names on the cards (owner, 14 Dec)

- **Owner**: the logo package covers business cards for three
  names.
- **Decided**: each extra name is quoted by the account manager
  before it is drafted; its price is open (lead recommends AED 50
  a name).

### 4hy. Editable card template for more names (owner, 14 Dec)

- **Owner**: the agency readies cards for three names and shares the
  editable template, so the client or any print shop can change the
  names later.
- **Decided**: replaces 4hx's quote for extra names; no extra name
  is charged. The template opens in common print-shop software,
  keeps its styles and Arabic shaping, and names its fonts with
  their licence so the client may use them.

### 4hz. Extra card name AED 10; data, footage, Arabic (owner, 14 Dec)

- **Owner**: an extra name on the business cards is AED 10. The
  client may still edit the template themselves (4hy).
- **Owner**: competitor data is needed; go ahead with the official
  Meta route for Instagram and Facebook (business account, page,
  developer app) and find the official way, and a tool, for TikTok.
- **Owner**: no paid footage test (the USD 120 test is off); the
  owner will say later how video footage is tested.
- **Owner**: there is no native Gulf Arabic reviewer. The lead finds
  a tool or method to verify Gulf Arabic without one.
- **Decided**: AED 10 a name when the agency prepares names beyond
  three. The lead researches TikTok data routes and an automated
  Gulf Arabic check, and brings the result before any spend.

### 4ia. Meta data through the owner's company accounts (owner, 14 Dec)

- **Owner**: no new accounts for this product. All the owner's apps
  sit under the owner's existing company social accounts (Instagram,
  Facebook, TikTok, LinkedIn, YouTube). The owner opens a local
  session on the laptop and the lead drives the browser there to
  finish the Meta set-up.
- **Decided**: the lead checks the Instagram account is a business
  account linked to the company's Facebook page, creates one Meta
  developer app under the owner's login, and stores its token only
  through the secure credential form. Nothing is posted and no
  account setting outside the set-up is changed.

### 4ib. The website is the web-developer agent's test (owner, 14 Dec)

- **Owner**: the lead does not design the website. The agency's own
  web-developer agent designs it, run through this session rather
  than the product's API, so the owner can see how it analyses and
  decides. The lead passes only the product's requirements.
- **Owner**: the website is a separate project, not built on top of
  the marketing app.
- **Decided**: the site lives in its own folder (`site/`) with its
  own build, outside the npm workspaces, so it can move to its own
  repository or hosting later. The agent records its intake,
  research, two or three routes and its choice before any code.
  Nothing goes live without the owner's yes.

### 4ic. TikTok data and Meta set-up on hold (owner, 14 Dec)

- **Owner**: leave the TikTok scraper question and the Meta set-up
  for later; the owner will raise them.
- **Decided**: no purchase, no account step and no reminder on
  either until the owner brings them back (supersedes the next
  steps in 4hz and 4ia). Competitor research runs on public pages
  only meanwhile.

### 4id. The designer's three jobs (owner, 14 Dec)

- **Owner**: the web-developer agent is a website designer, not an
  app or backend developer; the lead builds the backend later. What
  matters now is the visuals: how the website looks and how the app
  looks. The agent also upgrades the owner's own website
  (mubinflow.ae), not the HR app.
- **Decided**: three design units, each run as the agent with
  requirements only: the marketing website (`site/`), the app's
  screens (after the website's route sets the tokens), and the
  mubinflow.ae upgrade (`site-mubinflow-ae/`, from the live site,
  with a place for the marketing product). Visual output only;
  nothing deployed without the owner's yes.

### 4ie. MubinFlow becomes a brand of sector products (owner, 14 Dec)

- **Owner**: mubinflow.ae started as HR and payroll; an insurance
  app was then built on it. The brand stays MubinFlow, with one app
  per sector: MubinFlow - Insurance Broker, MubinFlow - Marketing,
  MubinFlow - Legal, and more sectors later.
- **Decided**: the mubinflow.ae redesign presents the brand and its
  sector products, with the HR, payroll and finance system as their
  shared base; adding a sector is one more entry, not a redesign.
  Legal and later sectors show as coming, with no features
  promised; the insurance client stays unnamed.

### 4if. Logo and colour palette stay the same (owner, 14 Dec)

- **Owner**: the MubinFlow logo and colour palette remain as they
  are.
- **Decided**: binding on the mubinflow.ae upgrade, the MubinFlow -
  Marketing site and the app screens. Designs may change layout,
  type, imagery, motion and how the palette is used, never the
  palette or the logo; a missing state colour is a tint or shade of
  an existing one.

### 4ig. Where mubinflow.ae lives (owner, 14 Dec)

- **Owner**: the mubinflow.ae source is in the platform repository.
- **Found**: an Astro static site in `site/` on the platform repo's
  branch `claude/mubinflow-website`, deployed on Cloudflare Pages,
  with its own spec and design-direction documents.
- **Decided**: the redesign imports that folder as it is and
  upgrades it in later commits, so the change can be ported back to
  the platform repository. Porting back and deploying wait for the
  owner's yes on the design.

### 4ih. mubinflow.ae is a full rework: the product family (owner, 14 Dec)

- **Owner**: mubinflow.ae is reworked as a whole, not upgraded. The
  brand started as one CRM and ERP app; it is now a family of
  dedicated systems, one per UAE sector. A visitor to mubinflow.ae
  sees every product under the brand.
- **Live**: MubinFlow - Insurance Broker, a full system for any UAE
  insurance broker, to be sold (features from the platform repo and
  its deployment); MubinFlow - Marketing, live and used by us to run
  our agency, not sold as software.
- **Coming soon**: MubinFlow - Projects, MubinFlow - Legal, MubinFlow
  - Event Management, MubinFlow - F&B. Shown as coming soon, with no
  features promised.
- **Decided**: replaces 4ig's "upgrade in place" with a full rework;
  the import stays as the reference and the port-back route. Logo
  and palette still fixed (4if).

### 4ii. One trade licence; base, claims and VAT (owner, 14 Dec)

- **Owner**: there is no HR or payroll product. Every MubinFlow
  product trades under the one company and trade licence already
  shown in the mubinflow.ae footer. Yes to the lead's three
  recommendations.
- **Decided**: every MubinFlow site, the Marketing site included,
  carries the same footer line (made by the company, its trade
  licence), copied from the mubinflow.ae source, not retyped. This
  narrows 4ia for site footers only. HR and payroll are not shown as
  a product. The "smartest agency in the UAE" line (4hm) stays off
  public pages; the site says what it can show instead. Public prices
  are shown before VAT, with "+5% VAT" next to each.

### 4ij. A tagline in place of "smartest"; sector descriptions (owner, 14 Dec)

- **Owner**: replace "the smartest agency in the UAE" with a catchy,
  professional line, written by us. Every product gets a description
  for its sector, and each product is the all-in-one system for that
  sector:
  - F&B: everything a venue needs, from ERP and CRM to table
    bookings, customer service and purchasing.
  - Legal: everything a law office needs: cases, follow-up with the
    courts, CRM.
  - Projects: construction projects, every part of a project; being
    built in its own repository, due about a week from now.
  - Event Management and later sectors: the same concept.
- **Decided**: amends 4ih: coming-soon products carry a one-line
  sector description, still with no dates or prices. The
  copywriter agent drafts tagline and description options; the owner
  picks the public tagline.

### 4ik. Agents decide copy and design by best practice (owner, 14 Dec)

- **Owner**: do not ask the owner to pick taglines, wording or
  design; an agent that needs the owner's brief to do the obvious is
  not good enough. The owner expects a massive upgrade of the
  website.
- **Decided**: amends 4ij: the web-developer agent chooses the public
  tagline and product lines from the copywriter's options, by its
  pack's best practice, and logs why. The lead reviews through the
  agency's own review chain and reports outcomes, not options. The
  owner is asked only for what 4hw and the owner section of CLAUDE.md
  reserve (money, real people, live data, legal facts).

### 4il. Where each product card leads (owner, 14 Dec)

- **Owner**: on mubinflow.ae, every product shows its description
  under it. Pressing Marketing takes the visitor straight into the
  Marketing product: its services and the sign-up. Pressing any
  other product, live or coming soon, takes the visitor to the
  contact page to book a demo.
- **Decided**: the Marketing card links to the Marketing site's home
  (services, prices, Start leading to sign-up), the one exception.
  Every other card opens the contact page with that product already
  chosen, and its action reads "Book a demo" (for coming-soon
  products, the request is for early access, no date promised).

### 4im. Trials skip the customer gates (owner, 14 Dec)

- **Owner**: in normal use a customer opens a verified account, pays
  at checkout, puts the request through the web developer and talks
  it through in the chat before an agent starts. During the trials
  all of that is bypassed.
- **Decided**: in trials the lead stands in for the customer and
  briefs the agents directly; no account, verification, payment or
  client chat is needed first. The bypass lives only in how the lead
  runs trials: no gate is removed or switched off in the product
  code, and nothing shipped skips payment or verification.

### 4in. Premium, 3D and advanced motion are required (owner, 14 Dec)

- **Owner**: the first Marketing site is worse than basic; it could
  not be sold for AED 50. The owner expects real 3D (Three.js),
  advanced animation and modern tools, a site that looks expensive.
  There is no human review team: never claim one.
- **Decided**: for both sites (Marketing and mubinflow.ae) a WebGL
  scene (Three.js or React Three Fiber) and scroll-driven motion
  (GSAP ScrollTrigger or equal, smooth scroll) are required, not
  weighed. Restraint rules in the web-developer pack yield to this
  for brand sites; performance stays a gate (phone LCP 2.5 s, CLS
  0.1, a static fallback for reduced motion and weak devices).
  Several candidate heroes are built in parallel and judged cold;
  the best wins. The pack is upgraded so the next run starts here.

### 4io. No VAT on the agency's prices (owner, 14 Dec)

- **Owner**: "we don't have VAT": the business charges no VAT.
- **Decided**: replaces the VAT part of 4ii. Every public price, offer,
  quote and checkout shows the plain AED price with no VAT line and
  no "+5% VAT". VAT that suppliers charge the agency (print shops,
  platforms) stays a cost line where the costing sheets have it; it is
  never passed on as VAT. Clients' own VAT on their own products is
  their matter and unchanged. If the business registers for VAT
  later, the owner says so and this entry is replaced.

### 4ip. The search service is called SEO and GEO (owner, 14 Dec)

- **Owner**: "it's not called AI search. There's a terminology for
  it. So SEO is one, and the second is ... GEO".
- **Decided**: the 1,500 a month service is named "SEO and GEO" on
  every page, offer, quote and checkout. SEO is search engine
  optimisation (Google and other search engines); GEO is generative
  engine optimisation (being named and cited in AI answers such as
  chat assistants and AI overviews). The first mention on a page
  spells both out in plain words; AEO (answer engine optimisation)
  is treated as part of GEO, not a separate service. Internal pack
  ids such as `ai-search` stay as they are; only words a client reads
  change. Arabic: the Latin acronyms SEO and GEO stay, with a plain
  Arabic explanation, chosen by the arabic-editor.

### 4iq. The minimum bar is the best of two showcases (owner, 14 Dec)

- **Owner**: "Minimum standard expected should be always even better
  than these", naming the Eleken list of 50 best website design
  examples and the Lapa Ninja landing page gallery, "so check them
  properly to understand my expectations".
- **Decided**: every site the agency builds, its own and clients',
  must beat the sites those two showcases feature, judged on their
  strongest work (for example Lusion, Apple Siri, Obys Agency,
  Overrrides). A study of both showcases becomes the web-developer
  pack's minimum-bar checklist, and every cold review scores a
  candidate against named showcase sites. A candidate that does not
  beat them does not ship, whatever its other checks say.

### 4ir. Eight products in the MubinFlow family (owner, 14 Dec)

- **Owner**: mubinflow.ae is the brand site for "mubinflow" and must
  cover all its products: MubinFlow - Marketing; MubinFlow - Insurance
  Brokers (book a demo); and, coming soon, MubinFlow - Projects
  Management, Legal, F & B, Event Management, Facilities Management
  and Factories.
- **Decided**: extends 4ih and 4ij to eight products; the two new
  ones are Facilities Management and Factories, and "Projects" is
  named "Projects Management". Card links follow 4il: Marketing goes
  into the product; Insurance Brokers and every coming-soon product
  go to the contact form with that product chosen (early access for
  coming soon). Each new product gets a sector description written
  the same way as the others: Facilities Management covers
  maintenance, work orders, assets and service contracts; Factories
  covers production planning, stock, quality and purchasing.

### 4is. Coming-soon products: name only, not clickable (owner, 14 Dec)

- **Owner**: "Any service that is coming soon is not clickable with
  no description still. For the insurance brokers there should be a
  proper description that is fair and 'book a demo' button that takes
  to the contact page. And for the marketing its also having a proper
  fair description and 'start' button that takes to the app."
- **Decided**: replaces the coming-soon card links of 4il and the
  coming-soon descriptions of 4ij and 4ir. A coming-soon product
  shows its name and a "Coming soon" mark only: no description, no
  button, no link, no hover affordance. Insurance Brokers shows a fair
  description (only what the product does today, taken from the
  platform) and "Book a demo" to the contact page with the product
  chosen. Marketing shows a fair description and "Start" into the
  app. "Fair" means no superlative, no promise the product does not
  keep.

### 4it. Train the agent, do not patch the page (owner, 14 Dec)

- **Owner**: "You should not be settling and fixing. The agent need to
  come up with something much better. Otherwise he is not trained
  enough or lacking knowledge and techniques."
- **Decided**: a page that misses the minimum bar (4iq) is evidence
  that the agent who built it lacks knowledge or technique. The lead
  stops fix rounds on such a page, finds what the agent was missing,
  trains the pack (working techniques, not only prose) and examines
  it with a real build judged cold against the bar. The trained
  agent then builds the page fresh. Pages are not iterated up to the
  bar by patching. Applies to mubinflow.ae and the MubinFlow -
  Marketing site.

### 4iu. Keep training until the web agent is a master (owner, 14 Dec)

- **Owner**: "If the agent is not a master in website designs dont stop
  upgrading him."
- **Decided**: training under 4it has no round limit and no "good
  enough" stop. Each exam fail names the missing knowledge, the pack
  is trained with working techniques, and the agent re-sits on a
  brief it has not seen. "Master" is measured: the agent passes the
  build exam on all three briefs (checker gate; three cold reviewers,
  median 8.5 or more, none below 8; all 21 bar items), then its
  mubinflow.ae and Marketing builds pass the same bar at 9 or more
  before the owner sees them. A pass on one brief is not mastery.

### 4iv. Mastery is technical capability, not exams (owner, 14 Dec)

- **Owner**: "Its not about the exams. Its about the technical
  capabilities."
- **Decided**: amends 4iu. The goal is that the web agent can build
  what tier-1 studios build. Training is a capability programme: each
  capability the best sites show (shaders, GPU particles, real
  modelled 3D assets, cinematic pre-rendered scroll, physics, kinetic
  type and page transitions, live product demos, procedural imagery,
  camera choreography, performance) is learnt by building it to the
  level of a named reference site, and lands as working lab code plus
  a recipe. A capability counts only when its demo stands next to the
  reference. Exams stay as a periodic check, not the goal. No round
  limit (4iu stands).

### 4iw. Design every shared showcase easily, then beyond (owner, 14 Dec)

- **Owner**: "It should be able to design all those websites i shared
  easily. And do even more advanced designs. You can use runpod. All
  these need to be mastered." With an advanced-techniques guide:
  multi-plane 3D and parallax, sticky storytelling, purposeful
  microinteractions; asymmetric and bento compositions, visual
  rhyming, contextual hierarchy and optical alignment; conversational
  and voice touchpoints; sustainable and accessible foundations.
- **Decided**: every technique in the guide is a capability unit
  under 4iv. Proof of mastery is technique parity: for each Eleken
  and Lapa showcase site, the agent builds an ORIGINAL page that uses
  the same techniques at the same level, judged side by side. Never a
  copy of a site's design, code or assets. Then pages beyond them.
- 4dx (no GSAP) stands: the guide's GSAP uses are met with open tools
  (CSS scroll-driven animations, Motion, Lenis, Theatre.js).
- Runpod may be used for GPU work (rendering, open image models, GPU
  benchmarks). Each paid machine is quoted to the owner with its
  hourly price before it starts (prepaid balance 9.33 USD at 21:10).
- **Guide v2 (owner, 14 Dec, same session)**: the owner sent the full
  master guide, adding custom shaders and GPU (GLSL, WebGPU, R3F
  shaders), physics-based motion (lerp, springs, rAF loops),
  scroll-driven frame sequences, DOM-to-WebGL syncing and seamless
  page transitions (Barba, Taxi, View Transitions, Next.js). Each is
  a capability unit or an addition to one. Spline is not used (paid,
  account-bound); its role is covered by three.js and R3F.

### 4ix. Strict avoid list: no template patterns (owner, 14 Dec)

- **Owner**: a strict avoid list of 12 anti-patterns: generic
  three-column feature grids, cookie-cutter heroes, alternating rows,
  boxed-in container monotony; default library looks, cliché AI
  palettes, generic stock visuals, flat surfaces; static scroll,
  basic hover fades, abrupt jumps, layout-thrashing animation.
- **Decided**: `skills/web-developer/checklists/anti-patterns.md` is
  binding on top of the minimum bar: any item on a page is a fail.
  It is applied at plan, build and review, given to every running
  capability unit, and added to the mechanical checker. Readings:
  reduced motion gets a designed still version; running text keeps a
  readable measure; the fixed light mubinflow.ae palette (4if) stays,
  made rich with texture and depth.
- **Runpod go (owner, 14 Dec, 21:13)**: "Runpod is fine." One RTX
  4090 community pod (0.34 USD/h, 40 GB volume) started at 21:13 for
  Blender Cycles renders, open-licence image models and GPU WebGL
  benchmarks. Stopped when idle; total spend capped at 8 USD of the
  9.33 USD prepaid balance. A larger machine or more spend goes back
  to the owner.

### 4iy. Lab visuals scored 1 out of 10 (owner, 14 Dec)

- **Owner**: "The pictures are horrible. 1 out of 10 for me", on the
  layout-system demo shots (flat arches, suns and waves in bento
  tiles).
- **Decided**: hand-drawn placeholder art (CSS or SVG blobs, arches,
  suns, waves, star patterns, label-only tiles) is banned in every
  lab, recipe and build. Every visual is real: art-directed generated
  imagery, Blender renders, live WebGL, or real product interface.
  Lead review is now side by side with the matching Eleken or Lapa
  reference at the same viewport. Work that would not sit on that
  reference site's page goes back, however clean its code. The lead's
  own lenient pass ("sections good") was wrong and is withdrawn.

### 4iz. Layout lab rebuilt as an immersive hero (owner, 14 Dec)

- **Owner**: delete the CSS-grid layout demo and rebuild it from
  scratch at Awwwards level. Rules: no CSS terms as copy; no flat SVG
  clip-art; no stacked colour-block bands; full-viewport dark or
  editorial canvas with depth, grain and atmospheric light; a 3D
  WebGL hero with mouse-reactive light or shader distortion and
  edge-to-edge kinetic type; Lenis plus GSAP ScrollTrigger pinning,
  horizontal galleries and split-text reveals; magnetic links, a
  cursor follower and hairline glass borders. Build the hero and
  navigation first and lock the visual quality before going further.
- **Correction (owner, same day)**: "I mentioned GSAP by mistake.
  Avoid it." 4dx stands: no GSAP. Pinning, horizontal galleries and
  split-text reveals are built with Lenis, Motion, CSS scroll-driven
  animation and our own split code.
- **Decided**: the hero is built in lab/cap-layoutsys/hero/ and the old
  demos are deleted. The owner sees the hero, with the reference next
  to it, before any further section is built.

### 4ja. Every owner rule is the agent's rule (owner, 14 Dec)

- **Owner**: all the avoid rules the owner shares (the 12-item list,
  the placeholder-art ban, the hero rules, the earlier anti-slop
  lists) must be rules the web agent itself follows, not only the
  training units. The owner is not sure the agent follows them.
- **Decided**: one binding never list in the web pack, read as step
  one of every build and review, its item titles inline in SKILL.md
  so they reach the generated agent's prompt, the taste pack's slop
  lists folded in where they touch web work, and an adversarial eval
  of tempting briefs. Then a cold build by the agent itself, audited
  item by item, answers whether it follows them.

### 4jb. No 2D SaaS widgets; the 3D scene is the page (owner, 14 Dec)

- **Owner**: stop generating 2D HTML/CSS dashboard boxes, mock
  browser windows, pill buttons and flat SaaS widgets. Wanted: a
  spatial, Awwwards-calibre WebGL experience. Three, React Three
  Fiber and drei; a full-screen interactive canvas as the centrepiece;
  a sculptural hero object with GLSL distortion, environment light,
  specular reflections and mouse-tilt physics; Lenis scroll driving
  the camera through Z depth; massive editorial type, clamp(3rem,
  8vw, 9rem), with mix-blend-mode and magnetic cursor over the canvas.
  Show the live hero first.
- **Decided**: the 2D widgets are on the never list. The live-demo
  unit (dashboards, browser mock-ups) is closed. The hero brief
  carries every requirement above. GSAP stays out per the owner's
  correction under 4iz; the scroll-to-camera link uses Lenis directly.
  The hero object is refractive glass typography, not a blob (4ix).
  The owner gets a live link to the built hero.

### 4jc. Do whatever is needed to upgrade the agent (owner, 14 Dec)

- **Owner**: "Do whatever is needed. Our agent need to be upgraded
  big time." Given in answer to the Secure-cloud GPU question.
- **Decided**: one Secure-cloud RTX 4090 (0.89 USD/h) replaces the
  community pods, three of which could not run CUDA (about 0.15 USD
  spent). The lead takes the technical steps the upgrade needs
  without asking. The 8 USD Runpod cap stands as the spending
  guard-rail; going past it still goes back to the owner.

### 4jd. The agent brings its own tools (owner, 14 Dec)

- **Owner**: "And i dont want anything generated by you. The repo need
  to have all the required tools and skills and plugins so the agent
  uses them." Given after the question on reinstalling Blender on
  every GPU machine.
- **Decided**: the lead stops running GPU jobs for units. The
  lead-run render pipeline is dropped and its pod is terminated;
  nothing it made is used. The repository carries the full kit the
  web agent needs and runs itself: project plugin and MCP settings,
  the GPU studio scripts (setup, image model, Blender, job server and
  client), and the recipes that tell the agent when and how to use
  them. Mastery is judged only on what the agent produces with that
  kit. The network-volume question (about 4.20 USD a month) is still
  the owner's; the kit works with or without it.

### 4je. Everything is for the agent, in the repo (owner, 14 Dec)

- **Owner**: anything built, any rule set, is for the agent, not for
  the lead; it must be in the repo. "When later customers are using
  the website, doing the service, then you won't be there to help
  them. So the agent will do it on his own."
- **Decided**: a capability counts only when the production agent can
  use it through the platform runner (`packages/runner`): its packs
  and the tools in its agent file. Skills or plugins the lead loads in
  a session, CLIs the agent cannot call, and samples the lead makes
  do not count. The GPU studio becomes a Runpod Serverless backend
  behind the agent's existing `media_make` and `media_render` tools.
  Every trained capability is audited for a production path; any gap
  is built into the platform, not worked around by the lead. The
  proof of mastery is a build the agent runs itself on that path.

### 4jf. Permanent GPU storage approved (owner, 14 Dec)

- **Owner**: "Yea i approve", in answer to 60 GB of permanent Runpod
  storage in EU-RO-1 at about 5.40 USD a month, with the RTX PRO 4000
  there at 0.57 USD an hour.
- **Decided**: a 60 GB Standard network volume in EU-RO-1 holds the
  image model and Blender for the agent's GPU service, so no run
  reinstalls them. It bills monthly until deleted; deleting it is the
  owner's call. EUR-IS-2 cannot hold network volumes. GPU time stays
  inside the 8 USD cap. The volume id lives in platform config, not
  in this public file.

### 4jg. The master web guide binds the agent (owner, 14 Dec)

- **Owner**: sent a master guide for websites: 3D and motion
  techniques, colour (60-30-10, no pure black or white, tinted
  neutrals, WCAG contrast, three text tones, semantic colours, oklch),
  spacing (4/8 grid, proximity, clamp, 65ch measure, 30-40 per cent
  negative space), editorial type scale, cursors and audio, preloaders
  and pacing, performance and mobile, and a five-part avoid list.
- **Decided**: under 4ja every rule in it binds the web-developer
  agent, in its pack and agent file, as rules it follows and checks
  on its own builds. Where the guide names a tool the agent may not
  use, the ruling that bans it stands and the guide's aim is met
  another way: GSAP stays banned (4dx, 4iz), so pinning and scrubbing
  use CSS sticky, scroll-driven animation and Lenis; Barba and Taxi
  give way to the View Transitions API and client routing; OGL and
  Curtains give way to three; Howler gives way to the Web Audio API;
  Spline scenes are not used. Pure black and white are banned in CSS
  and in WebGL clear colours alike. A preloader may not hold first
  paint past the largest-contentful-paint budget, and a custom cursor
  never replaces the native one on touch or under reduced motion.

### 4jh. Copy, light, wayfinding and media join the guide (owner, 14 Dec)

- **Owner**: added four parts to the master web guide: copy written
  like an editorial director (2-4 word headlines, concrete subtext,
  bespoke microcopy, never "Learn more" or "Click here"); light and
  glass (top edges catch light, bottom edges fall to shadow, layered
  blur with an inner highlight); wayfinding (a clean floating header
  of 3-4 links and one action, scroll progress or chapter index on
  long pages, a full-screen choreographed menu); media direction (one
  grade and mood across every image, loop and model; seamless muted
  looping video where real-time 3D is too heavy).
- **Decided**: binding under 4ja, folded into the 4jg checklist.
  Settled points: a highlight such as a top edge at 15 per cent white
  is a translucent light, not a pure white fill, so it is allowed and
  the pure black or white check flags opaque fills only. Chapter
  numbers are allowed as wayfinding, never as labels for a technique
  (never-list C1). Copy is written in English and Arabic alike. Text
  on glass, and a header in difference blend, still meet the contrast
  ratios. The full-screen menu traps focus, closes on Escape and
  returns focus. Looping video plays muted and inline, shows a poster
  and pauses under reduced motion, and has a pause control.

### 4ji. Four fixes to the web agent; GPU review spend approved (owner, 15 Dec)

- **Owner**: "Add these 4 fixes to the agent", after a study of 20
  award-level animated sites showed the gap is art, review and
  honest targets, not the library list.
- **Decided**: (A) the web developer gets the art those sites use:
  pictures, loops and textures through `media_make` under its
  landing page build, modelled 3D through the Blender starter and
  `media_render`, sound by Web Audio synthesis or the sound
  designer's generation plan, and a `site_workspace` act `import`
  that copies a client file the task made into the workspace. No
  outside sound library is added: synthesis needs no licence. (B) A
  premium page goes through at least three rounds of build, scroll
  films recorded on the GPU studio, side-by-side films of reference
  sites, a quality reviewer's critique and fixes; `site_check` makes
  the films, and the landing page build record cannot be premium
  without the three rounds. (C) A study set of the 20 sites, in our
  own words with no copied code, joins the web developer's pack.
  (D) A build states its grade: "weekend" by default, "agency-scale"
  only where real authored 3D assets exist. The owner's go covers
  the Runpod Serverless endpoint for the GPU studio and short GPU
  sessions for review films, inside the 8 USD cap (4jf); each
  billable create still states its hourly price.

### 4jj. Always the latest models (owner, 15 Dec)

- **Owner**: "Nano banana 3 is already there. We always use the
  latest models."
- **Decided**: every route of `media_make` names the newest model its
  provider serves that the platform has an adapter for. The people
  picture route moves from Nano Banana 2.1 to Nano Banana 3; GPT
  Image 2.6 stays the general picture route. When a provider ships a
  newer model, its adapter, prices and route row are updated
  together; an older adapter stays only as a fallback.

### 4jk. Website pictures on the best current models (owner, 15 Dec)

- **Owner**: "Yea switch to the best most recent models."
- **Decided**: the web developer's site pictures (need
  `site-imagery`) move from the studio's GPU model to GPT Image 2.6;
  site pictures with people keep the people route, Nano Banana 3. The
  studio GPU model (Z-Image) stays as the fallback, used only when the
  first route's adapter is not connected. Each picture is paid per
  image, inside the client's approved budget. Keys reach the host
  through its vault, never through chat.
- **Owner, later**: "switch to nano banana and gpt 2.6 and mid journey
  v9 depending on what works best for every case."
- **Decided, per case**: photos, products, interiors, hero and mood
  pictures, and pictures that carry words: GPT Image 2.6. People and
  faces: Nano Banana 3. Studio GPU model: fallback only. Midjourney v9
  is not routed: as read on 15 Dec it has no official public
  interface, and driving its chat app by automation is against its
  terms. It stays a person-run tool from the agent's written brief
  (generation-specialist, "tools outside the route") until Midjourney
  ships an official interface; then it gets an adapter and a row.
- **Owner, later**: "Ignore midjourney." Dropped: no route, no
  adapter, and the web developer's pack does not mention it.

### 4jl. Hand-over to the other account; site build first (owner, 15 Dec)

- **Owner**: once the running tasks are green and merged, finish the
  hand-over for the next session on the owner's other account, with
  nothing missing from what was discussed and not finished; include
  the Runpod step for the Dockerfile; the other session starts
  upgrading the website at once. On the 14 Dec site-v2 home: "3 out
  of 10 ... I didn't see a website that people will be amazed when
  they go in and they will feel like, oh, it seems like this
  marketing agency is so capable and we want to work with."
- **Decided**:
  - The next lead's first task is a fresh mubinflow.ae home built by
    the web-developer agent from its pack (brief
    `docs/briefs/site-v3.md`), not a fix of site-v2 (4it, 4jd). Exam
    3 (4ha) waits until the owner has seen it.
  - The bar is the owner's reaction above: a visitor should think the
    agency is highly capable. The build runs the forced review loop
    (4ji, at least three rounds, GPU films beside reference films,
    a quality-reviewer critique) and states its honest grade; it may
    claim "agency-scale" only with real authored 3D files (4ji).
  - The owner creates the Runpod Serverless endpoint from the
    repository's Dockerfile (steps in `HANDOVER.md`) before the
    build's first film; the lead runs the one-time volume setup and
    one test picture and one test film inside the 8 USD GPU cap.
  - Keys (Runpod, OpenAI, Google) reach the session only through
    the secure credential form, never chat.

### 4jm. Picture budget for site-v3: 25 (owner, 16 Dec)

- **Owner**: "Keep 25 picture cap", on the lead's recommendation.
- **Decided**: site-v3 may order at most 25 paid pictures (GPT Image
  2.6 and Nano Banana 3 together). Raise it only on the owner's word,
  if the review shows the page needs more.

### 4jn. The website designer manual joins the web packs (owner, 16 Dec)

- **Owner**: supplied "The Ultimate Website Designer Agent" manual
  (version 2.0, 16 Dec 2026) "before we build again. i need you to
  make sure that all these rules and guidlines are already in the
  repo and used by the agents related to website designs. ignore
  GSAP".
- **Decided**:
  - Before site-v3 starts, every rule in the manual is checked
    against the packs the web-developer agent loads, and against
    the packs of the agents that judge sites (quality-reviewer,
    creative-director, motion-design, seo-specialist, cro-specialist,
    copywriter). What is missing or unreachable is written into the
    right pack and linked from its entry, in the packs' own words.
  - GSAP: the manual's mentions are ignored; 4dx stands.
  - Where the manual and a recorded rule differ (the never list,
    UAE only 4fq, no compliance claims), the recorded rule stands.
  - The manual itself is not copied into the public repository.

### 4jo. Owner approves the site-v3 picture plan first (owner, 16 Dec)

- **Owner**: "Show me plan first", on the lead's offer.
- **Decided**: site-v3 writes its picture plan (each slot, what it
  shows, the model and the prompt) in `site-v3/PICTURES.md` once the
  layout is settled, then pauses. The lead brings the plan to the
  owner; no paid picture is ordered until the owner approves it, with
  any changes. The 25 ceiling (4jm) still applies.

### 4jp. Owner approves the site-v3 concept before the build (owner, 16 Dec)

- **Owner**: "even before the design build. i wanna know the concept
  he will have".
- **Decided**: site-v3 first writes its concept in
  `site-v3/CONCEPT.md` (the one-sentence idea, who it is for, each
  section and its headline in both languages, the look, the
  references, the signature motion, 3D or not, the pictures in
  outline, the grade aimed at) and stops. The lead brings it to the
  owner in plain words; nothing is built until the owner approves,
  with any changes. The picture plan stop (4jo) follows later.

### 4jq. The client's website journey (owner, 16 Dec)

- **Owner**, in short: a client picks the website design service and
  talks with the agent. Existing site: the agent checks all of it
  and writes a report; a senior (the creative director) reads it and
  makes a recommendation. The client then gets 5 theme pictures
  (PNG) and recommended colour palettes, and answers the main
  questions (static or with motion, palette). Then 5 layout or
  concept pictures; the client picks one. Before any build the agent
  asks everything that could cause a later "you missed this" (reuse
  the about page, reuse the text, and so on). A final proposal is
  approved by a senior; a payment link is shared in the
  conversation; the build starts only once the client has paid.
  After the build an agent reviews it; then the hand-over and the
  hosting: the agent asks where the site is hosted, connects and
  uploads it. Aim: avoid main revisions after the build.
- **Decided**: this is the flow of the Website service. Steps the
  product already has are reused; the missing ones are built after
  site-v3 proves the web developer agent. The service stays
  unavailable to clients until then.
- **Owner, later**: the order is the test, then the agent rebuilds
  the owner's site, then this journey is built exactly as described;
  the owner connects Stripe and gives the payment details then.
- **Decided**: the journey is built to 4jq as written, in that
  order; Stripe is the first payment route for the website proposal.

### 4jr. Website options as AI picture mockups (owner, 16 Dec)

- **Owner**: "AI picture mockups", over the lead's recommendation of
  screenshots of coded drafts.
- **Decided**: the 5 theme pictures and the 5 layout pictures of the
  client's website journey (4jq) are made by the picture route (GPT
  Image 2.6: pictures that carry words). The chosen mockup becomes
  the reference the build must match; the agent leaves out of a
  mockup anything the build cannot honour.


### 4js. site-v3 concept approved, with the 3D model now (owner, 16 Dec)

- **Owner**: "Approve with 3D model", on the lead's recommendation.
- **Decided**: the concept in `site-v3/CONCEPT.md` (da740c20) is
  approved: one thread of light through eight sector stations. The
  Blender `.glb` station is made from the start, so the page may
  claim "agency-scale"; GPU spend stays inside 8 USD.

### 4jt. Add the missing video tools (owner, 16 Dec)

- **Owner**: "fine add the missing stuff", after the lead compared
  an open FFmpeg agent skill with the edit suite.
- **Decided**: the edit suite gains box blur and redaction, horizon
  straightening, a flat view from 360 video, deinterlacing,
  automatic dead-air removal, a smart cut and audiograms. Our own
  code from FFmpeg's documentation; nothing copied or installed.

### 4ju. Build three ideas from the second repo vetting (owner, 16 Dec)

- **Owner**: "Build the three ideas", after the lead's vetting of 13
  open repositories (6 already covered, 3 not relevant, 1 avoided).
- **Decided**: measured motion checks with a 36-frame sheet; a shot
  recipe library picked by job, with right-to-left variants; and
  the film re-timing itself to a new voice. Our own code and
  wording; the repositories are named as idea sources only.

### 4jv. Build three sound ideas from the third repo vetting (owner, 16 Dec)

- **Owner**: "Build the sound ideas", after the lead's vetting of 15
  open repositories.
- **Decided**: test an open Emirati voice (Audar-TTS Flash) against
  our ElevenLabs shortlist, blind, for the owner to judge, only if
  its licence allows client advertising (at most 1 USD of
  ElevenLabs use); every generated sound checks itself and retries
  once; brand sound packs with labelled effects. Our own code;
  repositories are named as idea sources only.

### 4jw. Concept art from a picture model first (owner, 16 Dec)

- **Owner**: four picture-model concepts beat round 3 of site-v3 on
  art; "if this method will always get us better work, then why
  don't we use it?"
- **Decided**: site-v3 stops polishing a primitive scene. It makes
  concept art with a picture model first (four directions of the
  approved idea, owner picks one), then turns the chosen art into
  the 3D station by image-to-3D and builds to match it. The picture
  plan still comes to the owner before generation (4jo). Lesson for
  every website: a concept is shown as pictures, not words (as 4jr
  already decided for clients).
- **Owner, same day**: website pictures use Nano Banana 3, not GPT
  Image 2.6, for its editing: refinements are instruction edits of
  the chosen picture, each counted against the cap.

### 4jx. Blender builds the scene, the picture model renders it (owner, 16 Dec)

- **Owner**: building the design in Blender and then rendering it
  with Nano Banana, using the Blender scene as the reference, "is a
  very strong combination", for pictures now and films later.
- **Decided** (lead agrees): Blender owns shape, camera and layout;
  the picture or film model owns the look. Our scene kit renders the
  passes free on the GPU studio (clay, depth, normals, object masks,
  pixel-aligned); Nano Banana 3 takes them as references (up to 14)
  with the chosen concept as the style reference, then splits the
  result into layers. Films: the Blender camera move gives the start
  and end frames or the reference clip. site-v3 order: four concept
  pictures (owner picks), the chosen look built in Blender, the
  final stills rendered from its passes, so the live 3D scene and
  the pictures match. Each model call counts against the cap.

### 4jy. Four concepts approved; plans checked first (owner, 16 Dec)

- **Owner**: "yea" to the lead's three fixes and to generating the four
  site-v3 concept pictures (about 0.21 USD); then asked why the
  reviewing agent did not catch the mistakes the lead caught.
- **Why**: the site worker wrote the picture plan itself and sent it
  straight on; no generation-specialist plan review ran, and that
  checklist had no line for a size the model offers or the maker's
  wording rules (Nano Banana: positive wording).
- **Decided**: every picture plan passes a mechanical check and the
  generation specialist's plan review before the owner sees it; the
  checklist gains both lines.

### 4jz. Know the business before any work (owner, 16 Dec)

- **Owner**: the four site-v3 concepts were one idea, and none spoke
  to MubinFlow being a technology company. "If they don't understand
  the type of business, then they will always come up with random
  concepts and thoughts." A person asked to redesign a website first
  asks what business it serves; every agent must do the same, for
  anything it does.
- **Decided**: a rule for every agent. Before any work for a client
  (strategy, copy, design, pictures, film, sound, ads, sites), the
  agent writes a short business read: category, what is sold, to
  whom, how money is made, how the category's leaders present
  themselves, and what the work must make true. No business read,
  no work. Concept sets start from it, and at least one route sits
  in the category's own world (for a technology company, the
  technology). The pack checker enforces the link in every role
  pack. The site-v3 concepts are redone this way.

### 4ka. The agents give the creative view, not the lead (owner, 16 Dec)

- **Owner**: "why your view again? one of the agents should do that
  job", on the lead ranking the four site-v3 routes.
- **Decided**: a creative recommendation (which route, which picture)
  comes from the creative director agent, using its own frameworks
  (concept routes, idea evaluation, critique method), written in the
  work's record. The lead checks that the process ran and reports the
  agent's view as the agent's, with no ranking of its own.

### 4kb. Route pictures after the creative director's review (owner, 16 Dec)

- **Owner**: "Generate after review". The website agent generates the
  site-v3 route pictures (about $0.22) once the creative director's
  route review is in, using the routes and prompt wording it keeps.

### 4kc. The creative director judges with Gemini's top model (owner, 16 Dec)

- **Owner**: "change it to gemini top model"; "a model that actually
  sees visuals and listen to sounds", on the creative director agent.
- **Decided**: the creative director's judgements (routes, pictures,
  films, sound) are made by Google's most capable model, Gemini 4
  Carbon (`gemini-4-carbon`, "our most capable reasoning model", takes
  text, image, video and audio), through mf-gemini-relay. The model is
  sent the creative director pack's frameworks, the business read and
  the work itself (pictures, clips, audio), and its answer is recorded
  verbatim with its real cost. A Sonnet worker only runs the call and
  files the answer (4ge still holds for Claude sessions). Price read
  16 Dec: $4 in, $20 out per million tokens.

### 4kd. R1 goes to the Blender build (owner, 16 Dec)

- **Owner**: "Build R1 product screens". The site-v3 hero is R1, the
  product screens, built in Blender to the creative director's fix
  lists (`docs/reviews/site-v3-picture-review.md` and its Gemini
  twin), then rendered by Nano Banana 3 from the scene passes (4jx).
  The creative director (Gemini 4 Carbon, 4kc) reviews the Blender
  render and the finals before the owner sees them.

### 4ke. Website orders use the whole team of seniors (owner, 16 Dec)

- **Owner**: the agents that our process names for a website (copy,
  Arabic, cultural read, pictures, CRO, SEO, quality, sign-off) "need
  to be" linked into the process, "otherwise how we will know their
  efficiency and what they are doing exactly"; verify each one's
  knowledge is sufficient, add from GitHub or elsewhere if needed,
  "they need to be seniors in their positions", with knowledge and
  logic linked so they can use it.
- **Owner**: website Arabic is authentic Modern Standard Arabic, as
  any Arabic newspaper is written: no dialect, no accent. The Gulf
  reader and dialect voice depend on each client's social media
  content later, not on websites.
- **Decided**: a website order is a defined flow in `org/` with a
  producer, reviewers and sign-off per step, and a record per step
  (who, what, rounds, time, cost) so each agent's work and efficiency
  can be read. Each role on it is audited against a senior bar for
  website work and its gaps filled from vetted sources.

### 4kf. Work moves in loops until everyone agrees (owner, 16 Dec)

- **Owner**: "this feels like a real company. It's not just one-way
  communication ... sometimes it takes back and forth communication.
  So it should be like a loop. Everyone need to agree."
- **Decided**: every step of a website order (and any order) runs the
  review loop of `docs/standards/hand-offs.md` ("Points, rounds and
  returns"): reviewers raise points; the maker fixes each or answers
  with a reason; the reviewer closes it or holds it; the step closes
  only when every reviewer has closed its blocking points (all agree).
  After two returns the signer decides, then the signer's lead, then
  the owner. Every point, answer and return is in the step record.

### 4kg. Everything built is tested live on the spot (owner, 16 Dec)

- **Owner**: "whenever you build any function or loop ... you have to
  test it on spot", "tested by code straight away", "come up with a
  scenario ... ping those agents ... check is it functioning properly
  or not. This applies to everything."
- **Decided**: no unit is done on unit tests alone. Every function,
  flow, loop or agent change is proved by a live scenario run the same
  day: the real tool called, the real agents pinged with a realistic
  case, the result checked against what should happen, and the run's
  output (and cost) filed with the unit. The lead re-runs a live
  scenario before accepting a unit, not only the worker's checks.

### 4kh. One shared order file every agent reads (owner, 16 Dec)

- **Owner**: steps are not only review and approval; when a client
  shares details and asks for a website, what the first agents found
  (scraping and analysing the site and everything) "has to be a shared
  knowledge as well with them all, because otherwise how can they
  review stuff that they don't know what is it exactly".
- **Decided**: every order has one shared order file: the client's
  intake and brief, the business read, the website assessment and the
  other onboarding assessments, the research dossier, competitor
  watch, captures of the current site, and every signed-off step so
  far. Every producer and every reviewer on every step is given the
  order file before working, and the step record names the version
  they read. A step without it does not start.

### 4ki. Every client and every job has its own folder (owner, 16 Dec)

- **Owner**: every request or project needs "a folder where everything
  gets there, all results or tests or reviews or ... the whole
  history ... with a job ID", "linked ... with the sign up of the
  account itself": a client signs up before anything proceeds, has
  "his own folder that has subfolders for every job"; today a website,
  tomorrow another service; "everything should be organized". The lead
  designs how.
- **Decided**: sign-up creates the client and its folder. Each request
  opens a job with a readable number under that client. Everything the
  job produces is filed under it: the order file, every step record
  with its points and answers, every version of every deliverable,
  reviews, live test runs, media, costs, and an append-only history of
  what happened, when and by whom. Nothing about a job is stored
  without its job number.

### 4kj. The site-v3 copy changes are approved (owner, 16 Dec)

- **Owner**: "Approve all ten", on the ten client-line changes in
  `docs/reviews/site-v3-copy-review.md` (CP-1, CP-9 to CP-11, AR-7,
  AR-11, AR-15 to AR-18), two of them marked optional.
- **Decided**: all ten apply, optional ones included, with every other
  closed point in that review. Still open with the owner: a phone or
  WhatsApp line near the buttons (G6) and what "Legal" covers (G7);
  nothing is invented for either.

### 4kk. Hero pictures for R1 are approved (owner, 16 Dec)

- **Owner**: "Approve hero pictures": three picture-model calls (about
  0.18 USD) for the R1 hero wide in English and Arabic and the phone
  poster, after the generation specialist approved the prompts.
- **Decided**: the three calls run once each; the creative director
  and the quality reviewer review the results before any page use.

### 4kl. Contact form, our own legal pages, "smart" not "AI" (owner, 16 Dec)

- **Owner**: "the site doesnt show. there is a contact page with a
  form to fill." "legal should be written by you." "which links?"
  "try to avoid AI and mention smart."
- **Decided**: no phone or WhatsApp line on the site (G6 closed). A
  contact page in both languages carries a form; the buttons and
  "Contact" lead to it. The team writes the terms and privacy pages
  (G7 closed), with no claim of compliance, certification or
  regulator acceptance; the privacy notice covers what the form
  collects. Site copy avoids the word "AI" and its Arabic; where a
  word is needed, "smart" (ذكي). This answers the Insurance Brokers
  question: it is not called AI-driven, and neither is Marketing.
  Every link on the page leads to a built page: contact, about,
  marketing, terms and privacy, in English and Arabic.

### 4km. Redo the hero pictures with real product screens (owner, 16 Dec)

- **Owner**: "they look pretty cheap. what prompt was used?", then
  "yea" to the lead's plan: real product screens on the windows of
  the 3D scene, richer light, a prompt that asks for a premium
  product shot, and the creative director judging against premium
  references before page use; three picture calls, about 0.21 USD.
- **Decided**: the three hero pictures are redone that way, once each
  (one redo at most per slot inside the same sum). The creative
  director's picture check gains a premium bar: side by side with
  reference shots, "premium" or "not premium", and "not premium"
  returns the work whatever else passes.

### 4kn. The owner's own Gemini heroes are the bar (owner, 16 Dec)

- **Owner**: "i meant still the random pictures i shared from gemini
  look much better."
- **Decided**: the hero redo (4km) is judged against the owner's four
  pictures (`docs/references/owner-heroes/`), not only against
  outside references. The picture model composes a premium object
  scene in that manner (a glass or metal object carrying floating
  product cards, light threads, rich light) for Marketing and
  Insurance Brokers; it no longer copies a grey clay layout. The site
  stays dark, so the dark pictures (1 and 3) lead. The same three
  calls (4km) apply.

### 4ko. The owner's R1 picture is the base (owner, 16 Dec)

- **Owner**: ran the lead's R1 prompt in Gemini and shared the result
  ("thats what i got").
- **Decided**: that picture (`docs/references/owner-heroes/owner-r1.jpg`)
  is the base of the English wide hero. The picture model edits it to
  fix its few text faults and makes the Arabic wide and the phone
  poster from it, inside the three calls of 4km.

### 4kp. Concept, then prompt, then picture, then design (owner, 16 Dec)

- **Owner**: "then we need to proceed with concepts. once approved,
  they get converted into image generation prompts. and since they
  are editable, we use them for the design."
- **Decided**: the standing way for every website and visual order.
  (1) Concepts in words, approved. (2) Each becomes a picture prompt;
  pictures are made from it directly, with no Blender layout first
  (Blender only when a real object must keep its exact shape). (3)
  The approved picture is changed by edit prompts, never redrawn
  from zero. (4) The page is designed around it: words a visitor
  reads or clicks (headline, buttons, prices, legal lines) are live
  text in code, not pixels; the picture can be split into layers
  (background, objects) for depth and motion. The creative director
  judges each step against the approved concept and the owner's
  references.

### 4kq. The creative director approves; animation follows (owner, 16 Dec)

- **Owner**: "i dont approve, the creative director. and once the
  image generation with the edits are done, the animation concepts
  come in, then they get checked and approved then applied".
- **Decided**: amends 4kp. The creative director (Gemini 4 Carbon,
  4kc), not the owner, approves the concept, the pictures and their
  edits. Then a second round: animation concepts for the approved
  pictures (how the layers move, scroll and enter), written and shown
  as short previews, checked by the reviewers and approved by the
  creative director, then applied to the page. Spend and anything
  that changes what the public sees at launch still come to the owner
  (CLAUDE.md).

### 4kr. Google prepay 10 USD; ElevenLabs on Starter (owner, 16 Dec)

- **Owner**: "google api charged to 10 usd"; "eleven labs upgraded to
  starter package".
- **Decided**: the Google relay prepay holds 10 USD more for Gemini
  reviews and Nano Banana pictures, spent only on approved work and
  logged per job. ElevenLabs is on Starter (the deferred upgrade is
  done): its commercial licence and instant voice cloning are open
  to the sound work. A cloned voice still needs a consented reference
  clip (open with the owner). The service key cannot read the plan
  (no user_read permission); the plan is taken as the owner states.

### 4ks. The current site-v3 design is retired (owner, 16 Dec)

- **Owner**: "what is the agent building. we already said what is
  done already is bad".
- **Decided**: no more work on the current site-v3 look (the live 3D
  scene, its films and its layout). Kept and carried over: the words
  already approved (4kj, 4kl), the contact form logic, the terms,
  privacy, about and marketing text, the link map and the bar checks.
  The page is designed again by 4kp and 4kq: the hero pictures from
  the owner's R1 picture (4ko) are approved by the creative director,
  the page design is built around them, then animation concepts are
  approved and applied. Only the hero worker runs until then.

### 4kt. As many pictures as the site needs (owner, 16 Dec)

- **Owner**: "not only three. whatever is needed to have the perfect
  looking website".
- **Decided**: the picture set covers the whole site, not only the
  hero: hero (English, Arabic, phone), one picture per section and
  page where the design calls for one (Marketing, Insurance Brokers,
  the coming sectors, about, contact), share images, and the layers
  the animation needs. Each follows 4kp and 4kq (prompt from the
  approved concept, edits, creative director approves). Spend is
  drawn from the Google prepay (4kr); the lead holds it to 5 USD for
  this site and reports every call; more comes back to the owner.

### 4ku. Five concepts, five pictures, then the set (owner, 16 Dec)

- **Owner**: "5 concept = 5 images. once approved, then the
  generation will depend on where the pictures will be used and how
  many element is animated".
- **Decided**: amends 4kt. First, five distinct concepts for the
  landing page, one hero picture each (owner: "the concept is
  basically for the landing page"; asked "4? why not 5?", so five new
  concepts; the owner's R1 picture is ranked beside them as the
  benchmark, not counted as one). The creative director approves
  one. Only then is the rest planned: the picture list follows where
  each picture is used on the page and how many elements move (each
  moving element gets its own layer, made by edits on the same base
  so they line up).
- **Owner, same day**: "i need new concepts. it doesnt have to follow what i
  shared", "otherwise i cant test the creativity". The five concepts are free
  in idea, style, palette and light; the owner's pictures are only a bar for
  finish in the ranking, never a style to copy (this narrows 4kn).

### 4kv. Client concept pictures carry a watermark (owner, 16 Dec)

- **Owner**: "later for customers, when we generated these pictures
  for concept, we will add a water mark so they dont download them
  and use them somewhere else".
- **Decided**: every concept picture shown to a client (and every
  other picture shown before it is paid for and approved) is a
  watermarked preview: a visible repeated "MubinFlow · Concept
  preview" mark across the picture in English and Arabic, at reduced
  size (longest side 1600 px), with no clean copy sent. The clean
  original stays in the job's folder and is released only when the
  order is paid and the picture approved. Our own site's pictures
  carry no watermark.
- **Owner, same day**: "those water mark should be done in a very
  smart way so that they cant just use a simple water mark removal
  and remove them. and if we can keep them un downloadable as well".
- **Decided**: no mark is impossible to remove and no page shown on a
  screen is impossible to capture, so the aim is to make reuse not
  worth it and leaks traceable. (1) The visible mark covers the whole
  picture, crosses the subject, and varies per copy (angle, spacing,
  offset, size), so a remover has no single pattern to learn; it
  carries the client and job number. (2) An invisible mark with the
  client and job number is hidden in every preview, so a leaked copy
  names its source. (3) Previews are small and slightly degraded. (4)
  The client sees previews in a viewer, never as a plain file: no
  direct link, links that expire, no right-click or drag save, the
  picture drawn in tiles. Screenshots stay possible; the marks are
  what protects.

### 4kw. Search work adds AEO, AIO and SXO (owner, 16 Dec)

- **Owner**: "also for the seo and geo. i think we need to add AEO,
  AIO and SXO".
- **Decided**: the search service covers five strands, each with its
  own checks, deliverable sections and report lines: SEO (ranking in
  search results), GEO (being cited by generative assistants), AEO
  (being the direct answer: featured snippets, people-also-ask, voice
  and assistant answers), AIO (being included in search engines' own
  generated answers, such as Google's AI Overviews and AI Mode) and
  SXO (search experience: the page a searcher lands on answers the
  intent, loads fast, reads well on a phone and leads to the next
  step). Internal names may use the acronyms; client-facing words on
  our own site follow 4kl (no "AI"), so the strands are described in
  plain words there. No ranking, citation or inclusion is promised.

### 4kx. No more pictures until the concept fault is fixed (owner, 16 Dec)

- **Owner**: "wait before we generate more. i am sure there is a major
  problem in the workflow or knowledge. how did we end up with these?"
- **Decided**: picture spend is paused. Cause found: concepts were
  checked for difference only, never for fit, before money was
  spent; the sector knowledge (software: show the real product) was
  in the creative director's pack but not loaded; the creative
  director's request for a product-screen concept was not acted on;
  and the brief's demand for five different media left room for at
  most one right answer. The fix goes into the code: a fit gate per
  concept, at least three product-led concepts for software, binding
  creative-director feedback, distinctness on idea and composition
  (not medium), and a cheap sketch round before full pictures.

### 4ky. Our own site goes through our own chain (owner, 16 Dec)

- **Owner**: "whoever made these concepts and designed these
  definetely didnt [know] what is the project about".
- **Decided**: true. The lifecycle needs a signed client brief,
  research, strategy, brand and creative direction before any website
  concept; our own site skipped all of it. MubinFlow is opened as
  client zero with its own job folder, and the real agents make the
  chain from the real product screens. The flow tool refuses a
  concept without that chain for every job, ours included. Facts not
  in the repo go to the owner as questions, never invented.

### 4kz. Concepts are approved before any generation (owner, 16 Dec)

- **Owner**: "the concepts themselves have to be checked. so we make
  more than 5 ... the agent keeps preparing until he land with 5
  approved concepts after rectifying whatever comments come in from
  the creative director. and after that the generation can be
  approved."
- **Decided**: the maker writes more than five concepts. The
  creative director reviews each one. The maker fixes or replaces
  each one until five are approved, answering every comment. Only
  then may any picture call run. The flow refuses a generation step
  with fewer than five approved concepts.

### 4la. Every paid call is recorded to final delivery (owner, 16 Dec)

- **Owner**: "there should be someone recording the api usage
  through the whole process all the way up to the final delivery."
- **Decided**: every paid call goes through one metered gateway,
  which writes it to the job's usage file. A failed call is recorded
  too, with its cost marked unknown. A call with no job number, or
  one over the job's cap, is refused. The operations manager is the
  recorder: a usage report at each signed step and at delivery, and
  no delivery without it.

### 4lb. Rejected concepts feed the learning loop (owner, 16 Dec)

- **Owner**: "rejected ones are kept for a reason. cause this will
  assist the loop of learning for the app".
- **Decided**: every concept the creative director rejects or
  returns is kept in the job record and becomes a lesson candidate
  in the existing learning loop (4dt): the concept, the comments,
  what changed, why it failed. Once approved, lessons are shown to
  the concept writer at the start of the next concept task and
  cited. One client's lessons stay with that client. The sketch
  round proposed under 4kx is dropped: it would breach 4db, and the
  concept loop (4kz) is the filter before any picture.

### 4lc. Owner rules must be enforced in the code (owner, 16 Dec)

- **Owner**: "if such mistakes are happening then maybe you are not
  fixing the code as per my instructions".
- **Decided**: partly true. The coded flow held the rules, but the
  lead ran our own site through hand-written briefs that skipped it.
  From now on, no deliverable is made outside the coded flow, our
  own site included (CLAUDE.md, Lead rule 8). Every ledger entry is
  being audited: enforced by a failing test or check, partial, text
  only, missing, or in conflict. The gaps found are then closed
  with tests, and a map from each rule to its test is kept in
  `org/ledger-map/`.

### 4ld. Who sees concepts, who picks pictures (owner, 16 Dec)

- **Owner**: "I wanna see the final approved 5 before generation";
  then: "for our own website, I'm reviewing the concepts and
  everything. For clients ... they select 5 pictures, not concepts.
  ... the senior agent, like the creative director ... is the final
  one who approves, and then the generation happens, and then the
  client sees those 5 images."
- **Decided**: our own site: the owner sees the five approved
  concepts, and generation waits for the owner's go; comments return
  to the loop. Client jobs: the creative director's approval of the
  five concepts is final; the client never sees concepts; after
  generation the client sees the five pictures and selects. A
  concept dropped by the owner or a picture turned down by a client
  becomes a lesson (4lb).

### 4le. Agents adapt case by case; code holds the gates (owner, 16 Dec)

- **Owner**: "Yes, because it's case to case. I cannot put an exact
  script ... the agent who is communicating with the client need to
  adapt. That's why it cannot be a fixed rule."
- **Decided**: settles 4hf against 4kp, 4lc and 4ky. The agents
  decide the content: what the business is, what to ask and how,
  ideas, words, designs. No fixed script, question list or timer.
  The code enforces only the gates: the order of steps, who approves,
  no skipped step, spend recorded and capped, and the rules that must
  never break (prices, no "AI" on our site, UAE only, no claims). A
  gap fix that would script what an agent says or asks is out.
- **Open with the owner**: the owner assumes the agent that talks to
  clients is as capable as the lead. Under 4hg it runs Sonnet; the
  lead runs Opus.

### 4lf. The client-facing agents run the top model (owner, 16 Dec)

- **Owner**: "Yea", to the lead's question of whether the account
  manager and the client-onboarding agent, which talk to clients,
  should run the same top model as the lead.
- **Decided**: account-manager and client-onboarding run Opus, so
  they can adapt each conversation case by case (4le). This extends
  4hg; every other role is unchanged.

### 4lg. The search line names all five parts (owner, 16 Dec)

- **Owner**: "No they all has to be mentioned. "Search" is not
  enough", to the lead's proposal of "Search" as the public name.
- **Decided**: wherever the search service is named to the public or
  a client (site, catalogue, order screens, quotes, reports), all
  five parts are named: SEO, GEO, AEO, AIO and SXO, each with a plain
  line on what it does. No shorter umbrella name stands alone. Arabic
  pages carry the same five, with the plain lines in MSA.

### 4lh. Work in phases: website, search, kit, then social (owner, 16 Dec)

- **Owner**: "now we are in the phase of website. We want to finish
  it, then we'll move to the SEO and stuff related ... Then we will
  finish the business cards and the business kit in general ... the
  last thing we'll move to is the social media content because it's
  the biggest." Zernio and Meta "will be done later".
- **Decided**: the order of work is (1) the website, (2) search (SEO,
  GEO, AEO, AIO, SXO, 4lg), (3) business cards and the business kit,
  (4) social media content, last. Zernio and Meta spend waits for
  phase 4 and is not asked again before then. Gap units that serve a
  later phase wait unless the current phase needs them.

### 4li. Picture spend for our site is approved (owner, 16 Dec)

- **Owner**: "regarding the image generation, yeah, I mean, I'm fine.
  I already said that I charged the model, but you didn't show me
  the concept till now."
- **Decided**: the five pictures for our own site may be generated
  from the Google prepay (4kr), once the owner has seen the five
  concepts the creative director approved and given the go (4ld).
  The lead caps that job at 3 USD through the usage gateway (4la).
  4kx's pause ends at the owner's go, not before.

### 4lj. A concept is a whole landing-page design (owner, 16 Dec)

- **Owner**: "i am waiting for concepts of the landing page design.
  what are these?", after the five hero-picture concepts.
- **Decided**: corrects the lead's reading of 4ku ("one hero picture
  each"). Each of the five concepts is a complete design direction
  for the landing page: the look and feel, layout and section order,
  type, colour, the hero, how the product and our work are shown,
  and what moves. Its one picture is the whole landing page designed
  in that direction (a full-page design image), not a hero scene.
  The five differ as whole designs. The creative director approves
  five; for our own site the owner then gives the go (4ld). The five
  rejected hero-scene concepts become lessons (4lb).

### 4lk. Concepts must beat a plain Gemini chat (owner, 16 Dec)

- **Owner**: "there is something fundamentally wrong in the code", with
  five landing-page concepts a plain Gemini chat drafted on request
  (constellation core, sovereign campus, spatial app dock, bilingual
  multiverse, governance prism): "i am not saying these are ideal but
  definetely much better than what our agent made."
- **Found by the lead**: (1) the concepts were written by Sonnet
  subagents, never by the strong creative model; (2) the chain
  narrowed MubinFlow, a suite (Marketing and Insurance Brokers live,
  six coming), to one feature of Marketing; (3) build-stage rules
  (no cliché, no monolith, real screens only, words never pixels)
  were applied at the idea stage and vetoed every bold idea; (4) many
  fault-finding reviewers pushed every round to the safest idea.
- **Decided**: concept writing and the creative director's judgement
  run on the top creative model through the usage gateway. Ideas come
  first, free of build rules; only fixed facts are checked at the idea
  stage (true product names and status, UAE only, no claims, no "AI"
  in copy, 4le). Build rules apply at the build. A landing-page
  concept must show the suite: the live products and the coming ones.
  Before the owner sees a set, it is judged blind beside the owner's
  Gemini five (docs/references/owner-concepts/) and must not lose.

### 4ll. The fault is the code and the workflow (owner, 16 Dec)

- **Owner**: "no the issue is not in the model. the issue is in the
  code and workflow." Corrects 4lk's model routing: no change of
  writing model is made for this.
- **Found by the lead, in the code and chain**:
  (1) order: `creative-direction` is signed before any concept and
  fixes one idea, one headline and "real unaltered screens" for the
  page, so every concept restates it;
  (2) shape: `marketing-landing-concepts.ts` and the website-concept
  template make a landing concept a picture (idea, device,
  composition, world, prompt) inside one site-wide page map, type and
  palette, so five concepts can differ only as scenery;
  (3) approval: a concept is approved only if it passes its sector
  check, which for software is "Judging a software hero" in
  `sector-technology.md` (real screen, legible at 390 px, swap test,
  stock-look bans on glass, orbs and floating cards), a build-stage
  test run at the idea stage, plus a code floor of three product-led
  concepts;
  (4) distinctness: only exact wording of idea, device and composition
  is compared, never message, headline, layout or palette.
- **Decided**: the five landing concepts are written from the signed
  strategy and brand, before one route is fixed; each is a whole page
  design (4lj) carrying its own idea, message and headline; the idea
  stage checks fixed facts only and the suite (4lk); hero and build
  checks run on the chosen design. The blind check against the
  owner's five (4lk) stays.

### 4lm. The website job flow, client case and test case (owner, 16 Dec)

- **Owner, client case**, in order:
  (1) the client signs up, picks the service, and the intake chat
  starts; the agent asks until it has the required information;
  (2) during that chat the agent opens the client's current website,
  if there is one, and builds its questions from what is there: keep
  or replace the text, who drafts the legal pages; with nothing
  special, the standard legal pages and terms under UAE rules are
  included;
  (3) the chat's collected information goes to a council of agents,
  each on a different model, which brainstorms: the sector, what makes
  the site attractive, what extra value we can give;
  (4) the council drafts the five concepts together, quickly: about
  1 to 2 minutes, 5 at most;
  (5) the generation specialist turns each concept into prompts; the
  pictures are made and shown to the client, who picks one;
  (6) the client is asked: static, 3D or animated; we do that;
  (7) banners, buttons and like details: the agency leads, to suit
  the theme;
  (8) then the website is built.
- **Owner, test case (our own site)**: the same, except sign-up, the
  intake chat with the owner, and payment are skipped. The lead's
  written brief stands in for the chat.
- **Lead's reading**: the website study is part of intake (step 2),
  before any concept, not after creative direction as in the
  client-zero run. 4ld stands: on our own site the owner sees the five
  before pictures are paid for.

### 4ln. Show how the agents really communicate (owner, 16 Dec)

- **Owner**: once the code is sure to match 4lm, show one chart of
  how work moves between the agents, from sign-up to payment, and in
  the same chart prove that each agent can reach its knowledge, rules
  and do's and don'ts.
- **Decided by the lead**: the chart is generated from the code
  (lifecycle files, agent files, packs), never drawn by hand, and a
  test fails when the chart and the code differ. The knowledge proof
  is a live run in which each agent on the path answers from its own
  pack, with the files it read recorded.

### 4lo. Pay after the pick; build, adjust, then deploy live (owner, 16 Dec)

- **Owner**: after the pictures the order is: the client selects one
  picture; the client chooses static, 3D or animated; the client
  pays; only then is the website built. During the build we ask where
  the site is hosted (Cloudflare, a UAE registrar, GoDaddy or other)
  and find a way to connect and host it there. The client asks for
  minor adjustments in the chat; the agent fixes them. When the final
  version is agreed we deploy it live: we do not only hand over files.
- **Lead's reading**: the client's pick is binding (it chooses the
  design), not advisory; the creative director still gates which
  pictures reach the client. Payment gates the build, not the start
  of the job. 4lm and 4lo must hold in code (4lc): each step is a
  gate that refuses a skip, with a test.

### 4lp. Every council member carries the full website knowledge (owner, 16 Dec)

- **Owner**: whoever brainstorms or drafts must have the knowledge,
  the do's and don'ts and the website guidelines the owner sent, not
  one agent only; all our knowledge must be fully reachable, and the
  agents must use it smartly.
- **Found by the lead**: the master web guide (4jg, 4jh) binds only
  the web-developer pack; the creative director's agent file does not
  list it, and a member on another vendor gets no pack at all.
- **Decided by the lead**: one shared website knowledge pack (the
  master guide, avoid lists, minimum bar, premium-site checklist,
  concept lessons, the owner's benchmark) is listed for every role on
  the website path, and the council gives every member, on any
  vendor, the same core: the full do's-and-don'ts list always, plus
  the sections that match the job's sector and stage, chosen by code.
  A member whose run shows no core read is refused (test).

### 4lq. The intake agent converses freely (owner, 16 Dec)

- **Owner**: the owner cannot list every question; the intake chat
  must be a real conversation with the same capabilities as the
  owner's chat with the lead, and better, since the agent holds all
  our knowledge and guidelines.
- **Decided by the lead**: no scripted question list in code. The
  intake agent runs the top model (4lf) with its full packs, the
  shared website guide (4lp), web reading and the site survey, and
  decides what to ask from the client's answers and site. The owner's
  examples (keep or replace text, legal pages) are coverage the agent
  must reach, not a script. Code holds only gates: the chat hands
  over when a second agent, reading the draft brief cold, judges it
  enough to write concepts and build; otherwise its gaps go back into
  the chat as the agent's own next questions.

### 4lr. Branch clean-up is the lead's call (owner, 16 Dec)

- **Owner**: on the old branch `claude/w-client-zero`: "if it's not
  needed, delete it. Why you're asking me?" Deleting a branch the
  lead's work no longer needs is the lead's technical call.

### 4ls. New site and upgrade are two scenarios (owner, 16 Dec)

- **Owner**: some clients have no website; then the job is a new
  site, not an upgrade, and the questions differ.
- **Decided by the lead**: the intake records the scenario, "upgrade"
  or "new". An upgrade runs the site survey and asks from it; a new
  site asks about the business, customers, pages, words and photos
  held, and domain and hosting still to buy. The hand-over reviewer
  judges against the scenario, and the hosting step covers "none
  yet" (the client buys the domain and host; we give the steps).
  Each case has a test and a live run.

### 4lt. Payment is by order, so each order shows its margin (owner, 16 Dec)

- **Owner**: payment should be by order, so that we always know the
  exact margin we made.
- **Found by the lead**: the engine's pay gate knows a paid month per
  client (4ez), and the margin report (`agency-margin.ts`) is per
  piece and per client, not per order.
- **Decided by the lead**: every sale is an order with its own id,
  price and payment; a monthly plan is one order per month. The pay
  gate asks "is this order paid", and every cost entry and metered
  call (4la) carries its order id, so the margin is shown per order:
  price, each cost line, margin and per cent. A cost with no order is
  shown as unassigned, never hidden.

### 4lu. Keep an existing brand; no logo, logo first (owner, 16 Dec)

- **Owner**: if the client has a brand, we maintain it: logo,
  colours and the rest carry on; we never change an existing brand.
  If the client has no logo, we direct them to the logo service
  first, and the website is built from that logo.
- **Decided by the lead**: the intake records the brand source:
  "existing" (logo file, colours, fonts, tone taken from the client
  and their current site, confirmed by the client) or "none". With
  "none" the website job cannot reach concepts until a logo job is
  delivered and approved. Every concept and design must use the
  recorded logo and brand colours; a concept that changes them is
  refused. A full brand-guidelines document is required only when
  the client bought one.

### 4lv. The chart matches the code exactly (owner, 16 Dec)

- **Owner**: the chart has to be as perfect as the code; until it
  is, the job is not done.
- **Found by the lead**: the chart was generated, but whether a step
  was "in code" was hand-written in `tools/lib/flow-map-spec.mjs`
  and went stale after the day's merges with no test failing.
- **Decided by the lead**: every requirement on the chart names the
  file, export and test that do it; the generator checks each one
  and marks a step built or missing by itself. A test fails when a
  named file, export or test is gone, or when the chart file is
  older than the code. The page is drawn from the chart file only.

### 4lw. No per-website budget is set (owner, 16 Dec)

- **Owner**: there is no budget per website; a figure of 100 USD
  quoted in a worker report was a guess, not a decision.
- **Decided by the lead**: no budget figure is recorded or enforced
  per website. Per-run caps for live tests stay the lead's call.

### 4lx. The chart is a flowchart of the real paths (owner, 16 Dec)

- **Owner**: like an organisation chart, with arrows: inquiry, intake
  chat, then a split: has a website or not. With a website, every
  step after it, to payment, final delivery and the domain connected.
  Without one, a second split: has a logo or not. No logo: we send
  the client to the logo service (a link) first; with a logo the
  chat carries on, then the council and the rest, to payment and
  delivery. Every step is labelled with the agent doing it; every
  loop is drawn, and every approval shows who it goes to. It is not
  a picture: it is the code.
- **Decided by the lead**: each split, loop and approval on the chart
  is read from the code that makes it (the lifecycle's conditions,
  the loops' gates, the sign-off fields), never drawn by hand; a
  path the code lacks is drawn red as missing (4lv).
- **Owner, later**: a client with a website already has a logo; do
  not read the owner's words literally where logic fills the gap.
- **Decided by the lead**: on an upgrade the brand is read from the
  current site (logo, colours, fonts) and the client confirms it;
  the logo question is asked only on a new site. An upgrade recorded
  with no brand is refused unless the site survey itself found no
  logo on the site.

### 4ly. The creative director runs on Google's strongest model (owner, 16 Dec)

- **Owner**: the creative director cannot be on Sonnet; it must run
  on Google's strongest Gemini model, because it checks visually.
- **Decided by the lead**: the creative director's runtime model is
  `gemini-4-carbon` (the strongest Gemini model per
  `skills/gemini/platform-map.md`, read 16 Dec), called through the
  Google relay and metered, with the same lean prompt, pack search
  and step tools as any agent. In the council its seat is the Gemini
  member. No Haiku seat on client work (4db). A test fails when the
  runtime file names another model for the role.

### 4lz. "Do you have a website?" is the first question (owner, 16 Dec)

- **Owner**: whether the client has a website is asked at the start
  of the chat, before any requirements, because everything after
  depends on it.
- **Decided by the lead**: the intake records "has a website" (and
  its address) before any other brief item; the chat refuses to
  record requirements, run the survey or read the scenario until it
  is recorded. Everything after branches on it (4ls, 4lx).

### 4lz-a. On an upgrade, ask for the logo file (owner, 16 Dec)

- **Owner**: with a website the logo is there, but we still ask the
  client for the logo file; it is easier than pulling it off the site.
- **Decided by the lead**: on an upgrade the chat asks the client to
  upload the original logo file (vector or large picture), and reads
  the colours and fonts from the site for the client to confirm. The
  copy pulled from the site is kept only as a fallback, recorded as
  such, when the client has no file; the brand source says which.

### 4ma. Cache shared material; batch what is not live (owner, 16 Dec)

- **Owner**: cache the brand material and tool definitions every
  agent of a client shares (90-95% cheaper reads on Claude and
  Gemini); run deliverables that need no live answer (monthly SEO
  audits, keyword clustering, content calendars) through the batch
  endpoints (about half the price).
- **Decided by the lead**: every agent's system prompt and tool list
  stay byte-identical per step, with the client's shared material in
  that cached prefix, on Claude and on Gemini; a test fails when a
  run's prefix changes between runs of a step. A step marked "not
  live" in the lifecycle runs through the batch endpoint when its
  work is a single request, and its cost line says so.

### 4mb. Connecting the domain is one link for the client (owner, 16 Dec)

- **Owner**: deployment must be very simple for the client. They say
  which service they use (GoDaddy, Cloudflare or any other); we send a
  link in the chat; they press it and grant us access (for a time,
  such as 24 hours, or open-ended); the agent then does the domain,
  hosting and link settings itself, checks all is right, and the job
  is done.
- **Decided by the lead**: the hosting step offers, per provider, the
  simplest grant that exists: the Domain Connect standard (one link,
  the client approves our DNS template at their provider; supported
  by GoDaddy, Cloudflare, IONOS and others), else the provider's own
  sign-in grant (OAuth) or a scoped, expiring token, else the
  provider's delegate-access invite. The grant is recorded with its
  scope and expiry; the agent acts only through tools that use it
  (DNS records, hosting link, certificate), every change is logged,
  the live check runs, and the grant is revoked or left to expire
  when the job is delivered. The client never pastes a password.
- **Owner, later**: providers will not accept our template until the
  product is live.
- **Decided by the lead**: the template and link signing are
  prepared but not submitted; until a provider accepts it, the
  provider's own sign-in grant, a scoped expiring token, the
  delegate invite or plain steps are the working path, and the chat
  offers the best of those per provider. Submission waits for the
  owner once the product is live.
- **Owner, later**: until providers approve us, the client gets a
  set-up guide document with pictures.
- **Decided by the lead**: the hosting step sends a per-provider
  set-up guide (English and Arabic), filled with the client's exact
  records and values, each step with its picture of the provider's
  screen; the agent then checks the records and the live site and
  tells the client what is still wrong. The pictures are taken from
  our own provider accounts, never invented.
- **Owner, later**: no general guide: each provider has its own
  (Cloudflare, GoDaddy, Etisalat by e&, du, Tasjeel and the like).
- **Decided by the lead**: one guide per provider, chosen by the
  provider the client names (or the one discovery finds from the
  domain's name servers); a provider with no guide yet gets one made
  for it from that provider's own help pages, checked before it is
  sent, and kept for the next client. No generic guide is sent.

### 4mc. Two more dollars for the council's own-site run (owner, 16 Dec)

- **Owner**: approved USD 2.00 more for the council to run our own
  site again, after the first run gave two concepts with one idea.
- **Decided by the lead**: the unit's live cap becomes 4.50 (2.17
  spent). The rerun waits for the distinctness gate to land in code;
  the invented client's rerun uses what is left.

### 4md. No spending caps until the work is done (owner, 16 Dec)

- **Owner**: "dont put limits till we are done".
- **Decided by the lead**: the units now running (council, delivery
  wiring, chart, adjustments and guides) carry no USD cap. Every paid
  call still goes through `tools/lib/usage.mjs` and is metered, and
  each report states what was spent. The owner is told the total.

### 4me. No human Arabic reviewer; the agents own Arabic quality (owner, 16 Dec)

- **Owner**: "there wont be an arabic reviewer. you have to sort it
  out".
- **Decided by the lead**: no Arabic a client sees waits on, or is
  said to need, a native human reader. Every fixed Arabic text (set-up
  guides, plain "what is still wrong" sentences, job and checkout page
  strings, site copy) is served only with a passing Arabic record:
  the engine's Arabic checks (`marketingCheckArabicText`, bilingual
  equivalence by `arabic-compare`), then the arabic-editor agent's
  review, then a second review by a model of the other family
  (gemini-4-carbon beside a Claude seat); a failed review goes back
  to the writer, and a text with no passing record is not served.
  Live chat replies pass the engine checks before they are sent.
  Modern Standard Arabic; provider screen labels are quoted as the
  provider's own screen shows them.
- **Owner, later**: "you have to find a tool or upgrade the code so we
  sort that".
- **Decided by the lead**: real checking tools go in front of the
  agents, run on our own machine so no text leaves it: Hunspell with
  the Ayaspell Arabic dictionary (spelling), LanguageTool's Arabic
  rules (grammar and style, run as a local server), and CAMeL Tools
  (NYU Abu Dhabi; morphology, used to confirm agreement and MSA
  forms). Each is vetted on known-good and known-bad Arabic before it
  is trusted; a finding from any of them is a fault the agents must
  clear or explain line by line.

### 4mf. Stripe connected; one legal name on every bill (owner, 17 Dec)

- **Owner**: Stripe is connected for every account: live, sandbox
  and test. Every bill is in the trade licence's name, quotesdone
  technologies (Dubai DET licence 1633275). MubinFlow is part of
  QuotesDone Technologies.
- **Decided by the lead**: one Stripe account, the company's; no
  second legal entity. Invoices, receipts and checkout pages name
  quotesdone technologies as the seller, with MubinFlow as the
  product. Tests and live runs use the sandbox; live mode takes real
  money only from real clients once the product is open. No VAT line
  while 4j stands. The account's public profile describes only the
  quotes marketplace today; widening it to the MubinFlow services is
  the owner's call (asked 17 Dec).

### 4mg. A floor of 47 reference sites (owner, 17 Dec)

- **Owner**: gave 47 sites (Granola, Baseten, Voiceflow, Harvey,
  Glean, Clay, Linear, Decagon, Sierra, Lindy, Relevance AI, Dust,
  LangChain, Raycast, Oura, Polène, Arc'teryx, Unimatic, Aardvark
  Book Club, Merit Beauty, Gorgias, Daydream, Delta Cafés, Casa
  Malka, UND NY, Thunderbuns, FineDine, Nothing, Daylight, Shift5,
  Seasats, Attio, Cal.com, ALH Law, Podhurst, Bick Law, One Medical,
  Tia, Parsley Health, Maven Clinic, Northwestern Medicine, Compass,
  Agent Frank, C2 Montréal, and three Awwwards sites: BBF, OFFF Forum,
  Susie Jay) as "our minimum standard... a reference which we can
  never go below".
- **Meaning**: the 4dw set is the ceiling we reach for; this set is
  the floor. No concept and no built site may be judged below the
  floor sites of its sector. Studied for technique in our own words,
  never copied; no picture of theirs is committed.
- **Decided by the lead**: the list lives in code, grouped by sector
  (software and AI, consumer goods, food and drink, law, health,
  property, events and culture), so the council and the reviewers
  load the floor sites of the client's sector. A floor gate compares,
  blind, our concept pictures and our built pages with live captures
  of the sector's floor sites; the judge seat on gemini-4-carbon must
  find ours at least equal on named criteria (type, layout,
  imagery, motion, content clarity, speed), or the work goes back.
  A sector with no floor site uses the whole set.

- **4mh** (2026-12-17) The owner noted that the 47 floor sites (4mg)
  do not cover every sector. Lead's call: workers w-floor-c and
  w-floor-d find three sites per missing sector at the level of the
  owner's set, studied the same way, kept under floor/added/. Each
  added site must pass the floor gate against the owner's set (at
  least their median) or is dropped. Added sites only raise the bar
  and never replace the owner's 47. Until a sector has its own, the
  whole owner set is its floor.

- **4mi** (2026-12-17) Owner: "the references are not just for the
  pictures. its about the layout, colors combination, menus,
  animation,,etc". The floor (4mg, 4mh) covers the whole site: type,
  colour combination, layout, navigation and menus, imagery, motion
  and animation, interaction, content clarity, speed and the phone
  experience. Studies, the makers' inputs and the floor gate all use
  these ten points; built pages are judged on all ten.

- **4mj** (2026-12-17) Owner: "an agent studies them all and from
  that it comes up with a list of stuff that need to be considered.
  basically guidelines". The creative director's agent turns every
  floor study into guidelines: general ones on the ten points (4mi)
  and extra ones per sector, each checkable and backed by the sites.
  A second agent of the other family checks them. The makers work
  from them and the floor gate marks each one met or not met.

- **4ml** (2026-12-17) Owner: "we cancelled the x5 api rule since
  ages". Cost times five (4ch) and cost times twenty (4gr) set no
  price anywhere. Prices are the owner's fixed AED prices (4hj, 4ho)
  and outside talent at their price plus 20% (4hp). The costing
  analyst still works out cost, to show the margin and flag a cost
  above half the price, never to set a price. A change order (4ea)
  is not priced by a multiplier; its price is open, owner's.

- **4mm** (2026-12-17) Owner: "i wont do the pricing now. i need to
  know the actual cost first properly". No price is set or changed
  (the change order of 4ea included) until each service's real cost
  is measured: every paid call logged before it is sent, timed-out
  calls at their full likely cost, caching and thinking limits in
  place. Gemini runs only when the lead opens the relay for one named
  run with a cap.

- **4mn** (2026-12-17) Owner, on the Arabic check: "no need for that.
  check it with opus". The second check of every Arabic record (4me)
  is made by Claude Opus, not Gemini. Claude Sonnet still writes it.
  The Arabic seats are read from org/runtime.json; no Gemini call is
  made for Arabic.

- **4mo** (2026-12-17) Owner: "gemini only role is the creative
  director." A Gemini model is called only for the creative director's
  seat (its own work, its council seat, its reviews and gates). No
  other role calls Gemini, for text, checks, transcription, watching
  or listening; they use Claude or a non-Gemini service. Google's
  picture and film generators are tools, not roles; Arabic never goes
  to any Google model (4mn).

- **4mp** (2026-12-17) Owner: "and if google neon helps with seo
  better than sonnet then we can use it there". The one possible
  exception to 4mo: the SEO specialist may use Gemini Neon only if a
  blind comparison on real SEO tasks shows Neon better than Sonnet,
  filed in the repository; until then it stays on Claude. Arabic SEO
  work never goes to Gemini (4mn).

- **4mq** (2026-12-17) Owner: "Do the runs only when you are 100%
  sure there wont be any interruptions. This is a rule". No paid run
  starts until everything that can stop it has been proven first, at
  no cost: a full rehearsal of the same order with scripted answers
  passes every gate and the record step; every input check the run
  would make has passed; the cap covers the worst case of the whole
  run; and each step can repair a slip and resume from the last
  finished step, so a fault costs one call, never the run. The code
  refuses a paid run that lacks any of these.

- **4mr** (2026-12-17) Owner, on the order of the runs: "shouldnt the
  floor guidelines run happen before the council ?", then "Start
  floor run" (cap USD 9, worst case USD 8.60) and "it should have
  been in the code as its part of the workflow so fix that in
  parallel". The floor guidelines are a step of the website order
  flow before the council: `next` names it while the sector has no
  guidelines, and the council is refused until they exist.

- **4ms** (2026-12-17) Owner: "the floor guidelines are not used only
  as a reference per sector. they are also about the website design
  quality standards. so even if there is a client with no sector
  related in the guidelines, that shouldnt be a problem". The general
  guidelines are the design quality standards for every client; a
  sector's guidelines are extras. A client whose sector has no extras
  works from the general set and is never held for it; the flow sends
  an order to the floor step only when no accepted set exists.

- **4mt** (2026-12-17) Owner: "i dont want us copying these websites
  which are used as a reference and then just change colors and logo
  with the client ones. the whole point is that i am trying to let
  the agents raise their standards of work and knowledge so we have
  professional top quality designs and service". The floor and
  reference sites teach principles; they are never a template. A
  concept or built page that reads as a reference site re-skinned
  (its layout, section order or composition kept, colours and logo
  swapped) goes back, however good it looks. Checked in code twice:
  the floor gate's judge names any reference ours re-skins, and a
  free layout fingerprint compares our page with every capture.

- **4mu** (2026-12-17) Owner: "if the floor run can avoid gemini that
  would be better". The floor guidelines are written by Claude Sonnet
  and checked by Claude Opus (as 4mn); no Gemini call in that step.
  This narrows 4mj's "creative director's agent, other family check"
  for this step only.

- **4mv** (2026-12-17) Owner: "i have 10 usd left in the balance which
  i just recharged now and i want it to be enough till we finish the
  whole website design", then: "that 10 usd is not for the code ...
  thats not a technical matter". A business fact for the lead, not a
  code rule: the lead plans the Google spend of the remaining website
  design to fit USD 10 and shows it before each paid run. The budget
  gate built for it was removed.

- **4mw** (2026-12-17) Owner: "Treat these reference websites as the
  minimum acceptable quality threshold (the floor, not the ceiling).
  Analyze their layout, visual hierarchy, and polish as your
  baseline, and generate a design that noticeably exceeds them in
  aesthetics, usability, and originality". The floor gate's pass
  moves from "not below the floor" to "noticeably above it": ours is
  at least the best floor site shown on every point, and at least one
  point (of ten) above the best on aesthetics, usability and
  originality, each judged blind. The makers are told the same.

- **4mx** (2026-12-17) Owner: "nothing i say stay in ledger only. it
  has to be built in the code. this is a rule". Every owner entry in
  this ledger is built into code: a test or check that fails when it
  is broken, mapped in org/ledger-map/. A check in `npm run check`
  fails on any entry with no map, on any rule graded other than
  enforced that is not on the debt list, and on a debt list that
  grows or passes its date. The debt list holds today's unbuilt rules
  and only shrinks until it is empty.

- **4my** (2026-12-17) Owner: "quotesdone technologies is a software
  development company and "quotesdone" "mubinflow" "suno" are just
  products of it". The company is described as a software development
  company; QuotesDone, MubinFlow and Suno are its products. Any text
  that names the seller (Stripe profile, invoices, the site's legal
  lines) follows this.

- **4mz** (2026-12-17) Owner: "stripe done" (the public description
  now names the company as a software development company with its
  products, 4my) and "with opus and sonnet cost i have no issues".
  Claude seats may run within a cap that covers their worst case
  without asking again; the floor run's cap is USD 15. Google spend
  stays within the owner's USD 10 (4mv).

- **4na** (2026-12-17) Owner: "through testing lest finish everything
  with claude models. once app is live we will switch creative
  director to neon", then "for image generations its fine to use nano
  banana though". Until the app is live, every text seat is a Claude
  model: the creative director sits on Claude Opus, and the council,
  judges and checkers use Claude models (different models where a
  second opinion is needed). No Gemini text call is made. Picture
  generation may use Nano Banana. Going live switches the creative
  director back to gemini-4-neon in one place.

- **4nb** (2026-12-17) Owner: "actually even after testing. lets keep
  it claude models only for the reasoning, judgement and logic". 4na
  holds for good, not only until launch: every seat that reasons,
  judges or decides is a Claude model, the creative director on
  Claude Opus included, and there is no switch back to Neon. Google
  models are used only to make pictures (Nano Banana) and films, and
  as engines measured by ai-visibility work. This supersedes 4mk
  (Neon creative director), 4mo and 4mp (Neon for SEO).

- **4nc** (2026-12-17) Owner: "and i think in some areas we can even
  use haiku when its a very simple mechanical task". Claude Haiku 5.5
  may sit on a seat whose work is plainly mechanical (reformatting,
  extracting fields, counting, filling a fixed template). It never
  sits on a seat that reasons, judges, writes for the public or
  decides. The mechanical seats are listed in code, and a test fails
  when Haiku sits anywhere else.

- **4nd** (2026-12-17) Owner: "also i said clearly to remove caps and
  limits till we finish the build" and "my only issue was gemini cause
  i kept adding every few hours". Until the build is finished, Claude
  seats run with no money cap and no cost ceiling, per call or per job;
  spend is still metered and reported. Google (Gemini) spend stays
  capped. Rehearsal, input checks, kept answers and resume (4mq) stay:
  they guard against interruption, not money. Corrects the lead's
  reading of 4mz as "a cap over the worst case".

- **4ne** (2026-12-17) Owner: "my details should be hidden anyway cause
  it will be shared with customers". Every guide or picture a client
  sees shows none of our own details: no domain, account name, date,
  record or address of ours. Screens taken in our accounts are masked
  before any client sees them. Owner, later the same day: "dont
  remove them. just hide the details": the original screens stay in
  the repository; only masked copies reach a client. Then: "once you
  are done and have the clean guide with no details you can delete
  whatever": once the masked guides are accepted, the lead may delete
  the original screens.

- **4nf** (2026-12-17) Owner: "the guide should be done clear enough so
  even customers with low IQ would be able to apply it". A domain guide
  is written for the least technical client: one action per step, short
  plain sentences, no unexplained term, the exact button or field named
  as the screen shows it, and a picture of that screen where we have
  one. A plain reader must be able to finish it without guessing.

- **4ng** (2026-12-17) Owner: "how can we match this company in
  websites design. i seriously like their stuff: https://horizonx.so/".
  The lead's reading: horizonx.so joins the floor reference sites as a
  design-level reference for every client (no sector), studied like
  the others, so our sites must meet or exceed its craft (4mw): large
  tight headlines, generous white space, a curved 3D card gallery,
  live shader objects and film thumbnails, soft pill controls. Its
  effects are built by us, never copied or re-skinned (4mt), and no
  kit of theirs is bought without the owner.
  Owner, then: "of course i dont wanna subscribe. but if they can do
  such stuff, we have to beat them". No subscription. We build our own
  library of live effects (shaders, 3D galleries, glass, film) that
  the web developer uses, and each is judged against HorizonX's and
  must score above it.

- **4nh** (2026-12-17) Owner: "i dont wanna find a single website
  design provider better than us". The aim is the best website design
  provider there is, not one of the good ones. The lead's reading: a
  list of rival providers (studios, template and effect libraries,
  agencies; HorizonX first) is kept in code; each of our live effects
  and each concept is judged beside the rivals' best work by the floor
  judge, and must score above every one of them before it reaches a
  client. Where a rival wins, that is a gap with a unit to close it.

- **4ni** (2026-12-17) Owner: "are these commercial free? shadcn/ui +
  Aceternity UI. if yes then add them to our knowledge and library".
  Checked on 2026-12-17: shadcn/ui is MIT (commercial use allowed,
  notice kept). Aceternity UI's free components carry no licence file
  (only its paid Pro has a licence), so nothing of it is copied: we
  study its effects and build our own (4dg), judged above it (4nh).
  shadcn/ui becomes the base component layer of the web developer's
  library and pack.

- **4nj** (2026-12-17) Owner: "in terms of SEO, GEO, ETC. we need to
  beat these guys": seosherpa.com, ayrank.com, digitalgravity.ae,
  seotechexperts.ae, mutant.ae. The lead's reading: these five are the
  search rivals, kept in code. What each offers and shows (services,
  methods, case results, their own sites' search health and how often
  AI answers name them) is studied and held as a capability matrix;
  our seo-specialist and ai-search work must match or beat every row,
  and a test fails on any row a rival holds that we do not.

- **4nk** (2026-12-17) Owner: "for logos and business kit we need to
  beat these": looka.com, brandmark.io, brandcrowd.com, blinq.me,
  hihello.com, skyne.com, marrow.red, vowels.ae, aimstyle.com. The
  lead's reading: these nine are the logo, brand-kit and business-kit
  rivals (logo makers, digital business cards, UAE brand studios),
  kept in code. Each rival's offer and output is studied and held as
  a capability matrix; our logo-designer and business-kit-designer
  work and the vector-kit, brand-kit and business-kit packages must
  match or beat every row (4nh), and a test fails on any row a rival
  holds that we do not.

- **4nl** (2026-12-17) Owner handed over a benchmark of horizonx.so
  and a blueprint for beating it, filed as
  `docs/direction/horizonx-blueprint.md`. The lead's reading: it is
  direction under 4ng and 4nh, not a spec to copy. Its scorecard
  (section 12: thirteen capability rows and twelve 0-5 project
  scores) and its hard gates (broken build, broken route, dead
  primary action, severe accessibility fault, exposed secret,
  unverified integration) join the rivals judgement in code, and a
  test fails on a row we do not hold or a gate not wired.

- **4nm** (2026-12-17) Owner: "for social media we need to beat
  these": feedbird.com, mixbloom.com, lyfemarketing.com,
  99dollarsocial.com, superside.com, vaynermedia.com, wearesocial.com,
  jellyfish.com, monks.com, whalar.com, viralnation.com,
  ignitesocialmedia.com, ogilvy.com, edelman.com. The lead's reading:
  these fourteen are the social media rivals (low-cost managed social,
  creative-as-a-service, creator and influencer firms, global
  networks), kept in code with a capability matrix; our social work
  must match or beat every row (4nh), a test fails on a row we lack.
  Global rivals are studied for what they offer, not for their
  markets: our packs stay UAE only (4fq).

- **4nn** (2026-12-17) Owner handed over "Autonomous AI Company -
  Master Build Plan", filed as `docs/direction/master-build-plan.md`:
  "this would help you to understand what i have in mind". The lead's
  reading: it is the target picture, read with the rules already here,
  not a replacement for them. It fits our release model: the client's
  one-time settings are the standing release (no person releases each
  piece, no internal staff in delivery), and the system fails closed
  and tells the client when it cannot act. Where it adds to the
  ledger (one client business record shared by every service, a
  policy gate before every outside action, green/amber/red risk
  states, a client autonomy panel, the four studios, the first
  release bundle) it is built by units in order, each with tests.
  Its other markets stay out (4fq). Phase 0 first: a gap map of the
  repository against the plan and a ranked backlog.

- **4no** (2026-12-17) Owner, answering whether the system may give
  credits or refunds: "no credits or refunds because the api cost was
  paid already. and our terms and conditions should be extremely
  clear about it. if someone is asking for a service and we do it,
  and he gets one minor revision free and thats it. cause already the
  chat should include a proof of what he selected and requested. so
  if we match that then i see no reason for a refund since we
  delivered our end of the deal". Meaning: no agent, flow or policy
  issues a credit or a refund, on any service; the master plan's
  credit and refund line (4nn) does not apply. The price holds one
  minor revision (4ea); anything more is a change order. The order
  chat keeps, unchanged, what the client selected and asked for, and
  delivery is checked against that record. The terms say all of this
  in plain English and Arabic, and the client accepts them before
  paying. Where a law gives the client a right, the law prevails
  `[judgment]`; no claim of legal compliance is made. The older line
  "A refund can be partial" (4a-era billing) and the operator refund
  for a dropped piece give way: a dropped piece is replaced (4ea,
  "no excuse").

- **4np** (2026-12-17) Owner: "the backup method for all those PDF
  guides is that we ask the client for username and password
  credentials, and the agent would open the browser, log in, and do
  everything ... if someone is saying that I'm not able to do that or
  I'm lost ... there should be a help guide, like help widget, so
  people can raise a complaint or something." Meaning, with the
  lead's technical calls:
  - Order of paths at the hosting step: the provider's grant or
    delegate invite (4lo above), then the picture guide (4ne, 4nf),
    then, when the client says they are stuck or asks for it, the
    assisted path: the client gives their provider login and the
    agent signs in through a real browser and does the steps itself.
    This amends "the client never pastes a password" for this one
    path only.
  - The login is never typed into the chat. It goes through a
    one-time secure form, is stored encrypted, is readable only by
    the hosting tool, never reaches a model prompt, a log or a
    screenshot, and is deleted when the job is checked live or after
    24 hours, whichever is first. A sign-in code (2FA) is asked of
    the client live and not kept. The agent touches only the domain
    and hosting pages it needs; every action is logged with a masked
    screenshot, and the client is told what was done and advised to
    change the password afterwards.
  - A help widget on every client page: "I'm stuck" and "raise a
    complaint", each opening a ticket on the job with the page, the
    step and the client's words; a stuck ticket at the hosting step
    offers the assisted path; a complaint follows the complaint rules
    already in the ledger.

- **4nq** (2026-12-17) Owner, on UGC under 4no: "for ugc the client
  can share a common request as per the criteria he needs so after
  who ever approves, then the client payment will be released
  otherwise it will be reversed". Meaning: the client posts one open
  request with their criteria to all matching creators. The client's
  payment is held, not taken, while the request is open. When a
  creator accepts it, the payment is released into the job (held by
  the agency for the payout as 4gb says). If no creator accepts by
  the deadline, the hold is reversed: the money never left the
  client, so this is not a refund and 4no stands with no exception.
  A creator who accepts and then does not respond (4gb, 3 working
  days) is warned or banned as 4gb says, and the request reopens to
  the other matching creators under the same deadline rule. This
  replaces 4gb's "refunded in full" line.

- **4nr** (2026-12-17) Owner, asked whether to answer the USD 99 a
  month social offers with a cheap entry plan: "we dont have monthly
  plans. its per job and our packages". Meaning: we sell per job and
  as our packages; there is no monthly plan, subscription or
  month-to-month contract, and no cheap entry plan. Code, prices,
  terms, packs and pages that offer or assume a monthly plan (4lt "a
  monthly plan is one order per month", the paid-month pay gate,
  plan sizing per month) change to per job and package. Rival rows
  for monthly plans are declined, not gaps.
- **Owner, same day**: "we will decide those later once i get the
  actual cost of each service". Meaning: package and job prices, and
  whether any small entry package exists, wait for the measured cost
  of each service; nothing is priced against the rivals' offers now.

- **4ns** (2026-12-17) Owner, on our sample digital card page:
  "extremely cheap design. are you checking the references i am
  sharing?", "i seriously feel like you dont actually check", and
  "visuals are far more important than text". Finding: the brand,
  social and SEO rival studies read the rivals' pages as text
  (prices, features) and captured none of their visuals, so the
  "beat" scores said nothing about how our work looks. Meaning:
  every rival or reference study captures the rival's actual
  visuals (screenshots of the product pages and of the delivered
  work they show, phone and desktop) before anything is scored;
  visual quality is scored first and weighs most; no unit may claim
  to match or beat a rival on design without a side-by-side picture
  of ours against theirs, reviewed by the lead by eye. Text facts
  (prices, features) are secondary. A rival that blocks capture is
  marked "not seen", never scored as beaten.

- **4nt** (2026-12-17) Owner: "from now on never generate or build
  for me anything that has visuals below any of the whole reference
  list that i shared. its totally un acceptable. and the agents
  should also thinking like beginners". Read as: the agents think
  like beginners now, and must not. Meaning:
  1. The floor is the whole reference list, not three sites: every
     rival and reference site the owner has named (website design,
     SEO, logo and business kit, social, HorizonX), grouped by the
     kind of work. Every visual piece we make (page, concept, logo,
     kit file, card page, post, story, ad, report, deck, guide,
     email) is judged beside the references of its kind and must be
     at or above every one of them (4mg rules: every point at least
     the best reference; aesthetics, usability and originality above
     it by the margin).
  2. Nothing visual is shown to the owner or a client, or delivered,
     without a passing verdict; this holds for the lead too.
  3. Every agent that makes or reviews visual work thinks and checks
     as the senior practitioner the references show: it names the
     references it is measured against before it starts, compares
     its draft to them before hand-off, and rejects its own
     beginner-level work (plain lists, default type, stock layouts,
     no imagery, weak hierarchy).

- **4nu** (2026-12-17) Owner: "once you finish a category i need a
  confirmation that i has been studied fully from aspects including
  text, visuals, motion, icons, texture, templates, menus,,,etc and
  now its fully injected to the code in a way the agents will use it
  as a reference that they can never go below." Meaning: a category
  of references (website, SEO, brand and card, social, and any later
  one) is closed only when every reference in it is studied on every
  aspect: text and copy, visuals and imagery, type, colour, layout
  and grid, motion, icons, texture and surface, templates and
  repeated formats, menus and navigation (desktop, phone, footer),
  interaction and states, forms, Arabic and right-to-left where
  shown, speed and the phone experience. Each aspect per reference
  has evidence (pictures, a recording for motion, notes) or is
  marked absent from that site with a reason. Then the category is
  injected: the floor gate and the agents' reference routine read it,
  a test proves an agent and the gate use it, and a piece below it
  fails. The lead then sends the owner a confirmation per category,
  produced by code from those checks, never written by hand.

- **4nv** (2026-12-17) Owner, on the USD 2 image cap for the card
  samples and the rival captures: "no cap. i need everything
  captured". Meaning: no spending cap on studying the references or
  on the sample pictures our own visual work needs during the build;
  the metered gateway still records every call, with a high ceiling
  kept only as a guard against a runaway loop (it is not a budget),
  and spend is reported. "Everything captured" widens 4nu: each
  reference is captured across all of its public pages that differ
  in kind (home, every service or product page, work, case studies,
  pricing, about, blog article, contact, footer and menus), phone and
  desktop, first screen and full page, with motion recorded, not one
  home page and one sample.

- **4nw** (2026-12-17) Owner, on the rival pictures their local
  session committed to the public branch `claude/owner-captures`:
  "Delete branch after". Meaning: once the study holds those pictures
  untracked (checked against `lab/owner-captures/pictures.sha256`),
  the lead deletes that branch from the public repository. A one-off
  approval; 4mg already rules that no rival picture is committed.

- **4nx** (2026-12-17) Owner, on keeping rival media off the public
  repository while still studying it: "fine do a seperate private repo
  that the agents have access to and keep the media there". Meaning:
  rival pictures and videos live in the private repository
  `ahmadmhdnabilalzain-bot/MubinFlow-References`, each at the same path
  it has here; this public repository keeps only what was learned (the
  aspects, guidelines and gates) and the `lab/*/*.sha256` lists that
  name every held file. Agents pull the media from there to study or
  judge, check each file against its hash, and push new captures there,
  never here. The owner created the repository; the lead holds 263
  pictures there as of this entry.

- **4ny** (2026-12-17) Owner: "just make sure always the knowledge,
  references and whatever needed information is accessible and
  utilized in the way it supposed to be". Meaning: every agent, gate
  and judge that makes or checks a piece reaches the knowledge packs,
  the floor guidelines and the reference pictures it needs before it
  acts, and refuses to act when one is missing; it never runs on a
  partial set. Rival media is fetched from the private references
  repository (4nx) by hash, automatically.
- **4nz** (2026-12-17) Owner: the learning library "is definitely
  important" but "it's still early to build it now. We have to finish
  the build fully and make sure that we are done with these categories,
  and then this thing can be built." Meaning: after the four categories
  (website, SEO, brand, social) are certified, build the learning
  library: every piece that passes the bar, every lesson from a
  rejection, and every client choice kept with the options the client
  did not pick, so the agents learn why a client chose one over the
  others ("reverse engineer his decision") and start from the agency's
  own proven work, as a doctor stops opening the textbook for every
  answer. The final check against the reference list stays (4nt).
  Until then, no option shown to a client is ever deleted.
- **4oa** (2026-12-17) Owner: "for horizonx its not just pictures.
  those guys have many things", "you need to confirm to me that our
  agents can do anything horizonx claim to do", "no matter how complex
  and advanced the designs are". Meaning: every thing HorizonX offers
  (all /explore items, collections, families, editors, the agent
  interface, exports, sounds, 3D) and every claim it makes about what
  it can do is listed, captured and held by a file of ours that really
  does it, or carried as a named gap with its unit until closed. The
  lead confirms to the owner only from that list, with the proof for
  each row; complexity is never a reason to leave a row out.
- **4ob** (2026-12-17) Owner approved USD 15 more model spend for
  judging round 5 of the app-screen redesign (w-app-design): phone
  home screen first, plan and figures only if it clearly rises. A
  one-off spend approval, not a standing rule.
- **4oc** (2026-12-17) Owner: "Approve both". Approved USD 15.50 more
  model spend: USD 15 for judging round 6 of the app-screen redesign,
  and about USD 0.50 to judge the effects helix, sculpt, glow and star
  and the rebuilt film against their rivals (4nh). A one-off spend
  approval, not a standing rule.
- **4od** (2026-12-17) Owner: "Approve both", then "skip them".
  A reference picture the
  source refuses to serve (a bot check or 403) may be left out of a
  judging gate only when it is recorded in a dated list with its
  reason, and the gate names each one it leaves out. Any other missing
  reference still stops the run (4ny). We never get round the refusal.
- **4oe** (2026-12-17) Owner: "10 usd recharged". The Google prepaid
  credit for pictures (Nano Banana, via the relay) was topped up by
  USD 10 after it ran out mid-round. A fact, not a rule.
- **4of** (2026-12-17) Owner: "no cap for judging since you are using
  claude models here". Restates 4nd for judging: Claude judging runs
  with no money cap; it is metered and reported.
- **4og** (2026-12-18) Owner, on tea-house posts that carried dental
  pictures: "so all the previous judgement was wrong since they never
  check if the post is actually logical" and "how would the agent
  generate such picture at the first place?". Rule: every judged
  piece must make sense: each picture shows the business and subject
  named in its copy, and a judge fails any piece where it does not,
  whatever its other scores. A verdict made without that check is not
  a pass; past passes are judged again with it. Pictures are made
  through the flow from the business's own brief and carry the
  business they were made for; a template takes only pictures made
  for its business.
- **4oh** (2026-12-18) Owner proposed a creative-director rubric
  (hook and big idea, narrative arc, brand distinctiveness and art
  direction, copy punch and voice, proof and risk reversal, editorial
  restraint; deductions for a template look, buzzword headlines,
  clutter and passive calls to action; a critique per category, the
  score math and three creative-director notes), then: "do what you
  think is best. eventually i need the judgement to cover all
  aspects. otherwise he is not acting like a creative director".
  Rule: the judge covers every aspect a creative director would,
  copy and story as well as the look. Each verdict gives a critique
  per aspect, its score math and three creative-director notes. A
  piece passes only when it beats the references (4nt) and clears
  the rubric. Countable faults (buzzwords, headline length, passive
  calls to action, focal points) are counted by code, in English and
  Arabic. Proof is never invented: no real result means the proof
  aspect is not applicable. Aspects that a piece cannot have (copy in
  a background effect) are not applicable for it, never scored
  zero. Past passes are judged again with the rubric.
- **4oi** (2026-12-18) Owner: "when the judge is scoring something,
  is he informing the agent who generated what was the mistake? are
  you sure they are in a loop communication and wiring?" and "the
  standards that the judge is following need to be applied to the
  agent generating and who ever is involved cause that would reduce
  the amount of errors". Found: the judges write verdicts with
  reasons, and the live flow only blocks on them; no code hands the
  reasons back to the maker. Rule: in the live flow, a piece the
  judge sends back goes back to the agent that made it, with the
  judge's reasons, per-aspect shortfalls and creative-director notes
  in its next input, and is judged again, up to the round limit, then
  held for the operator. Every maker, reviewer and anyone else on the
  piece works from the same standards the judge uses (aspects,
  rubric, deductions, picture fit, the references) from the start.
- **4oj** (2026-12-18) Owner: "i think we need to hold on judging
  for a while". All paid judge calls (floor, scroll-set, pair,
  effects, logo, picture-fit) are held until the owner lifts the
  hold. Building and fixture tests go on; work that needs a judged
  round stops at "ready to judge". A standing instruction until
  lifted.
- **4ok** (2026-12-18) Owner: "i dont want judging anymore until i
  am confident the wiring is done correctly and the other agents are
  briefed based on the judge parameters and benchmark". Rule: the
  judging hold (4oj) is enforced in code and lifts only on the
  owner's word, after (a) the judge-to-maker loop is wired in the
  live flow (4oi) and (b) every maker, reviewer and worker brief is
  built from the judge's parameters and benchmark (aspects, rubric,
  deductions, picture fit, the references). The lead shows the owner
  the wiring and the briefing before asking.
- **4ol** (2026-12-18) Owner: "knowledge is shared, the only
  difference is that the judge is on opus which makes him a bit
  sharper in notes and reviews". Rule: the judge and the agents who
  make and review a piece draw on the same knowledge (the same packs,
  standards, references and benchmark); the judge differs only in
  running on the Opus seat. No judge has knowledge a maker lacks.
- **4om** (2026-12-18) Owner: "once all currents builds are passed,
  green and merged update me again. no more judging till i say so"
  and "current builds wont hold their job for judging. instead the
  skip that part". Current units skip their judging steps, finish
  the build with its tests and an unjudged live run, and report done;
  rows that needed a verdict stay gaps marked "not judged (4oj)". The
  lead merges every unit once green and then reports to the owner.
- **4on** (2026-12-18) Owner: knowledge for one service (social media,
  say) "doesnt need to be triggered if a client is doing a website".
  Rule: an agent opens only the packs of the job's services plus the
  shared ones; no fallback to all packs. Unit w-pack-scope.
- **4oo** (2026-12-18) Owner: "whatever you told you will fix now do it
  then prove it". Fact: the fixes reported on 18 Dec (shared judge and
  maker knowledge, the judge loop, service-scoped packs, the rival
  picture check) each end in a test and a live run shown to the owner.
- **4op** (2026-12-18) Owner: "all previous judging scores are invalid".
  Rule: no verdict dated before the cut counts anywhere (rows, gates,
  wins, floor passes); old scores stay as history only. Unit
  w-void-verdicts.
- **4oq** (2026-12-18) Owner: "fix the business sector label. it will
  save tokens". Rule: every reference carries its sector, and agents
  and judges look references up by kind, sector and aspect instead of
  reading them all. Unit w-ref-sector.
- **4or** (2026-12-18) Owner: Gemini Flash "should watch all the
  videos and mention a detailed description of them so that opus can
  read them", once for the reference library when it is complete, and
  for every client video a project involves; "frames for me dont make
  sense". Rule: motion is judged by Opus from Gemini Flash's written
  description plus figures measured by code (frame rate, duration,
  dropped frames); Gemini judges nothing. A narrow exception to 4na.
  Unit w-motion-notes.
- **4os** (2026-12-18) Owner: "you need to set a minimum length". Rule:
  a description has at least 300 words, plus 150 for every 10 seconds
  after the first 20; its timeline leaves no gap over 2 seconds; every
  fixed section is filled. One that falls short is redone, not used.
- **4ot** (2026-12-18) Owner: the 4or and 4os rule "applies to anything
  we have in videos no matter what service it is". Fact: every video in
  every service (social, ads, UGC, film, website and app recordings,
  effects, shaders, cursors, motion), ours and references alike.
- **4ou** (2026-12-18) Owner: the description is "literally a full
  breakdown of the video ... length with caption, hooks, transition
  details, effects, sfx, vfx, literally everything". Rule: every note
  carries the full section list (unit w-motion-notes); "none" only
  where code confirms it; Arabic words are read by Claude, not Gemini.
- **4ov** (2026-12-18) Owner, on the second test video (a product
  launch film, kept in the private repo as
  lab/owner-tests/videos/gpt-astra-intro.mp4): "gpt astra video is a
  very good reference for the quality". Rule: it joins the reference
  floor for every video kind (story, ad, video-deliverable), with its
  motion note (4or) as its evidence, so every video we make is judged
  beside it. Unit w-motion-notes.
- **4ow** (2026-12-18) Owner, on a third film (a 28 s product film,
  kept in the private repo as
  lab/owner-tests/videos/solace-agent-mesh.mp4): "this one is also
  good for test with google and as a reference". Fact: it joins the
  Gemini test set (4or) and the video reference floor under 4ov, with
  the same note-as-evidence check; 4ov's test covers both films.
- **4ox** (2026-12-18) Owner: "since google is used for videos study,
  make sure sonnet or opus are not wasting tokens by splitting into
  frames". Rule: no Claude call receives frames cut from a video;
  Claude reads the Gemini note and the code-measured figures only.
  One narrow exception, from 4na: a cropped still of each on-screen
  Arabic caption, so Claude, not Gemini, reads the Arabic words.
  Every frame path (claude-ask filmFrames, floor-run, viewer-av,
  ig-study, beat-gate) is removed or routed to notes, and a test
  fails if any Claude input carries video frames. Unit w-motion-notes.
- **4oy** (2026-12-18) Owner, on what the Gemini note hands to Opus
  or Sonnet: first six parts (format and style anchor, colour and
  lighting, time-coded choreography, camera and lens, typography and
  assets, synced sound), then "actually this way better even", a
  seven-part sheet that replaces them: (1) visual anchors: opening
  frame, end frame, style and texture; (2) canvas and delivery: aspect
  ratio, safe zones (critical action in the centre 70%), duration and
  tempo; (3) locked art direction: background, surface and one accent
  colour as hex, material and lighting physics, environment; (4)
  second-by-second choreography: hook 0-2 s, core action, settle and
  lock-up in the last 2 s, with motion physics verbs; (5) virtual
  camera: rig and move kept apart from object motion, lens and depth;
  (6) typography: exact on-screen words in quotes, entry and exit,
  words baked in versus overlay space left; (7) audio: impact cues
  with timestamps, music bed tempo (BPM) and instruments. Rule: every
  motion note is written as this sheet, on top of the 4ou sections;
  figures (aspect, duration, cuts, loudness) stay measured by code;
  Arabic words stay with Claude (4na). The same sheet is the brief
  our video makers hand to a video model, so judge and makers share
  it (4ol). Unit w-motion-notes (notes); maker brief: w-video-brief.
- **4oz** (2026-12-18) Owner: the 4oy sheet is "for motion graphics.
  and these could also be used for other types", giving a universal
  pre-production sheet for live-action, UGC and cinematic video:
  archetype; continuity anchors (start frame, talent, product,
  location); subject, wardrobe and performance; cinematography (lens,
  move, lighting, grade); time-coded action and dialogue (about 2.5
  words a second at most); audio (voice, foley, room); realism
  guardrails; a pre-flight checklist. Rule: a note names the archetype
  and writes the matching sheet (both for a mixed film, by time
  range); makers brief video models with the same sheet. Text in
  docs/standards/video-sheets.md. Units w-motion-notes and
  w-video-brief.
- **4pa** (2026-12-18) Owner: "the only models for videos that we
  will use from now on are: the new muse from meta, the new happy wan
  from ali baba. these are the best in terms of cost to value." Rule:
  video is made only by Muse Video 2.0 and Happy Wan (not Prime),
  enforced by an allow-list in code with no fallback; footage costing
  moves from Seedance (4hi) to the dearer of the two. Unit
  w-video-models (docs/briefs/w-video-models.md).
- **4pb** (2026-12-18) Owner, on 4oz and 4pa: the live-action sheet
  and the two video models are "for ugc / cinematic / live action
  videos / multi shot narratives"; "for vector ui motion design tools,
  and customised work with walk throughs and such stuff i believe the
  code have enough tools yea?" Fact: Muse Video 2.0 and Happy Wan make
  live-action, UGC, cinematic and multi-shot work; vector and UI
  motion, walkthroughs and custom motion are made by our code tools
  (motion-html, mockup-studio, scene-kit, cursor-library, site
  shaders), briefed with sheet A. Lead's check: motion-html has five
  templates (logo reveal, kinetic type, lower third, captions, end
  card) and no UI walkthrough or screen-flow template; that gap goes
  to unit w-ui-motion.
- **4pc** (2026-12-18) Owner: "and for images just nano banana 3.
  anything else in the code remove it". Rule: pictures are made only
  by Nano Banana 3; every other picture model, and every video model
  but the two of 4pa, is removed from the code (adapters, routing
  rows, prices, prompt dialects), not just blocked, and a test fails
  if a model off the two lists is named in a generation path.
  Non-generating tools (vector tracing, upscale-free crops, ffmpeg,
  Blender) stay. Unit w-video-models, widened to w-gen-models.
- **4pd** (2026-12-18) Owner: each generation model is reached
  through the API that gives the most control and functions over
  it. Per model the richest provider is chosen by reading the real
  input schemas (fal.ai, Higgsfield, the maker's own API), every
  function it offers is wired as a typed operation (edit, extend,
  references, frames, layers, segment, SVG, upsample), and the
  choice is recorded in `org/gen-models.json`. Unit w-gen-models.
- **4pe** (2026-12-18) Owner: no test clip is generated now; paid
  generation waits for a real job ("why generate a useless clip").
  The wiring is proved by schema validation and quotes only.
- **4pf** (2026-12-18) Owner: the reference library is not described
  in bulk. Gemini describes reference videos on demand, only when a
  client order arrives and only for the references of that order's
  exact sector, once each (notes are kept by sha256). A run over the
  whole references clone is refused by the tool. Unit w-motion-notes.
- **4pg** (2026-12-18) Owner: there is no "general" sector. Every
  reference carries one or more of the 22 named sectors, and the
  36 references labelled general are relabelled by what each site
  is. A check fails on a "general" or missing sector label, and no
  judge or maker reads a "General" reference group. Unit
  w-ref-sector.
- **4ph** (2026-12-18) Owner: the agent who takes a client's order
  asks for the business sector at the start of the conversation,
  before anything else is gathered. The order carries that sector
  (one of the 22) as a required field; no order moves on without
  it, and every later step reads it from the order rather than
  guessing it from the brief. Unit w-ref-sector.
- **4pi** (2026-12-18) Owner, amends 4ph: the intake agent never
  shows the client a list of the sectors we cover. It asks an open
  question and records the client's own words. If they match one of
  our sectors, the order takes that sector; if not, we improvise: a
  new sector is added to the list for that order (its guidelines
  and references are gathered then), and the order is never refused
  for being outside our list. The sector list is open, not fixed
  at 22.
- **4pj** (2026-12-18) Owner: the order conversation of each service
  asks set questions in stages. Website: business and conversion
  goal; brand vibe and taste (two or three sites they love become
  the order's client benchmarks); scope and tools to connect;
  technical and launch logistics; local details (trade licence, TRN,
  sector permit numbers shown as given, never a compliance claim).
  Guardrails: three style directions when they name no sites; an
  assets-missing flag that leads to placeholder copy and Nano Banana
  3 pictures; and a deliverable list the client must answer
  "Confirmed" before building starts. Every other service follows
  the same pattern. Unit w-intake-stages.
- **4pk** (2026-12-18) Owner: Google's video reports are references
  for how our agents think about motion, never templates. A maker
  never copies a reference's timeline, captions or wording into a
  client's piece; each client is treated on its own. A check refuses
  a video spec, script or prompt that repeats a reference note's
  wording beyond a small overlap. Units w-motion-notes (the check),
  w-ui-motion and w-gen-models (wired where specs are accepted).
- **4pl** (2026-12-18) Owner: for the mubinflow.ae upgrade the lead
  answers the order chat as the client, from the owner's known
  decisions (eight products: Marketing and Insurance Brokers live,
  six coming soon; logo and palette fixed). It is not a normal
  upgrade: the current site does not cover all the products, so the
  survey and brief treat it as a rework of scope, not a refresh.
  Nothing on this order starts until the owner says "proceed".
- **4pm** (2026-12-18) Owner: the mubinflow.ae upgrade has no
  spend cap; the lead reports the real spend at every gate. The
  site has no walkthrough films; screenshots of the products' apps
  are allowed. Its motion and pictures come from the design itself,
  real app screenshots and Nano Banana 3.
- **4pn** (2026-12-18) Owner: judging opens for the mubinflow.ae
  order only. While the hold stands, a judge run passes only when
  its job's order is in `allow` of `org/judging-hold.json`, entered
  for the owner; every other order and a run naming none is
  refused. Shipped with `allow` empty; the lead adds the order
  when the owner lifts it.
- **4po** (2026-12-18) Owner: package prices are reviewed later.
  The cost basis moved to the fal models (about five times lower
  for footage); no client price changes until the owner decides.
- **4pq** (2026-12-18) Owner: proceed with the mubinflow.ae upgrade
  order. Judging is lifted for that order only: `allow` in
  `org/judging-hold.json` names `mubinflow-ae-site`. The hold stands
  for every other order.
- **4pr** (2026-12-18) mubinflow.ae order: owner typed "Confirmed" on
  the intake list, keeps the ultra-luxury minimal feel, and adds
  horizonx.so as a named liked site beside lusion.co and obys.agency.
- **4ps** (2026-12-18) mubinflow.ae: until the Marketing app's new
  look passes (4ei) and the app is live, the Marketing card's
  "Start" opens Contact with Marketing preselected; no Marketing
  app screenshots on the site meanwhile. Insurance Brokers screens
  come from its live demo (fictional data).
- **4pt** (2026-12-18) Owner: "make sure any mistake the agent makes
  get fixed in code". Every agent mistake seen goes into
  org/mistakes-of-agents.json with its code fix and a test that fails
  on the old behaviour; tools/mistakes-of-agents.test.mjs enforces it.
- **4pu** (2026-12-18) Owner: "logos shouldnt be translated i
  believe. i have never seen "nike" written in arabic". A brand name
  is not translated: in Arabic copy, a brand written in Latin letters
  (MubinFlow) stays in Latin letters, never transliterated. For
  mubinflow.ae the Arabic name is "MubinFlow".
- **4pv** (2026-12-18) Owner: "once he fix it consider the brief
  confirmed. it has been the 3rd time we repeat the same steps". The
  remade mubinflow.ae client brief is confirmed in advance, once the
  count and tool-talk fixes (am-4, am-5) pass and the remake passes
  them; the lead signs it off with the owner's word "Confirmed".
- **4pw** (2026-12-18) Owner: "proceed directly to strategies". After
  the 4pv sign-off the mubinflow.ae order runs on without a stop:
  assessment-website, the council, then the concepts (strategies); the
  next stop is the owner's pick of a concept.
- **4px** (2026-12-18) Owner: "it should be in the code that the brief
  for any client should be shared with everybody, and the study that
  the agent makes in the onboarding stage is also shared with
  everybody involved. Otherwise, the judgment will be different. We
  said they share the same stuff, knowledge, access, brief, literally
  everything. The difference is that the creative director is on
  Opus." Rule (extends 4ol to each order): every agent call made on
  an order (council seats, maker, reviewer, bench, judge and every
  flow step) receives the same order context, built by one function:
  the signed client brief with its deliverables, the onboarding
  website study and the business read. No call on an order may leave
  it out; a test fails if one does. Found: the concept review saw
  only the suite record and brand, not the signed brief.
- **4py** (2026-12-18) Owner: "in regular case scenario, the
  conversation itself would carry on all that. Everything should be
  registered ... there might be a client who want to upgrade and as
  well adjust some stuff in his website, add products, remove previous
  products, whatever ... your role is basically to make sure that this
  is programmable and going in the right direction for any future
  inquiries." Rule: (a) everything a client says about an order is
  registered in that order (intake, transcript, reintake), never only
  in the ledger or the lead's chat; (b) an upgrade order records a
  change list against the current site, each product, page and
  service marked keep, change, remove or add, with names; concepts
  and builds are checked against it; (c) the onboarding transcript
  is part of the shared order context (4px).
- **4pz** (2026-12-18) Owner: "there's no need to run another client
  now because we want to finish this one ... all the way up to I see
  the new website ... it seems like we would find a lot of issues
  along the way, so there's no point of running another thing."
  Decision: no second-client test run now; the mubinflow.ae order
  runs to the owner seeing the finished site first. Faults it finds
  are fixed in the shared code for every client (4px, 4py) as it goes.
- **4qa** (2026-12-18) Owner, asked how to name the live products:
  "Mention live", then chose "Keep names, mark Live". Rule: the live
  products keep the names in the signed brief ("MubinFlow for
  Insurance Brokers", "MubinFlow Marketing"); the six coming-soon
  products keep the "MubinFlow - X" names (4ir). Every product whose
  status in the order is live shows a visible "Live" mark, as
  coming-soon products show "Coming soon" (4is); a product not live
  never shows it. Status follows the order's record (signed brief
  plus amendments, 4py): the signed brief has Marketing not live yet.
- **4qb** (2026-12-18) Owner: "No cap", then "For anything till we
  finish". No spending cap on any run or step of the mubinflow.ae
  order until it is finished (the owner sees the built site); spend
  is still metered and reported, and a refused step still stops
  without a retry.
- **4qc** (2026-12-18) Owner: "Yea contact page is better". The
  mubinflow.ae contact form sits on the Contact page only, not on
  the home page, as the signed brief already has it.
- **4qd** (2026-12-18) Owner: "Yea of course", to the lead's plan to
  run the mubinflow.ae concept step again after the am-25 fix (one
  run, stop at the owner's pick).
- **4qe** (2026-12-19) Owner: "The concepts should have a visual
  representation". Every concept the website-concept step files gets
  a coded preview page (its own colours, type, layout and the
  supplied screens), captured on desktop and phone and judged
  against the reference list before anyone sees it (4nt). On our own
  site the owner picks from the five previews; for clients the
  creative director reviews with them. No preview, no owner-go.
- **4qf** (2026-12-19) Owner, on the lead's plan for coded preview
  pages: "Previews are not codes. Basically each concept need to be
  transformed into an image generation prompt that exactly
  represents the concept. Thats it. So 5 concepts = 5 png images
  generated with nano banana 3". This replaces the coded page of 4qe.
  - Each concept becomes one image-generation prompt that exactly
    represents it.
  - Nano Banana 3 makes one PNG per concept, so five concepts give
    five images.
  - 4qe's other rules still hold: each image is judged against the
    reference list before anyone sees it (4nt), the owner picks from
    the images that passed, and there is no owner-go without one.
- **4qg** (2026-12-19) Owner: "No need for arabic in images." The
  preview images of 4qf carry no Arabic text: each shows the English
  side of its concept, and the concept's Arabic headlines sit beside
  the image as text, written and checked by Claude (4mn). No Arabic
  goes into an image prompt.
- **4qh** (2026-12-19) Owner: "The preview will basically help the
  customer understand how the landing page will look like. Cause thats
  the main reason the concepts are important. If they just words that
  wont be applied then they are not concepts anymore". Rule: a concept
  binds the build.
  - The preview image must show the landing page as it will be built.
  - The judge refuses an image that does not match its concept.
  - The chosen concept and its preview image are recorded with the
    owner's go, and every later step (pictures, design, build) is
    given them as the reference.
  - The built landing page is captured and judged against the chosen
    preview. A page that departs from it is refused, and does not
    reach the owner.
- **4qi** (2026-12-19) Owner: "Stay on fal". Nano Banana 3 previews
  (4qf) are made through fal, as 4pd chose for the model, not through
  Google's own API.
- **4qj** (2026-12-19) Owner, with five sample images: "The concepts
  preview should be in similar style". Rule: each 4qf preview is the
  landing page's first screen as a desktop shot, in that style.
  - Landscape 16:9, the page inside a browser window or on a desktop
    monitor, hero section only (header, headline, lead line, two
    buttons, one proof line).
  - One rendered 3D centrepiece that stands for the concept, with a
    few floating glass data cards beside it.
  - The real MubinFlow wordmark and the concept's palette and type.
  - The samples set the style only. Their claims (certified,
    compliant, ministry badges) and their invented logos are not
    copied: no compliance or certification claim reaches a prompt.
- **4qk** (2026-12-19) Owner: "Yea" to the lead starting the paid
  preview run (4qf, 4qj) as soon as the free checks and the free
  preflight pass, without asking again. Estimate: about USD 2.54 at most
  for five concepts.
- **4ql** (2026-12-20) Owner: "Ya do them all", to the lead's three
  asks after paid preview run 2 held all five concepts on code faults
  (am-35..am-37).
  - Run the paid concept-preview step once more (about USD 2.50, at
    most 4.52).
  - Build the eight small overdue rules now with parallel workers:
    4ne, 4nf, 4ox, 4pk, 4pu, 4px with 4ol, 4py, 4nr.
  - New dates for the six large ones (4nj, 4nk, 4nm, 4oa, 4nn to
    2027-01-15; 4nz to 2027-01-31). A debt may pass its added + 2
    limit only with `redatedBy` naming an owner entry in this ledger.
- **4qm** (2026-12-20) Owner, on the five concept previews: "all
  these concepts in terms of the text that is written are trash ...
  What do you mean approved? ... imagine you go to Apple's website, or
  ... any tech company that has a lot of solutions ... we are a
  software solution companies that literally doing everything for
  different sectors ... Quiet by Design, it's the best of them all,
  but still it's shit ... Visuals are fine, but the text is horrible."
  Rule: a landing headline, lead line and proof line read like a
  leading software company's first screen: they say plainly what the
  company offers and for whom (business software for UAE companies,
  across sectors), never an inward slogan, a process word ("Approved."),
  a language claim ("Arabic first") or a status line as the headline.
  The visuals of the previews stand; the words are redone.
- **4qn** (2026-12-20) Owner: "Not only redo only the [words] ... if I
  am a client ... browsing this website ... I wouldn't understand this
  is a tech company that has solutions for different sectors ... this
  tech company ... is massive. This is literally the strongest, most
  advanced tech company in the world ... with the solutions that I'm
  going to finish ... a client ... doing another tech company ... will
  be expecting something like really advanced, text-wise,
  visuals-wise, everything ... I really need you to figure out why is
  this happening ... if I open a new session that doesn't know
  anything about my repo ... it will come with better options than
  this. So what's going on here?" Rule: the mubinflow.ae concepts are
  redone whole, not only their words: the site presents MubinFlow as
  a major, advanced multi-sector software company; the positioning is
  the owner's, registered in the order (4py); and for any client, the
  concepts must beat what a fresh model with no repository knowledge
  makes from the same site and brief.
- **4qo** (2026-12-20) Owner: "I need a huge step up in the mentality
  and how the agents are working ... This is nowhere near from being
  the best marketing agency in the UAE ... I can name a lot of people,
  a lot of agents, companies, even random chats that can do better
  outputs than this ... I've injected so much ... and yet I'm getting
  trash." Rule: the way agents make work changes, not one output:
  quality of the idea and the craft comes first and is measured
  against the best (leaders and a fresh model), and compliance rules
  check the work after it is made instead of shaping it.
- **4qp** (2026-12-20) Owner: "audit the whole workflow ... This is a
  fully automated company that there won't be any human interface in
  terms of the operation or anything ... If there's anything that
  doesn't make sense, or you can upgrade to make the customer
  experience ... smoother and better, do it. I'm giving you green
  light." Then: "Yea client interaction is definitely needed. But i
  mean there is no human from the app side." Rule: no step of an
  order waits on a person from our side (operator, owner, lead,
  managing director): every such step is done by an agent or by the
  code, with a fallback when it fails. The client still sees, answers,
  picks, approves and pays; those steps stay the client's, with
  reminders. Money, public-brand and outreach terms the owner sets
  (prices, included rounds, deposits) are data the flow reads, not a
  person it waits for.
- **4qq** (2026-12-20) Owner: "Yeah, the prices, I didn't set them up
  because I didn't know the actual cost till now, so I couldn't set
  the pricing. So don't worry about the pricing and anything related
  to payment now." Rule: pricing and payment are parked: no work on
  prices, payment, deposits, receipts, change-order pricing or
  billing until the owner reopens them; the flow must not block on
  them meanwhile.
- **4qr** (2026-12-20) Owner: "Yeah, 2 rounds of revisions. That's
  the maximum that we can do." Rule: every client order includes two
  revision rounds and no more; the client is told this up front, the
  flow counts the rounds, and a third request is not taken as a
  revision round.
- **4qs** (2026-12-20) Owner: "No, there isn't a deposit. They pay
  the full amount in advance, which I'm gonna set later once I know
  the actual costing." Rule: no deposit; the client pays the full
  price before work starts; the amount is set later by the owner
  (payment work stays parked under 4qq).
- **4qt** (2026-12-20) Owner: "No, we don't host. In case someone
  doesn't have a host ... We give them a zip file for the website and
  everything. And we tell them this is the website. Once you get a
  host, we will help you in the link up. But from our end, we will
  deliver, because maybe they will not buy a host for some time ...
  So we keep a notification in our system later on, because our
  system should have sort of a CRM inside. So it knows every client,
  his history, everything should be registered in there." Rule: we
  never host client sites. A client with no host gets the finished
  site as a zip with plain EN/AR instructions, and the order is
  delivered and closed on our side; when they get a host, we help
  connect it. Our system keeps its own client record (CRM): every
  client, every order, its history and every message, with follow-up
  reminders (e.g. "no host yet") raised from it automatically.
- **4qu** (2026-12-20) Owner: "In parallel. Start building the app.
  It will be hosted on the same website "mubinflow.ae" so when
  someones presses "start" for mubinflow - marketing, the app should
  launch. Later also I will build a mobile map based on it." Rule:
  the client app for MubinFlow Marketing is built now, served under
  mubinflow.ae (it must feel like the same website); the Start button
  for MubinFlow Marketing on the site opens it; every screen's data
  comes through one API so a mobile app can be built on it later.
- **4qv** (2026-12-20) Owner: "You can use the knowledge we have and
  tools in the repo. I am expecting to see an astonishing Result in
  the visuals and user experience. It has to feel like a big company
  made it such as "anthropic" or any similar international company.
  The standards should very high." Rule: the client app's visuals and
  experience are held to the level of leading international product
  companies (Anthropic and peers): every screen is judged against
  their real product screens with the repo's own design packs and
  judges before it is shown, and the owner sees the screens before
  anything goes live.
- **4qw** (2026-12-20) Owner: "Emails for otp. Phones for database
  only". Rule: clients sign in with a one-time code by email only; no
  SMS or WhatsApp codes. The client's phone number is collected and
  kept in our client record only, never used to sign in.
- **4qx** (2026-12-20) Owner: "There is no mark paid. If stripe
  payment is done, it should be automatic. No one can mark something
  paid, this is an automated function linked to stripe". Rule: an
  order becomes paid only when Stripe confirms the payment, by the
  verified Stripe event, automatically; no screen, action or command
  lets anyone mark an order paid. (Prices themselves stay parked,
  4qq.)
- **4qy** (2026-12-20) Owner: "Change orders as well is not
  applicable, prices will be set and no manual adjustments". Rule:
  there are no change orders and no manual price setting or
  adjustment anywhere: every price comes from the set price list
  (when the owner sets it, 4qq); no screen, action or command lets
  anyone set or change a price on an order.
- **4qz** (2026-12-20) Owner: "Live checks are automated as well. It
  should require human intervention" (read, from "automated as well"
  and 4qp, as "should not require"). Rule: the check that a client's
  site is live runs automatically (fetch the domain, match the
  delivered build, record the result as the system); no person
  confirms it and the live-check screen goes.
- **4ra** (2026-12-20) Owner: "For the read only, thats a dashboard
  that i can open and check the status of the app in all its aspects
  and generate reports accordingly in all types needed." Rule: the
  owner has a private, read-only dashboard (owner sign-in only, never
  shown to clients) showing the state of the whole business and app:
  clients, orders and stages, health, costs, quality, standing and
  alarms; and it generates reports on any of these in every needed
  format (on screen, PDF, spreadsheet, CSV), EN and AR. Nothing in it
  lets anyone change an order.
- **4rb** (2026-12-20) Owner: "the vision should be always really big
  and ambition. every client would like to have the best thing. we
  can treat small business like they are weak and doesnt deserve a
  professional top notch quality" (read as "can't"). Rule: every
  order's vision is written big and ambitious, whatever the client's
  size; no read, brief, concept or copy frames a client as small,
  modest or limited, or lowers the bar for it. Every client gets the
  same top-tier standard; size changes scope, never quality.
- **4rc** (2026-12-20) Owner: "i think you should open sub sessions
  instead of more tasks here". Rule: new units of work go to full
  sub-sessions on their own machines (Sonnet), each on its own branch,
  not to in-session workers on the lead's machine; the lead's machine
  keeps integration and review only.
- **4rd** (2026-12-20) Owner: "yea it should not require. operation of
  the app should be fully automated and senior agents in the
  organization chart should approve stuff depending on the matter
  itself. agents should act like a real company rather than having one
  way workflow." Rule: 4qz is confirmed (no person confirms a live
  check). Every approval inside an order is made by the senior agent
  the org chart names for that matter (creative, copy, brand, build,
  quality, money, client), with escalation to the next senior seat on
  doubt or disagreement; agents consult each other as a company does,
  not one fixed line of steps.
- **4re** (2026-12-20) Owner: "once they start the service and share
  their documents and request and the agent gets all the information
  needed, a payment should happen prior even doing the concepts.
  otherwise clients might take our concepts and apply them somewhere
  else." Rule: the client pays the full amount once the intake is
  complete (documents shared, brief confirmed) and before any concept
  is made; no concept work starts on an unpaid order.
- **4rf** (2026-12-20) Owner: "yea we can do another 5 concepts. and
  btw concepts should be totally different from each other, so its not
  a matter of just changing the layout or font or colors, it should be
  literally totally different." Rule: the five concepts differ in idea,
  story, structure and visual world, not in layout, font or colour
  alone; a set that does not is remade. If the client likes none, one
  more set of five is made, not counted as a revision round.
- **4rg** (2026-12-20) Owner: "client goes silent after paying then we
  make it clear in the terms and conditions that after a month their
  request will be not valid and there is no refund and the case is
  closed so they have to make a new order. if they get silent before
  making the payment then its fine. however, we send reminders in both
  cases every 24 hours once on their registered email which they
  signed up with." Rule: a client silent on a step that needs them gets
  one reminder every 24 hours to their sign-up email, before and after
  payment. Thirty days of silence after payment closes the order, with
  no refund; a new order is needed. The terms state this.
- **4rh** (2026-12-20) Owner: "formal arabic always unless a client
  asked for something specific like gulf or anything else". Rule: all
  Arabic we write (app, messages, deliverables) is formal Modern
  Standard Arabic, unless the client asks for a dialect.
- **4ri** (2026-12-20) Owner: "all will be available, we wont launch
  partially". Rule: every service of the module launches together; no
  partial launch.
- **4rj** (2026-12-20) Owner: "telr? who said telr? we use stripe
  only". Rule: Stripe is the only payment provider; any other provider
  code goes.
- **4rk** (2026-12-20) Owner, on what is inside an order: a new page
  and an extra language are fine inside the order; "a logo is a
  different service so a different chat. every service has a different
  chat, so we direct them with a link to the other service"; social
  posts the same; "concepts cant be changed once approved". Rule: new
  pages and extra languages are accepted within the order. A request
  for another service (logo, social posts, any other) is answered with
  a link to that service's own chat, never handled in this one. A
  picked concept is locked: no change of direction after the pick.
- **4rl** (2026-12-20) Owner: "we can accommodate all those edits you
  mentioned such as phone number or staff name or price, our agent can
  update that in a minute thats not a big a deal". Rule: corrections to
  the client's own facts (phone, address, staff names, prices, hours)
  are made by the agent on request, at any time, and never count as a
  revision round.
- **4rm** (2026-12-20) Owner: "if a client refuses to approve after
  the 7 days, we share an email asking for his issue exactly. and on
  the website their should be a support page with FAQ and form to fill
  for complaints or any related matters". Rule: when the 7 days after
  the last round pass with no approval, the client is emailed and asked
  what exactly the issue is. The site has a support page: FAQ and a
  form for complaints and related matters; each form entry is filed
  and handled by the senior agent for that matter (4rd).
- **4rn** (2026-12-20) Owner: "they cant change the concept after 5
  mins of approving one". Rule: for 5 minutes after the pick the client
  may change it to another concept of the same set; after 5 minutes the
  pick is locked (4rk) and no work starts on it before then.
- **4ro** (2026-12-20) Owner on prices: "will do it once all services
  pass and i get the exact cost of each (all API's used)". Rule: the
  price list waits; each service's real cost per order (every paid API
  call) is measured and reported to the owner first.
- **4rp** (2026-12-20) Owner: "we will share concepts directly after
  payment (i dont think it would take more than 2-3 minutes to generate
  the concepts". Rule: the concepts are made and shown straight after
  payment, within minutes; there is no wait between paying and seeing
  them, so no cancel-before-concepts case exists.
- **4rq** (2026-12-20) Owner: "no third set. we ask for feedback to
  adjust one of the concepts (its a live smart chat so the agent should
  act like a proper sales guy and understand what is going on, i cant
  draft a reply for every case". Rule: after the second set, no third;
  the chat agent reasons like a senior salesperson, asks for feedback
  and adjusts one concept. No scripted replies per case.
- **4rr** (2026-12-20) Owner: "we have to fill in many text and even
  upgrade their existing text from previous websites if they exist ...
  all skills needed has to be injected in code for the agents to act
  like seniors". Rule: we write all text, and rework any existing site
  text, as part of the order; the skills for that live in the agents'
  code and packs.
- **4rs** (2026-12-20) Owner: "all websites come in english and arabic
  by default". Rule: EN and AR are always included; a third language is
  the "extra language" of 4rk.
- **4rt** (2026-12-20) Owner: complaints "they fill the form and i will
  check the email". Rule: every support-form entry is also emailed to
  the owner's management address. The address lives in configuration,
  never in this public repository.
- **4ru** (2026-12-20) Owner: "we are not vat registered so ignore vat
  totally". Rule: no VAT anywhere: no VAT line, rate or wording.
- **4rv** (2026-12-20) Owner: "make sure not a single sub session is
  left out with gaps. everything has to be closed fully and merged in
  green ... when you say something is done, am assuming its perfect
  and we wont end up with bugs later". Rule: a unit is done only when
  every gap its worker reported is closed, the full check set is green
  on the integration branch (not only the unit's own tests), and a live
  run is filed. No unit is reported done with a known gap.
- **4rw** (2026-12-20) Owner, the services of the module: "website /
  logo including (business cards, email signatures, stamps) / social
  media content creation / SEO, GEO AND RELATED SERVICES / social media
  scheduling and campaigns management. for UGC, photography and
  videography, we will need to start a campaign to collect talents and
  influencers first then we can launch it". Rule: five services launch
  together (4ri): website; logo with business cards, email signatures
  and stamps; social media content creation; SEO, GEO and related
  services; social media scheduling and campaign management. Each has
  its own chat (4rk). UGC, photography and videography launch later,
  after a talent and influencer recruiting campaign.
- **4rx** (2026-12-20) Owner: "for the zip file it includes the full
  delivery along with the guide for all possible domains in terms of
  the set up guide". Rule: the delivery zip holds the full delivery
  and a set-up guide that covers every common domain registrar and
  host, step by step.
- **4ry** (2026-12-20) Owner: "for the silence on social posts, yes
  after 48 hours its automatically approved. and whenever we have any
  content created an email with the preview link should be shared with
  the customer with 48 hours reminder. they have to log in and approve
  or share comments for a one free revision". Rule: every content piece
  made for a client (social and the other content services) is emailed
  to the sign-up address with a preview link at once; the client signs
  in to approve it or comment. One free revision per piece. A reminder
  is sent, and 48 hours of silence approves the piece. Websites keep
  4rm: silence never approves a website.
- **4rz** (2026-12-20) Owner: "we dont sell domains. we just guide how
  to host". Rule: we never sell, register or resell domains, and never
  host (4qt); our help with going live is guidance only: the zip guides
  (4rx) and answers in the chat.
- **4sa** (2026-12-20) Owner, on the app design: "would 'meta' for
  example accept this app by their standard of design? if not then
  you didnt do the right thing. think of me like 'meta' 'apple'
  'openAI'", and "i am expecting such design for the app or even
  better 'Smooth 3D UI motion graphics animation, a translucent
  frosted glass dashboard floating in dark space, glowing holographic
  data rings smoothly rotating and expanding, subtle camera push-in,
  iridescent light reflections gliding across metallic edges, 60fps,
  ultra-clean big tech product reveal style, Octane render.'" Rule:
  the pass mark for every app screen is that a big-tech design team
  would ship it unchanged. The app's look is dark space, frosted
  glass panels, live holographic rings for state, camera push-in on
  transitions and light gliding on edges, at 60 fps, with a
  reduced-motion fallback and full Arabic RTL. Owner: "the app
  visuals and pictures you shared with me earlier are 100% rejected
  and no where near my vision": every earlier app look and shot is
  rejected, none is a base.
- **4sb** (2026-12-20) Owner: "you can generate pictures using nano
  banana using google api you have and animate them as well. and in
  terms of my logo and brand identity you have to follow". Rule: app
  imagery is made with Nano Banana through the Google API and
  animated; the app follows the MubinFlow logo and brand identity as
  filed in the mubinflow.ae order (wordmark, ink 10151C and 232B36,
  slates, paper F4F6F8, never pure white, one yellow F7C948; calm,
  ultra-luxury, minimal, never loud).
- **4sc** (2026-12-20) Owner sent two app mock-ups: "at least something
  like this". Rule: those two are the minimum bar for the client app
  (kept in the private references repo, ours/app-look-owner/): a dark
  frosted glass panel floating in dark space, a warm amber rim light
  and glow, a glowing gold node on the progress track, glass buttons,
  cards and a glass pill language switch, a floating glass tab bar,
  quiet light type. The 4sa vision goes further than them.
- **4sd** (2026-12-20) Owner: "all our agents should have this as a
  rule: BANNED UI/UX & VISUAL PATTERNS (STRICT ENFORCEMENT)", followed
  by five lists: layout and containers, colour and lighting,
  typography and bilingual, iconography, motion and interaction. Rule:
  the full text is kept word for word in docs/standards/ui-bans.md.
  Every agent that designs, builds, reviews or judges a screen, site,
  app or visual works to it, for clients and for us, and every check
  that can be made by code fails the work that breaks it.
- **4se** (2026-12-20) Owner, on 4sd against older guidance: "which
  2 contradicts, pick what is better"; "add more guidelines that would
  prevent cheap and basic designs"; "anything that looks like it was
  made with AI we also need to avoid it"; "no one should look at any
  design we made and say 'it was made with ai in 2 minutes'; I want
  them to have a premium feel of what we deliver". Rule: the lead's
  ruling on each clash, the anti-cheap list and the machine-made list
  are kept in docs/standards/ui-bans-2.md (text in
  docs/briefs/w-k-ui-bans-2.md) and bind every agent like 4sd; every
  picture and page faces a "would a viewer guess this was generated?"
  judge, and a yes fails it.
- **4sf** (2026-12-20) Owner: "ARTWORK, ILLUSTRATION & MEDIA RULES
  (ZERO TOLERANCE)": no hand-coded SVG illustration (inline SVG only
  for 16-24 px one-colour UI icons at 1.25 px), no flat geometric or
  Corporate Memphis art, no wireframe-block previews, no flat
  beige template cards; brand and content previews are studio-lit
  editorial photographs or photoreal 3D renders, site previews are
  live styled frames with real type and assets, ambient elements are
  WebGL shaders, 3D scenes or soft light with film grain; a self-audit
  before any UI ships deletes SVG over 28 px and solid decorative divs
  and turns flat light card layouts into dark obsidian glass (08080A
  void, heavy backdrop blur, 0.5 px hairlines). Full text in
  docs/standards/ui-bans-2.md part E. Lead's reading: the obsidian
  conversion binds our app and every in-app preview frame; a client's
  own site keeps the palette of the concept the client chose, but
  never flat template cards. 08080A is the deepest void; the brand
  inks sit above it. Photographs from free libraries are allowed only
  if editorial, licence-clear and free of the 4se stock cliches.
- **4sg** (2026-12-20) Owner: "these guidelines i am sharing are not
  for the sub sessions only. they are for the repo code. my agents
  need to follow the guidelines fully." and "we always generate
  pictures with nano banana 3 so we have no issues." Rule: 4sd, 4se
  and 4sf are coded into the product: every MubinFlow agent that
  designs, writes, reviews or judges carries them in its prompt and
  its checks, and a test fails if one does not. Every picture is made
  with Nano Banana 3 through our Google door; no stock or free-library
  photographs anywhere (this replaces the free-library allowance in
  4sf).
- **4sh** (2026-12-20) Owner sent 200 banned patterns in ten groups
  (layout, type, colour, artwork, icons, motion, forms and flows,
  copy and bilingual craft, performance and engineering, brand
  polish): "check these and add them as well to guidelines of the
  agents ... verify" (not blindly). Rule: all 200 bind every MubinFlow
  agent like 4sd to 4sg, in the prompts and the checks; the text and
  the lead's rulings where they meet earlier rules (Arabic type,
  WebGL budget, hero reveal, faces, UAE week and formats, the real
  device gap) are in docs/standards/ui-bans-3.md, from
  docs/briefs/w-k-ui-bans-3.md.
- **4si** (2026-12-20) Owner: "i am assuming when i say add stuff
  that in the future when i do any test, not a single mistake will
  happen. so make sure this is the case." Rule: an owner rule is done
  only when (1) it is in the prompt of every agent it binds, (2) a
  code check or judge fails on a planted breach of it, (3) a live run
  through the real agents on a realistic case shows it obeyed, and
  (4) an owner-style acceptance run (the owner's own path, EN and AR,
  phone and desktop) finds no breach. The lead reports a rule done to
  the owner only after all four, with the run filed; anything short
  of that is reported as not done, with the gap named.
- **4sj** (2026-12-20) Owner, on testing on real phones (4sh item
  180): "for phone test we will find a tool online later". Rule: no
  paid device cloud for now; our checks run WebKit and mobile Chromium
  with real device profiles, and every report names the real-phone
  gap until the owner picks a tool.
- **4sk** (2026-12-20) Owner: "you have to make sure the wiring in the
  app is done correctly. so you wont tell me later that an agent made
  a mistake because he couldn't access the knowledge or rules, or he
  didnt use them or any excuse". Rule: every model call any agent
  makes in the product goes through one door that assembles its
  knowledge packs and the rules (4sd-4sh and every rule bound to its
  role) and refuses the call if any is missing; each call records
  which packs and rule versions it carried; a check fails if any call
  site bypasses the door; each output is judged against the rules it
  carried, and a breach sends it back before anyone sees it. "The
  agent did not have or did not use the rule" is never an accepted
  cause: if it happens, the wiring is the fault and is fixed with a
  test.
- **4sl** (2026-12-20) Owner: "you have seen the rivals i shared for
  every service earlier? you understand that we have to beat them in
  every aspect?" Rule: none of the five launch services (4rw) goes
  live until it beats every rival filed for it (org/brand-rivals,
  design-rivals with 4iq showcases and the Lovable, Figma and Wix bar
  of 4ip, seo-rivals, social-rivals) on every aspect a client meets:
  the work itself in a blind side-by-side on the same brief, speed to
  first concepts, the app and ordering experience, Arabic as well as
  English, revisions and support, delivery and hand-over, and price
  once the price list is set (4ro). Each comparison is filed with its
  sources; a single loss on any aspect blocks that service's launch
  and is reported to the owner with the fix.
- **4sm** (2026-12-20) Owner: "we will lift the judging once you
  confirm that everything is built, tested, wiring is perfect, no
  bugs, all test passed and merged". Rule: the judging hold (4oj,
  4ok) stays until the lead reports all of that to the owner and the
  owner lifts it. Until then every judge and comparison (machine-made
  check, rival side-by-side 4sl, concept blind judge, Arabic gate) is
  built and tested on fixtures to "ready to judge" and not run with a
  paid model. The hold covers judging only: seats doing their work
  (support replies, drafting, making) still run under 4kg caps.
- **4sn** (2026-12-20) Owner, the most important part of 4sl: "there
  isnt a thing that they can do and we cant". Rule: for each launch
  service, every capability each filed rival offers (read from their
  public pages, with the source) is listed and matched to ours; a
  capability we lack blocks that service's launch until built and
  proven, and is reported to the owner. Open with the owner: where a
  rival's capability is one the owner has ruled out (selling domains
  or hosting 4rz, UGC, photography and influencers later 4rw, markets
  outside the UAE 4fq), the lead recommends those stay as owner
  exceptions, listed by name.
- **4so** (2026-12-20) Owner, on the exceptions to 4sn: "for domains
  and market outside UAE i am fine as i have no plans for those. for
  ugc and shoots, we will [need] time to register enough people thats
  why i simply cant launch them at the same time". Rule: the only
  exceptions to 4sn are selling domains or hosting (4rz), markets
  outside the UAE (4fq), and UGC, influencer and photo or video
  shoots until enough talent is registered (4rw). Everything else a
  filed rival can do, each launch service must do too, and better.
- **4sp** (2026-12-20) Owner, on the mubinflow.ae read-back: "we
  serve all size. small, mid and big companies." Rule: MubinFlow's
  audience is UAE businesses of every size, small, mid-sized and
  large; no page, brief or pack for our own brand narrows it to small
  or mid-sized. The site order takes this as amendment 3 through the
  order's own amendment path, and the read-back is made again for the
  owner's typed confirm.
- **4sq** (2026-12-20) Owner, on 4sl and 4sn: "you see the quality
  that horizonx.so can generate? we have to beat that. thats what i
  meant. the same applies to everything else except what i confirmed
  is excluded"; "for you not to miss a thing, you will need to
  generate gaps list and start filling them otherwise you cant confirm
  to me"; "you can raise the bar to 30 sub sessions". Rule: the bar
  for each service is the best output of its strongest rival, studied
  piece by piece (for websites, horizonx.so and the 4iq showcases).
  A filed gap list (org/rival-gaps.json: rival, service, aspect or
  capability, their best example with source, ours, gap, owner unit,
  status) is kept and worked down; the lead cannot report "we beat
  them" while any row is open. Up to 30 sub-sessions may run at once
  (replaces 20 in 4fn).
- **4sr** (2026-12-20) Owner, as client zero, on the mubinflow.ae
  read-back with amendment 3: "its correct and feel free to upgrade
  it". Rule: the read-back is confirmed with those words; our writers
  and the concept council may raise the copy and ideas above the
  summary, within its facts and every rule; no fact changes.
- **4ss** (2026-12-20) Owner showed two designs (an app screen set and
  a business-kit company profile) that broke 4sd-4sh and asked why.
  Cause found by the lead: the rules reached the workers as briefs
  before they reached the code; the rules module, the code checker
  and the door binding for 4se-4sh were not yet merged, so nothing
  stopped a breach, and the lead's own review did not catch them
  first. Rule: no screen, page, document or picture is shown to the
  owner or a client until the code checker passes on it, the agent
  door shows it carried every bound rule, and the lead has reviewed
  it against the full list; work made before a rule was added is
  re-checked against it.
- **4st** (2026-12-20) Owner, after the two failing designs: "i dont
  want similar issues to pop up later. i said dont consider something
  is done unless its proven". Rule: no unit, rule, screen, page,
  document or picture is called done, accepted, merged as done or
  shown, in HANDOVER, a report to the owner or any status file,
  unless an acceptance record names its proofs and a code gate
  passes on it: every check command with its filed output from the
  same day, the live run output (4kg), the rules checker pass and
  the door trace for anything visual (4ss), the lead's review line,
  and every known gap listed. A record with an open gap reads
  "not done". A worker's "done" is a claim until then. Work already
  called done without such a record is re-proved or re-opened.
- **4su** (2026-12-20) Owner: "its not just who makes the design.
  everyone involved need to have the same guidelines and brief".
  Rule: every agent that touches an order (intake, strategy, writing,
  pictures, design, build, review, approval, judging, account and
  support seats) carries the same full rule set (4sd-4st, the whole
  standard, not a per-role slice) and the same signed brief with its
  amendments. The agent door attaches both to every call on an order
  and refuses the call if either is missing or stale; the trace logs
  the rules version and the brief hash; a test fails if two calls on
  one order show different rules versions or brief hashes.
- **4sv** (2026-12-20) Owner, on the mubinflow.ae read-back: "summary
  is fine, just make sure all apps are labeled this way: mubinflow -
  insurance brookers, mubinflow - marketing, mubinflow - Event
  Management, mubinflow - project Management ... and so on". Rule:
  every product is named "MubinFlow - <Product>" in every client-
  and public-facing text, in both languages (the name stays in Latin
  letters in Arabic): MubinFlow - Insurance Brokers, MubinFlow -
  Marketing, MubinFlow - Projects Management, MubinFlow - Legal,
  MubinFlow - F&B, MubinFlow - Event Management, MubinFlow -
  Facilities Management, MubinFlow - Factories. The lead keeps the
  official wordmark case "MubinFlow", the spelling "Brokers" and the
  names as filed in amendment 1. No other form ("MubinFlow for ...",
  "MubinFlow Marketing") appears in such text; a check fails on one.
  Filed on the mubinflow.ae order as an amendment; the owner's own
  confirm of the corrected summary still comes through the client
  path (4ss, the relay refusal).
  Owner, on why: "because they all share the same logo. the
  extension after the dash is difference". So every product uses the
  one official MubinFlow logo; no product gets its own mark, colour
  variant or icon in place of it. A product lockup is that logo with
  " - <Product>" after it; only the suffix differs.
- **4sw** (2026-12-20) Owner: "all those apps will be tailored
  systems that will be sold for related companies. only the marketing
  app is what lives on our website. the rest are directed to contact
  page for demo booking or any inquiry". Rule: MubinFlow - Marketing
  is the only product a visitor uses on our site (sign up and order
  there once it launches; until launch its Start opens Contact with
  Marketing preselected). Every other product (Insurance Brokers and
  the six coming) is a tailored system sold to companies in its
  sector: its page and card offer no sign-up, price or self-serve
  start, only Contact for a demo booking or an inquiry, with the
  product preselected. Filed on the mubinflow.ae order as an
  amendment with 4sv.
- **4sx** (2026-12-20) Owner: "marketing app should launch soon so
  keep it "live" and its linked to the app you are building now".
  Rule: on mubinflow.ae, MubinFlow - Marketing shows as Live, and its
  Start links to the MubinFlow - Marketing client app built in this
  repo (sign-in and start), not to Contact. Replaces the "until
  launch, Start opens Contact" part of 4sw and the read-back line
  "The Marketing app is not live". A check fails if the site marks
  Marketing as not live or points its Start anywhere but the app.
- **4sy** (2026-12-20) Owner: "make sure the workflow has no gaps
  cause i am expecting 0 bugs". Rule: every service's journey (sign-up,
  service chat, brief and read-back, payment, concepts, pick, making,
  approval, previews, revision, delivery, after-sale and support, and
  the owner's dashboard) is mapped step by step in a filed workflow
  gap list: each step names its code, its test, its live run and its
  owner unit. One end-to-end journey test per launch service runs the
  real flow from sign-up to delivery in EN and AR. The lead reports
  "no gaps" only when the list has no open row, the full
  `npm run check` and every package suite are green with zero
  failures and zero unexplained skips, and the done gate passes.
- **4sz** (2026-12-20) Owner, after the C2 sphere: "so again the
  agents skip the guidelines." Cause found by the lead: the three app
  design drafts (W-Xa, W-Xb, W-Xc) are made by worker sessions from
  hand-written briefs, outside the coded flow and the agent door
  (a side door, 4lc), and the code checker that would stop a breach
  (check-ui-bans, W-K) is still not on keen, so each worker only
  self-audits. Rule: no visual work proceeds until check-ui-bans is
  on keen and wired into `npm run check` over lab/ and apps/; every
  visual commit runs it; a visual made outside the flow is never a
  deliverable, only an input the flow's own agents may use.
- **4ta** (2026-12-20) Owner gave "for logos guidelines: 150 THINGS
  TOP BRANDS NEVER DO IN LOGO DESIGN (FLAGSHIP BLACKLIST)" in five
  groups (clichés 1-25, geometry 26-50, colour 51-75, wordmark and
  bilingual craft 76-105, scale and production 106-150). The full
  text and the lead's rulings are in docs/briefs/w-n-logo-bans.md,
  filed as docs/standards/logo-bans.md. Rulings: they bind every logo
  made for a client and every agent in a logo order (4su), not the
  owner's own MubinFlow logo; library marks are starting geometry
  only, every delivered mark gets a bespoke cut and none is ever
  delivered twice; no image model draws a logo or letters (4mn);
  test surfaces are #FFFFFF and our void #08080A; UAE meanings only
  (4fq); the stricter rule wins where two overlap (4se). Every
  machine-checkable item is a gate with a planted fault; the rest is
  the held judges' rubric.
- **4tb** (2026-12-20) Owner gave "for business cards: 100 THINGS
  TOP BRANDS NEVER DO IN BUSINESS CARD LAYOUT & GRAPHIC DESIGN" in
  four groups (layout 1-25, typography 26-55, bilingual 56-75, colour
  76-100). Full text in
  docs/briefs/attachments/w-n-card-bans-list.md, rulings in
  docs/briefs/w-n-card-bans.md, filed as docs/standards/card-bans.md.
  Rulings: client cards and every agent on them (4su); client palette
  leads, near-black never #000000, gold only an example; two faces,
  EN and AR; Arabic sizes never smaller than English; no free-mail;
  print sizes, not screen rules; UAE only; stricter rule wins.
- **4tc** (2026-12-20) Owner gave "100 THINGS TOP BRANDS NEVER DO IN
  SEO & GEO (FLAGSHIP BLACKLIST)" in five groups. Full text in
  docs/briefs/w-g-seo-geo/list.md (sources beside it), rulings in
  docs/briefs/w-g-seo-geo/brief.md, filed as
  docs/standards/seo-geo-bans.md. Rulings: binds client sites and
  content and our own mubinflow.ae and every agent on them (4su);
  UAE only; nothing posted off-site or anyone contacted without the
  client's approval; no fake reviews or accounts; only verified
  figures; prices only where released. Every checkable item is a
  gate in the website makers' preflight and in `npm run check`.
- **4td** (2026-12-20) Owner, on the lead's question whether support
  seats may draft while judging is held (4sm): "yes allow them to
  draft". The hold now covers judge calls only: seats may draft (for
  example support replies) through the door; no judge verdict runs
  and nothing a judge must pass is called good or shown until the
  owner lifts the hold under 4sm.
- **4te** (2026-12-20) Owner on the mubinflow.ae summary: "pages
  should have products and all apps should be there except the
  marketing since its treated differently. and within it there is a
  detailed explanation that is written professionally about every
  product. for content written, the agents should upgrade." Lead's
  reading: the site gets a Products section listing the seven
  tailored products (all but Marketing), each with its own detailed,
  professionally written page reached from it; MubinFlow - Marketing
  keeps its own treatment (Live, Start opens our client app). All
  copy is rewritten and upgraded by the copy agents through the flow,
  not carried over; Privacy and Terms keep their legal substance.
  The order takes this as amendments 6 and 7 and a new brief version,
  and the owner confirms the new read-back in the app.
- **4tf** (2026-12-20) Owner, on whether Insurance Brokers is live:
  "its live of course. this repo has it
  https://github.com/ahmadmhdnabilalzain-bot/MubinFlow". MubinFlow -
  Insurance Brokers shows Live; like the other tailored products it
  leads to Contact or Book a demo, never to self-serve sign-up (4sw).
  Its product page draws its facts only from that repository (public;
  docs/broker, docs/marketing, docs/catalogue), never invented; any
  figure or claim not found there is left out. No client names or
  demo-company names on our site.
- **4tg** (2026-12-20) Owner: "project management is half way
  built: https://github.com/ahmadmhdnabilalzain-bot/project.management".
  MubinFlow - Projects Management stays Coming soon (half built); its
  product page draws its facts only from that repository and says
  nothing it does not show; it leads to Contact for a demo or early
  interest (4sw).
- **4th** (2026-12-20) Owner: "factories almost buitl
  https://github.com/ahmadmhdnabilalzain-bot/Manar-One". MubinFlow -
  Factories stays Coming soon (almost built); its product page draws
  its facts only from that repository; the repository's own name and
  any company or client name in it never appear on our site; it
  leads to Contact (4sw).
- **4ti** (2026-12-20) Owner, on the rival plug-in apps: "figma is a
  competitor for us. of course we wont connect to it. and no about
  chat gpt of course". We build no Figma or ChatGPT app or plug-in
  and connect to neither; those rival rows are exceptions, not gaps.
  Also on 4tf-4th: products not finished are never shown as live;
  their repositories are background for us, and pages may describe
  them only as coming soon.
- **4tj** (2026-12-20) Owner, on rival sector sites: "no ready made
  sites. the whole point is that we tailor designs for our clients as
  per their need. if we do ready templates then what is special
  about us? there are many established companies who does that". We
  sell no templates, theme packs or ready-made sector sites; every
  design is made for its client from their brief. Rival rows for
  templates or ready-made sites are exceptions, not gaps; a sector's
  knowledge may inform a bespoke design but never ships as a layout.
- **4tk** (2026-12-20) Owner: "skip game assets" and "skip
  courses", then "newsletter and labs skipped also". We make no game
  assets, sell no courses, and run no labs page or newsletter of our
  own; those rival rows are exceptions, not gaps (as 4so).
- **4tl** (2026-12-20) Owner, typed by mistake in the W-W session
  (confirmed to the lead: "i was texting w-w sub session by mistake
  instead of you"): "for websites to me horizonx has the strongest
  library and kits and models. so if you beat them, most of the
  others will be beaten already i think"; "its true we dont do
  templates, but the elements they have is massive, so they have many
  options when it comes to designs and creativity thats why i want to
  have a stronger library"; "forget about previous judgement. it was
  all wrong"; "yea by previous judgement i meant that score were you
  said we won. its absolutely not true"; "i think you didnt browse
  horizonx.so and thats why you dont understand how strong in the
  visuals they are". Rules: HorizonX is the website bar; we build an
  element library (shapes, 3D models, textures, icons, effects,
  cursors) broader than theirs, made by us, drawn on by our makers
  for bespoke designs and never sold as a pack (4tj); every earlier
  "we won" verdict is void and no such claim stands until a fresh
  side by side under the lifted judging (4sm).
- **4tm** (2026-12-20) Owner, on reading brief v5: "but those apps
  are not just erp and crm. they go beyond that and they
  significantly smoothen companies' workflow and reporting and could
  lead into higher efficiency and possibility of less staff and they
  integrate with AI and relative tools", "so my apps cover every
  aspect that a company would require. its like an all in one
  solution that will cover all their needs." Rule: the products are
  never described as only CRM or ERP. Each is an all-in-one system
  for its sector: it covers every part of a company's work, smooths
  workflow and reporting, and connects with smart tools. Efficiency
  and leaner staffing are stated as what the system makes possible,
  never as a promised result or a figure. The word for the
  integration follows 4kl ("smart", not "AI") unless the owner rules
  otherwise. Brief v7 and every product page carry this.
- **4tn** (2026-12-20) Owner, on the first 3D model batch (code-made
  primitive shapes, a floating lipstick): "so again for the 3rd time
  they skip guidelines". Rule: a guideline is enforced in code before
  any worker or agent makes the thing it governs. The element library
  refuses a record whose made-by path is not the approved path for its
  kind (3D models: gateway picture, image-to-3D through the gateway,
  Blender clean-up; never code-drawn shapes); objects must touch
  their base; every brief lists its guideline files and every report
  answers each one. A batch that breaks one is not counted and the
  check that let it through is fixed the same day.
- **4to** (2026-12-20) Owner, on whether product pages may say "AI"
  for the integration (4tm): "about the AI its fine for that purpose".
  Rule: a product page may say "AI" (and its Arabic) where it states
  that the product integrates with AI tools; everywhere else on the
  site "smart" stays (4kl). The word never describes our agency's
  own work to clients.
- **4tp** (2026-12-20) Owner, on 4tn: "but the agent shouldnt even
  generate them because there are guideliness. what is point if they
  generate non accepted content and waste tokens and time while that
  will be rejected anyway in the quality review". Rule: guidelines
  are checked before making, not after. Every make tool first runs a
  pre-make gate on the plan (kind, made-by path, inputs, prompt): a
  plan that breaks a guideline is refused before any model, picture
  or render call is made, and no tokens or money are spent on it.
  Banned paths (code-drawn 3D shapes, raw model calls, stock, rival
  inputs) are not offered by the tools at all. A worker's plan for a
  new kind is checked the same way before its first batch.
- **4tq** (2026-12-20) Owner: "the whole point of the quality review
  part with the creative director who is on opus is to reach
  "perfection" instead of "fine or good"". Rule: the creative
  director's review (Opus seat) holds every piece to perfection; work
  that is only fine or good is returned with what to change, and it
  never counts as passed. Workers and makers aim at that bar from the
  first batch; "ready to judge" is not "done".
- **4tr** (2026-12-20) Owner: "but none of the stuff generated so
  far before i comment even qualify for "good" they are abosulety
  garbage". Rule: no visual made so far counts as accepted or as
  "good"; workers and the lead do not call visual work good. All
  visual making (library elements, app directions, site and logo
  pictures) stops until the 4tp pre-make gate and the creative
  director's perfection review (4tq) are wired into the make path;
  until then workers build only the gate, the review path and its
  rubric. Making resumes one pilot at a time, shown to the owner.
- **4ts** (2026-12-20) Owner, on whether the creative director's
  review may run now: "i dont want the judgement now. our code is
  clearly full of bugs. there is no point to activate judgement".
  Rule: the judging hold (4sm) stays, the creative director's review
  included. The priority is bugs: every worker's unit is fixing
  failures and wiring, proved by tests and live runs, until the full
  check is green. Visual making stays paused (4tr).
- **4tt** (2026-12-20) Owner, on agents missing knowledge others
  hold: "what if you combine all the knowledge we have for everything
  and kept it somewhere that its accesable by all agents. like a
  knowledge pool" and "this we avoid the issue of missing knowledge
  with some agents". Rule: one knowledge pool every agent can search
  and read (all packs, standards and the taste library, indexed where
  they live, never copied). Every rule that governs a kind of work is
  given whole to every seat that makes or judges that kind, whatever
  its role, so makers and the creative director share one set. A test
  fails when any file is missing from the pool or any seat on a job
  lacks a rule mapped to its kind (W-POOL).
- **4tu** (2026-12-20) Owner, on the pool's shape: "that pool has to
  be splitted into segments depending the sections it cover. it should
  feel like an organized map where any agent can access what is needed
  only instead of reading the whole pool". Rule: the pool (4tt) is a
  map of sections and segments (for example design > logo > bans,
  craft, taste, studies, references, review bar). Each segment has a
  short entry saying what it holds and when to open it. A seat opens
  the map, then only the segments its task needs; nothing loads the
  whole pool. Every file sits in exactly one segment; a test fails on
  an orphan file, an empty segment or a segment with no entry (W-POOL).
- **4tv** (2026-12-20) Owner: "from now one anything that is related
  to the pool will be injected directly there. once the pool is fully
  done, you are going to audit it fully for conflicts and upgrades.
  and once its done, you will give me a confirmation that is perfect".
  Rule: the pool (4tt, 4tu) is the one home for knowledge. Every new
  rule, list, standard, study, reference or taste item lands in a
  pool segment in the same change; a check fails a knowledge file
  added outside the map. When the pool is built the lead audits all
  of it: conflicting rules, duplicates, stale or weaker versions,
  gaps and upgrades, each settled at its source. The lead confirms to
  the owner only on evidence (the audit filed, every check green);
  anything not yet perfect is named, never glossed.
- **4tw** (2026-12-20) Owner, on the lead's 13-section map: "no i dont
  want this way. split the pool as per our services breakdown". Rule:
  the pool's top level is the services of 4rw: website; logo and
  identity (business cards, email signatures, stamps); social media
  content creation; SEO, GEO and related; social media scheduling and
  campaign management; and UGC, photography and videography (later
  launch, held). Each service section holds everything for that
  service in the same segments: rules and bans, craft, taste, studies
  and references, review bar, order steps. Knowledge used by more
  than one service sits once in a shared section, and each service's
  entry points to the shared segments it uses (links, never copies).
- **4tx** (2026-12-20) Owner, on the shared section of 4tw: "and if
  the same thing applies on multiples services then you duplicate it".
  Rule: no shared section. Each service section is complete on its
  own: anything that applies to several services is copied into each.
  To keep the copies from drifting, each item has one source file;
  the copies in the services are generated from it, and a test fails
  when any copy differs from its source or a source lacks a copy in a
  service it applies to. Edits are made at the source only.
- **4ty** (2026-12-20) Owner, the workflow before any generation: "1-
  prior any generation, the agent will go the related part of pool 2-
  generate on sonnet 3- review by opus 4- apply adjustment 5- final
  version generated. this applies to every type of generation wether
  it was media or text or whatever". Rule: every generation, of any
  kind, runs one loop in code: (1) the seat opens its service's pool
  segments (4tt-4tx) and the call carries them; (2) Sonnet writes the
  draft, or for media the full plan and prompt the media model renders
  from, then the render; (3) Opus reviews the draft or render against
  the same segments and returns a list of adjustments; (4) Sonnet
  applies every adjustment; (5) the final version is made from the
  adjusted draft or plan. No step can be skipped; a generation that
  did not pass all five is refused and not delivered. Media models
  stay as approved per kind (Nano Banana 3 for pictures, 4sg); the
  pre-make gate (4tp) runs before any spend; the 4tr pause and the
  4ts judging hold stay until the owner lifts them.
- **4tz** (2026-12-20) Owner: "so every agent has to refer to the pool
  prior doing any action". Rule: not only generation (4ty) but every
  agent action (a chat reply, a read-back, a triage, an approval, a
  plan, a report, a message to a client) opens the pool first. Every
  seat call names its service (from its order or chat, 4rk) and
  carries that service's pool segments; a call that touches several
  services carries each one's. A seat call without a pool record is
  refused, and a scan test fails on any model call that bypasses it.
- **4ua** (2026-12-20) Owner, on whether step 3 of the generation loop
  (4ty, the Opus review) runs now: "yea the review step remains on
  hold till we build everything pending and you confirm 0 bugs".
  Rule: the loop's review step stays held (with 4ts and 4sm) until
  every pending unit is built and the lead confirms zero bugs on
  evidence (full checks green, live runs filed). Until then seats may
  draft (steps 1-2) and nothing becomes final; the lead flips the
  review switch in org/gen-loop.json only after the owner's word.
- **4ub** (2026-12-20) Owner, on the pace of the build: "use more sub
  sessions". Rule: the lead runs more workers in parallel, up to the
  30 cap (4fn, 4sq), splitting work into units whose files do not
  overlap; read-only audit workers report by message only.
- **4uc** (2026-12-20) Owner, on the pass mark: "pass mark 90". Rule:
  one pass mark, 90 of 100, for every judged piece of every service;
  the 80, 85 and 90 values in packs and standards collapse to 90 in
  one source (org/cd-rubric.json). A hard ban hit fails at any score;
  4tq (perfection, "fine or good" is returned) still governs.
- **4ud** (2026-12-20) Owner, on models: "for pictures its nano banana
  3 for generation through fal. for watching videos its google flash".
  Rule: pictures are made only by Nano Banana 3 called through fal
  (4pc, 4qi); videos are watched (described) by Gemini Flash (4or).
  "Our Google door" in 4sg means the model, not the route; packs
  teaching other picture models or routes are stale.
- **4ue** (2026-12-20) Owner, on four rival rows the lead put to him
  (Wix industry packages, Lovable web apps, Wix reseller and
  enterprise plans, Figma's migration tool): "yea these are
  exceptions". Rule: these four rival capabilities are owner
  exceptions and are not built: website.wix.cap43 (no templates or
  sector packs, as 4tj), website.lovable.cap23 (web apps are not a
  launch service, 4rw), website.wix.cap46 (no reseller or
  enterprise plans; we sell to UAE businesses directly) and
  website.figma.cap31 (a tool for leaving a product that ends on
  1 February 2027). The other Figma rows stay open as work.
- **4uf** (2026-12-20) Owner, on email: "We don't do marketing
  campaigns for emails ... We don't have that service ... I don't want
  to get involved in email marketing campaigns ... I have already an
  email." Rule: MubinFlow - Marketing offers no email marketing
  service and sends no campaign or bulk email for anyone; the
  email-and-messaging service stays unavailable and the client
  campaign sender (packages/connect-email) is not wired to any order.
  The only mail sent is the order's own service mail to the person who
  placed the order (confirmations, sign-off links, delivery, support
  replies). Which mailbox sends it is the owner's existing one; the
  lead's Mailgun recommendation is withdrawn.
- **4ug** (2026-12-20) Owner, on the sending mailbox: "It's a Microsoft
  email ... I can link it to you later." Rule: the order service mail
  of 4uf is sent from the owner's existing Microsoft mailbox, linked
  by the owner himself later; its address is never written in the
  repository. Until it is linked, mail stays queued in the outbox.
- **4uh** (2026-12-20) Owner, on the ledger: "if there are
  contradicting stuff that we updated them later, then you can remove
  the old version of it." Rule: when a later entry replaces an earlier
  one, the earlier one is removed from LEDGER.md (git history keeps
  it), and the ledger holds only rules in force; the lead's technical
  readings and history move out of it to docs/. The owner's own words
  are never changed.
