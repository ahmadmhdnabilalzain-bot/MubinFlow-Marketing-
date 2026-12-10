# Readiness, part 3: commercial, legal and service

Part of `readiness.md`. Statuses and cost bands are explained there.
Legal costs are rough bands from general market knowledge, not read
from a page today; get quotes. No item claims compliance, a
certification or a regulator's acceptance.

## D. Commercial and legal

#### D1. Master agreement, statement of work, NDA
**Not yet**
- Evidence: `packages/signup/src/texts/` has placeholder terms and
  privacy text; the wording is waiting for the owner
  (`HANDOVER.md`). A sign-up accepts terms by version and time
  (`packages/signup/src/flow.ts`), which suits a small client, not
  a negotiated master agreement with schedules.
- Closes it: a commercial lawyer drafts a master agreement, a
  statement-of-work form and a mutual NDA: US$3,000 to 15,000.

#### D2. Professional indemnity and cyber insurance
**Not yet**
- Evidence: none anywhere in the repository; no certificate, no
  limit. Global procurement asks for a certificate of insurance with
  stated limits before signing.
- Closes it: a broker quotes professional indemnity (errors in
  advice and content) and cyber cover. Typical bands US$2,000 to
  15,000 a year for small agencies at limits of US$1m to 5m; larger
  limits cost more and may need security evidence (C11).

#### D3. Legal entity, licence, tax number, invoices
**Partly**
- Evidence: invoices carry numbers from one source and add 5% VAT
  (`packages/signup/src/invoice.ts`, `order.ts`);
  `skills/compliance/e-invoicing-agency-invoices.md` covers the UAE
  e-invoicing rules as knowledge.
- Gap: the operating company's licence, tax registration number and
  bank letter are not in the repository (correctly, it is public);
  no purchase order field, no credit note flow.
- Closes it: the owner supplies the documents to the lead's private
  store; a build unit for purchase orders and credit notes.

#### D4. Pricing and payment terms a big buyer can sign
**Not yet**
- Evidence: three fixed content packages of 9, 17 and 30 pieces
  (`LEDGER.md` 4ci), priced at API cost times five (4ch); card
  checkout through Stripe (`packages/pay-stripe`); a monthly term.
- Gap: a global campaign is a scoped project with a fee schedule,
  milestones, purchase orders, 60-day terms, bank transfer, a
  minimum price and change orders. The minimum package price is
  open (`LEDGER.md` 4ch). Billing is in AED only.
- Closes it: the owner sets scope pricing and terms; a build unit
  for invoice-and-transfer billing and a quote tool for projects.

#### D5. Procurement forms, references and case studies
**Partly**
- Evidence: the client-assurance framework teaches the agents to
  answer security questionnaires and vendor forms truthfully, with
  wrong and right answers worked
  (`skills/operations-manager/frameworks/client-assurance.md`).
- Gap: no reference clients and no case study exist: no real client
  has been served (E4). Procurement scores these heavily.
- Closes it: the owner's own-company trial (`LEDGER.md` 4cg) and
  two or three early clients; time, not money.

#### D6. Commercial rights to the tools that make the work
**Partly**
- Evidence: as A8: Higgsfield output cleared on the paid API
  account; ElevenLabs answer pending. Music, fonts and stock are
  priced separately at cost when a client asks for a licensed item
  (`LEDGER.md` 4ch).
- Closes it: A8, plus a licence record per asset (A7).

#### D7. Ownership and disclosure of AI-made work
**Partly**
- Evidence: `skills/compliance/ai-generated-content.md`,
  `ads-in-ai-answers.md`, `content-types-and-disclosure.md`.
- Gap: who owns generated assets, indemnity for a rights claim and
  platform labelling duties are contract matters (D1); a client may
  ban generated people or voices outright.
- Closes it: the lawyer in D1 sets the clauses; a per-client switch
  in the brief for "no generated people or voices" (a small unit).

#### D8. Advertising rules and permits in each market
**Partly**
- Evidence: `skills/compliance` (media content standards,
  advertiser and creator permits, restricted categories, platform ad
  policies, financial and health rules; each with sources and a
  "verified" date) and `skills/gcc-markets/saudi-licence-check.md`.
