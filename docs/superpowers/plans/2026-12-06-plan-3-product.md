# Plan 3: the product (stage 3 of 4)

> For the sub-sessions that build it: each unit below has its own
> brief in `docs/briefs/`, written by the lead when the unit starts.
> The brief is your direction; this plan is the map.

**Goal:** a self-serve product in which a business attaches four
documents, enters two budgets and a card, ticks platforms and content
kinds, links its accounts, and is served by the 17 agents as by a
hired agency, with every post, advert, reply and charge passing rules
that are tested and reviewed before a server exists.

**Approach:** a host-independent core in this repository, proven with
an in-memory host and demo adapters (part 3A); then a thin host layer
in the main product (3B); then the accounts, approvals and the pilot
(3C). No unit of 3A calls a live outside service: every adapter is
tested against the documented shapes with an injected transport.

**Specs:** `docs/superpowers/specs/2026-12-06-stage-3-product-design.md`
and `2026-12-06-stage-3-core-design.md`. **Owner's words:**
`docs/history/chat-owner-*` records 2 to 11 and `LEDGER.md` sections 4 to 4j.
**Facts:** `docs/research/`.

**Tools:** as plan 2 (Node 22, pnpm 10.28.0, TypeScript 7.0.2, zod
4.6.7, vitest 5.1.2, fast-check 4.11.0). New dependencies are named
in a unit's brief with exact versions, never chosen by a worker.

## Global constraints

- Every line at most 80 characters; files under about 300 lines;
  functions under about 30. British spelling.
- Every file is named `marketing-*` or sits in a folder named
  `marketing`; names exported start with `marketing`, `Marketing` or
  `MARKETING_`.
- A rule lives in `packages/engine` as a pure function with a passing
  and a failing test. `packages/marketing` holds no rule of its own:
  it asks the engine, then acts.
- Every outward action (publish, boost, reply, change a live account,
  charge) is a stored record first and is carried out only by the
  action worker or by Billing. No other code calls a connector's
  writing operation or the payment provider's charge.
- Money is an AED string with two decimals. Provider costs are kept
  in US dollars as an integer of millionths and converted with a
  stored rate.
- No secret in the repository, a fixture or a log. Tokens and keys
  pass only through the Secrets port. An agent never receives one.
- No test calls the network. An adapter takes its transport as an
  argument.
- The repository is public: invented clients only; nothing about the
  main product's weaknesses; no claim of compliance.
- Sub-sessions push only to their own branch; no pull requests.

## Review focus

Each line is a way the product could hurt a client or the operator
that no single unit's tests would catch. The unit named owns a test
for it, and the proof (unit X) repeats it end to end.

1. A paid action carried out twice after a timeout (worker, M4):
   the second attempt finds the stored answer and calls nothing.
2. Spend above the boosting budget through many small actions, each
   inside its own limit (engine, E5): the cumulative cap refuses.
3. A reply to a complaint sent under the reply rules because the
   classification failed or was unsure (flagger, M3): no answer is a
   flag.
4. Review on, and a post published without the client seeing it
   (engine E5, queue M2): every public action at level 1 has a
   release by a client user or the calendar's release of a post
   shown finished.
5. A token lost while a campaign runs (Sync, M6): the operator and
   the client are told at once and due actions are held.
6. A media job above the right size, or above its cost ceiling
   (engine E6, media V1): refused before any provider is called.
7. A charge taken twice, or taken without an approved plan (Billing,
   M5): one charge per plan approval or top-up, by idempotency key.
8. One client's document, token or media reaching another client's
   agent or adapter (Store and Secrets fakes, M1): every read is by
   client, and a test tries to cross.

## Units

Order of merge is the order below; units on one line of the "after"
column may run at the same time.

### 3A, part 1: the rules

- **A0**: Policy map: person, shown-to-client, level 2 standing releases,
  services, conditions, screens; generated table. After: nothing.
- **A1**: Words: hand-offs standard version 8, protocol, link document;
  the eighth tool, `platform_read`; regenerate agents. After: A0.
- **A2**: The competitor watch: a monthly document by the marketing
  strategist (`LEDGER.md` 4q): playbook, template, example, catalogue
  and lifecycle rows, schema, fixture. After: A0.
- **A4**: The Arabic language editor (`LEDGER.md` 4w): an eighteenth
  agent with its knowledge pack, the Arabic brand sheet as its
  document, and its place as a required reviewer. After: A1, A2.
- **C1**: Contract: product records, content kinds, platforms, capability,
  consent, cost table and mix. After: A0.
- **E4**: Engine: scope and period in gates and next steps; level from switch,
  plan and pause. After: A0, C1.
- **E5**: Engine: carry out; standing releases in full; standing releases from
  a plan; spend check; due. After: A0, C1.
