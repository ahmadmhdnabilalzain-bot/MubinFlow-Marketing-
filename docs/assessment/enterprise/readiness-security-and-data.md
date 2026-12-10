# Readiness, part 2: security, data and integration

Part of `readiness.md`. Statuses and cost bands are explained there.
Nothing here claims a certification or a regulator's acceptance; the
agency holds none, and `skills/operations-manager/frameworks/
client-assurance.md` tells the agents to say so.

## C. Security and data protection

#### C1. One client's data kept apart from another's
**Ready**
- Evidence: `packages/queue` `applyIsolation` turns on row-level
  security on every client table; a session bound to one client that
  reads, writes or deletes another's rows gets nothing or an error
  (`packages/queue/tests/isolation.test.ts`); files are refused
  outside `<client>/` (`prefixedBlobs`); `apps/web/src/server/
  access.ts` hides the agency's own papers from clients.
- Caveat: proved on an in-process database, not on the production
  Supabase project, and not tested by an outside party (C11).

#### C2. Roles and least privilege
**Partly**
- Evidence: two seats, `client` and `operator`
  (`apps/web/src/server/seat.ts`); standing releases name a person
  for each class (`org/product.json`, `grant`).
- Gap: a global team needs many roles (brand guardian, regional
  marketer, legal, finance, read-only agency) and per-brand scope.
- Closes it: a role model (ties to A2, A5). Own effort.

#### C3. Single sign-on, multi-factor, user provisioning
**Not yet**
- Evidence: sign-in goes through Supabase (`apps/web/src/server/
  auth.ts`, `supabase.ts`); no SAML, OIDC for a company directory,
  SCIM or MFA code or setting was found in `apps/web` or the docs.
- Closes it: use the provider's SSO and MFA if its plan allows
  (confirm the plan and price on the provider's page; SSO is
  often a higher tier, US$ hundreds a month) and build the screens.

#### C4. Tamper-evident audit trail
**Ready**
- Evidence: every client's audit is a hash chain
  (`packages/host-file/README.md`: `audit/<client>.jsonl` and a
  head with sequence and hash; `marketingAuditCheck`); the
  PostgreSQL host behaves the same and makes the same hashes.
- Gap: no client-readable export of it (see C14).

#### C5. Secrets and keys
**Partly**
- Evidence: keys reach code only through the Secrets port, by a name,
  for one call, and travel in a header, never an address
  (`packages/connect-google`, `packages/media-gen`); logs carry ids
  only (`packages/watch`); `LEDGER.md` says keys come by a secure
  form, never chat.
- Gap: no key rotation schedule; no scan for secrets in a public
  repository beyond the lead's care.
- Closes it: a rotation rule and a secrets scanner in the check
  script. Own effort.

#### C6. Encryption in transit and at rest
**Partly**
- Evidence: hosted-page payments (no card number reaches the
  product, `packages/pay-stripe`); other encryption is the hosting
  providers' own defaults (Supabase, Cloudflare R2, Vercel).
- Gap: the repository states no encryption design, key owner or
  database region; a buyer asks for it in writing.
- Closes it: a one-page design note that cites each provider's own
  statement. Own effort; no cost.

#### C7. Where the data sits (residency)
**Not yet**
- Evidence: no region is written for the database, the file store
  (`engines/files-gateway`, R2) or the model calls; the Gemini and
  Anthropic calls leave the UAE by nature.
- Closes it: choose regions (a UAE or nearest cloud region where a
  provider offers one; confirm per provider) and publish a data
  map. Hosting in-country can add 10 to 40% to a hosting bill.

#### C8. UAE and Saudi data law knowledge and practice
**Partly**
- Evidence: `skills/compliance/data-protection.md` (PDPL, DIFC,
  ADGM, with sources), `consent-and-privacy`, `private-data-in-media`,
  `data-breach-communications`; consent is checked before a send
  (`packages/connect-email`, `packages/connect-whatsapp`);
  an unsubscribe page exists (`apps/web/src/app/unsubscribe`).
- Gap: knowledge, not a legal opinion; Saudi PDPL transfer rules
  for the client's members need counsel's view.
- Closes it: a UAE and Saudi data lawyer's review, one time
  (US$3,000 to 10,000 band).

#### C9. Data processing agreement and sub-processor list
**Not yet**
- Evidence: `packages/signup/src/texts/` holds placeholder terms
  and privacy text "to replace"; `LEDGER.md` lists the terms'
  wording as waiting for the owner. No sub-processor list is
  published, though the vendors are known (Supabase, Vercel,
  Cloudflare, Anthropic, Google, Higgsfield, ElevenLabs,
  ScrapeCreators, RunPod, Mailgun, Stripe).