- Gap: knowledge held by agents; a person (client's legal) still
  decides. Rules change; `change-watch.md` says how to re-read.
- Closes it: a named reviewer per market and a re-read each
  quarter. Retained local counsel US$ hundreds per matter.

## E. Service, people and proof

#### E1. Named people, escalation and out-of-hours cover
**Not yet**
- Evidence: the agents work in ticks (`packages/worker-service`);
  53 of 633 senior duties are a person's by design
  (`docs/assessment/breakdown/README.md`); the operator seat is
  the owner's. No rota, phone tree or account director is named.
- Gap: a crisis in week two of a launch needs a person awake in
  Arabic and English within minutes, and a named senior lead.
- Closes it: hire or contract an account director and a duty
  rota. US$4,000 to 10,000 a month per senior person in the UAE
  (general band); a freelance crisis desk is cheaper on retainer.

#### E2. Capacity at campaign volume
**Partly**
- Evidence: a leased queue with fair share per client, vendor rate
  limits and per-client budgets (`packages/queue`); several worker
  processes (`packages/worker-service`); a full road test with no
  model (`packages/road`).
- Gap: no load test with real model calls; the app's own Claude API
  key is deferred, so no agent has run in the product.
- Closes it: the key, then a one-month rehearsal at 3 times the
  largest package. The cost is the model use, priced by the
  Costing Analyst (`docs/briefs/costing-analyst.md`).

#### E3. Quality of finished work
**Partly**
- Evidence: 257 evaluation files in `evals/`; a quality-reviewer
  agent; a quality bar (`docs/standards/quality-bar.md`); 568 of 633
  senior duties written and tested
  (`docs/assessment/breakdown/README.md`).
- Gap: the same document says nothing is scored live and earlier
  scores lean generous; no senior's blind scoring of real output.
- Closes it: the blind judging round in this series; then a
  paid senior reviewer on a sample each month (US$ hundreds).

#### E4. Live proof and a track record
**Not yet**
- Evidence: `HANDOVER.md` and each connector's README: every
  connection is proved on stand-ins, "no live call was made"; the
  first trial on the owner's own website is later (`LEDGER.md` 4cg).
- Closes it: platform reviews and keys, then the own-company run
  (see B1, B5, B6). Mostly elapsed time of weeks.

#### E5. Crisis readiness for a trending boycott call
**Partly**
- Evidence: `skills/social-listening/crisis-thresholds.md`,
  `agents/community-manager`, `agents/quality-reviewer`,
  `skills/operations-manager/playbooks/incident-response.md`,
  `reply-rules` and the "stop" rules; replies hold until a person
  chooses who answers (`org/product.json`, `replies`).
- Gap: needs B9 (a feed), E1 (a person), and a holding-statement
  approval route faster than the normal queue (A2).
- Closes it: B9, E1 and a fast-lane release class. Own effort.

#### E6. Community replies in Arabic dialects, any hour
**Partly**
- Evidence: `agents/community-manager`, `agents/arabic-editor`,
  `skills/social-listening/arabic-sentiment-research.md`; the
  Gulf Arabic reader agent was decided in `LEDGER.md` 4ce.
- Gap: no native check on dialect tone; no always-on watcher.
- Closes it: A3's native reader; B9's feed.

#### E7. Versioned documents and change control
**Partly**
- Evidence: 53 hand-off documents with schemas; a document is
  "released" and a standing release renews it
  (`org/product.json`, `plan`, `change`); the audit trail (C4).
- Gap: no side-by-side compare of versions in the screens.
- Closes it: a small build unit. Own effort.

#### E8. Accessibility of what is made and of the app
**Partly**
- Evidence: `skills/compliance/digital-accessibility.md`; captions
  and sound skills (`skills/motion-design`, `skills/video-editing`).
- Gap: no accessibility audit of `apps/web`; no captioning step
  is a required gate in the release rules.
- Closes it: an audit against WCAG 2.2 AA (US$2,000 to 8,000 band)
  and a caption gate. Own effort for the gate.

#### E9. Languages beyond Arabic and English
**Partly**
- Evidence: voice supports English, Arabic, Hindi and Urdu
  (`skills/elevenlabs/adapter-and-gaps.md`); the Gulf's other
  languages are listed in `skills/uae-market/languages.md`; the
  app's screens are Arabic and English only.
- Gap: a brand's Gulf work often adds Hindi, Urdu, Tagalog, Farsi,
  French; no native checker or pack for these.
- Closes it: new packs and a reader per language; US$ hundreds a
  month per language for a freelance reader.

#### E10. The link into the MubinFlow platform
**Not yet**
- Evidence: `docs/link/mubinflow.md` describes the plan to link the
  module group in; `HANDOVER.md` lists part 3B (the host layer
  inside the main product) as still to do.
- Closes it: part 3B, an owner-led build. Own effort.