- **E6**: Engine: content expectation; plan sizing; reserve and ceiling;
  top-up; right size. After: C1.

A0, A1, E4 and E5 are read by an independent reviewer before merge.

### 3A, part 2: the core

- **M1**: `packages/marketing`: ports, in-memory host (Store, Identity, Audit,
  Files, Secrets, Notify, Clock, Rates), demo connector, demo payments,
  scripted runner. After: C1.
- **M2**: Tool host, orchestrator, release queue, plan approval, batches.
  After: M1, E4, E5.
- **M3**: Flagger: rules, classification port, fail closed. After: M1, E5.
- **M4**: Action worker: lease, re-check, idempotency, retry, report. After:
  M1, E5.
- **M5**: Meter and Billing: cost entries, fixed price, top-up, invoice,
  Finance port. After: M1, E6.
- **M6**: Sync: token refresh, results, spend compare, retention, quotas.
  After: M1, E5.
- **M8**: Arabic check (`LEDGER.md` 4r): the brand sheet confirmed at
  set-up; an independent check of Arabic words; un-primed transcription
  of Arabic speech compared with the script; the client's Arabic
  setting. After: M1.
- **M7**: Intake: files to text, licence to regulated flag, brief draft task.
  After: M1.

M3, M4, M5 and M6 are read by an independent reviewer before merge.

### 3A, part 3: the outside

Each adapter unit owns one folder and its capability data, with the
page and date for every capability. They run together once M1 has
fixed the interfaces.

- **K1**: Meta: Facebook Login, Instagram, Pages, call-backs.
- **K2**: Meta adverts.
- **K3**: TikTok posting and messaging (holder confirms each post).
- **K4**: TikTok adverts.
- **K5**: X.
- **K6**: YouTube.
- **K7**: LinkedIn pages and adverts.
- **K8**: Snapchat.
- **K9**: Google Business Profile.
- **K10**: Google Ads.
- **K11**: A scheduling platform as a second route for many platforms
  (`LEDGER.md` 4l), once the owner has chosen the service.
- **K12**: Measurement: analytics and the search console (read), tags,
  pixels and conversion interfaces. A scout reads their interfaces
  first.
- **Second wave** (after the proof X1): the website and the store with
  its product feed. **Third wave**: email, CRM and messaging. Each wave
  starts with a scout and a short design note (`LEDGER.md` 4o).
- **P1**: Payments: Stripe (hosted form, saved card, charge, refund, signed
  events).
- **V1**: Media: analyse (probe, loudness, shots, frames) and right-size
  check, with FFmpeg.
- **V2**: Media: template renderer for pictures and video.
- **V3**: Media: ElevenLabs (voice, sound, timed transcript).
- **V4**: Media: Higgsfield (pictures, video; estimate before, usage after).
- **V5**: Viewer: a model that watches and listens (`LEDGER.md` 4u), once
  a scout has verified which model fits.
- **V0**: One finished piece made from the packs alone (`LEDGER.md` 4t);
  it runs first, and its gaps list goes back into the packs.
- **R1**: Runner: hosted agents.
- **R2**: Runner: self-hosted loop.

K2, K4, K7 (adverts), K10 and P1 are read by an independent reviewer
before merge. Before K units start, one scout re-reads every
capability the first research marked "not found".

### 3A, part 4: the proof

- **X1**: One invented client from intake to report on demo adapters, review
  on and review off, regulated and not; the eight review-focus cases as
  failing-closed proofs. After: all of 3A.
- **X2**: Runner proof with a real model on the pilot's intake, inside a
  spending limit the owner sets. After: X1, a key.

### 3B: the host layer (main product)

Migrations and a Postgres Store; routes; jobs; the screens in English
and Arabic; the removal group and the marketing-only copy; the link
document brought up to date. Planned in detail when 3A part 2 is
merged, from the main product as it is then.

### 3C: live

Accounts and keys through the secure form; each platform's
application prepared for a person at the operator to submit; hosting;
the pilot on the operator's own company.

## Choices already made

- Renderer: Remotion for templates, FFmpeg for cutting, mixing,
  loudness and export. Remotion's licence is free for a company of up
  to three employees and paid above that; FFmpeg is used as a
  separate program built without its GPL parts
  (`docs/research/s3-media-3.md`).
- Payments: Stripe first, behind the port
  (`docs/research/s3-pay-1.md`).
- Timed transcripts: ElevenLabs, since the account is already held.
- Meta: one application with Facebook Login.
- Runner default: decided by X2, not before.

## How a unit is accepted

As in plan 2: the lead reads the work, re-runs its checks and sees
them pass; a unit that can spend, publish, send or charge is also
read by an independent reviewer who is given the work and its brief,
never the lead's opinion. `HANDOVER.md` changes in the same commit as
any change of state.