- Closes it: a lawyer drafts the DPA and terms (US$3,000 to 15,000
  band); a worker writes the list from the vendors' own pages.

#### C10. Model providers do not train on client material
**Partly**
- Evidence: `skills/compliance/third-party-services-and-ai-tools.md`
  (per-vendor training and retention rules); the Gemini viewer sends
  nothing unless the host attests the paid tier and the client's
  record allows it (`skills/gemini/adapters-today.md`).
- Gap: Higgsfield "exclude data from training" setting and an
  account in the company's name are waiting (`HANDOVER.md`); the
  ElevenLabs terms answer is outstanding (A8); the app's own Claude
  API key is deferred, so no real agent run has happened.
- Closes it: the owner's accounts and settings; no extra cost.

#### C11. Certifications and independent testing
**Not yet**
- Evidence: none. The agency holds no SOC 2 report, ISO 27001
  certificate or penetration test; no document says otherwise.
- Closes it, as rough bands (from general market knowledge, not read
  today; get quotes): a penetration test US$5,000 to 25,000; SOC 2
  Type I then II US$20,000 to 60,000 in year one with tooling and
  auditor, 6 to 12 months; ISO 27001 US$15,000 to 50,000, 6 to 12
  months. These are purchases and the owner's decision.

#### C12. Incident response and breach notice
**Partly**
- Evidence: `skills/operations-manager/playbooks/incident-response.md`,
  `skills/compliance/data-breach-communications.md`; `packages/watch`
  raises alerts by rule; one `stop` rule set
  (`skills/compliance/stop-rules.md`).
- Gap: no named on-call person, no contact tree, no rehearsed drill.
- Closes it: a named person and a quarterly drill (E1).

#### C13. Availability, backup and disaster recovery
**Not yet**
- Evidence: `packages/watch` reads health (queue depth, failures,
  vendor limits); runs can be stopped and resumed
  (`packages/pilot`, `packages/worker-service`). No service level,
  recovery time or restore test is written; backups are whatever the
  database provider does by default.
- Closes it: set targets, turn on point-in-time recovery, test a
  restore twice a year. Provider plan upgrade, US$ tens to hundreds
  a month; the SLA itself is a promise the owner decides to make.

#### C14. Data export, retention and deletion on exit
**Partly**
- Evidence: deleting live data or accounts needs a named person's
  release (`docs/standards/product-policy-3.md`,
  `delete-live-data-or-accounts`); the file gateway's objects expire
  after 7 days (`packages/edit-remote`); retention rules are in
  `skills/compliance/media-access-and-retention.md`.
- Gap: no client-facing "export everything" or retention schedule.
- Closes it: a build unit and a stated schedule. Own effort.

#### C15. Where client papers live while the repository is public
**Partly**
- Evidence: the repository is public until the owner says otherwise
  and holds no client material (`CLAUDE.md`, `LEDGER.md` 4af);
  client runs are kept outside it (`packages/pilot` run folder).
- Gap: a global brand's brief is under NDA; the agency needs a
  private home for rehearsals and runs, and a clear rule.
- Closes it: the owner decides whether the repository goes private
  (a private repository is free on the usual hosts).

#### C16. Marketing consent, cookies and tracking
**Partly**
- Evidence: `skills/compliance/cookies-and-tracking.md`,
  `electronic-marketing.md`, `skills/measurement/consent-and-privacy`;
  email and WhatsApp sends only to consent on record.
- Gap: no consent-management platform connector; sits with the
  client's own site and tag set-up.
- Closes it: use the client's own consent tool; build a reader.

## F. Integration with the client's own systems

#### F1. Shared files with the client (Drive, SharePoint, Dropbox)
**Partly**
- Evidence: Dropbox and Microsoft 365 are on the lead's account;
  the product's own file store is `packages/host-file` and the
  files gateway. The app does not read or write the client's
  drives; a client's papers arrive through upload (`intake-reader`).
- Closes it: connector builds per drive; client grants.

#### F2. An interface for the client's systems
**Not yet**
- Evidence: `apps/web/src/app/api` holds only `file` and `pay`
  routes; no public API, webhook out, or event feed for a client.
- Closes it: a documented API and webhooks (a build unit).

#### F3. Notices to approvers where they work (email, Teams, Slack)
**Not yet**
- Evidence: the approval queue is a screen
  (`apps/web/src/app/client/waiting`); no notice-out code to a
  client's chat or mail was found in `apps/web`.
- Closes it: a notifier per channel (`packages/watch` has a
  notifier port for the operator only). Own effort.
