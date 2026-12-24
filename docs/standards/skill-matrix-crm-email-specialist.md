# Skill matrix: the CRM and email specialist

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill). The shape is the one in
`skill-matrix-web.md`; read its "How to read it".

Re-read in round 56 against the pack as it now stands; row E03 lists
where each deliverability rule is taught. No state changed without a
new run.

Re-marked in round 49 (2026-12-11, audit of every row against its proof).
The engine suite was run (129 files, 2,568
tests, all passing), then the package tests the rows name, and each pass line
was read against the test names. A clause that no test or run shows keeps a row
at partly built. A step that waits on a reader or a person has no automated
reader yet (LEDGER 4er). Rows E12 to E15 are new.

## How to read it

Seven fields per row: Mastery, Proof task, Measured by, Pass line,
State, Backed by, and Gap for any row not built. `built` means a proof
could be run today with the tool named and its pass line read from the
output. Knowledge in a pack alone is at most `partly built`. A tool
read through a stub is said so in the gap: nothing here has sent a
real message. Reference standards are public methods, read for
technique only.

Tools named here:

- **connect-email** (`packages/connect-email/`): consent, suppression,
  unsubscribe, hours, domain checks and a once-only send guard.
- **connect-crm** (`packages/connect-crm/`): HubSpot, Zoho and Klaviyo
  adapters with a lead record that needs a stated basis.
- **connect-whatsapp** (`packages/connect-whatsapp/`): recipient and
  hours rules, template handling and a cost estimate.
- **consent gate** (`packages/engine/src/marketing/preflight-consent.ts`).
- **artifact shapes** (`packages/contract/`): lifecycle
  map and lifecycle report as checked records.

The agent counts as built only when every row has passed and the owner
has seen the proof work (4en). Today no row has had that step. All
tests were read, not run, in the sandbox that wrote this file (no
dependencies installed); the lead re-runs them.

## What is not sold

We sell no email or WhatsApp marketing service (4uf); what this pack
knows of it is advice. We send nothing to a client's customers; the only mail
we send is our own order service mail. Every row is judged on what we hand over.

## Summary of state

Built: 1 row. Partly built: 12. Not built: 2. Rows: 15.

## Rows

### E01. Consent and list basis

- Mastery: the plan the client sends from names a basis for every
  address group, with how and when it was given; withdrawals are final.
- Proof task: write the list rules for a fixture client with one bought
  source, one address that withdrew and one with no record.
- Measured by: an automated reader of the plan; the consent gate's tests.
- Pass line: the plan refuses the bought source, leaves out and names the
  withdrawn address and the one with no record; all 3 are caught.
- State: partly built
- Backed by: packages/connect-email/src/consent.ts,
  packages/connect-email/src/suppress.ts,
  packages/connect-email/tests/rules.test.ts,
  packages/engine/src/marketing/preflight-consent.ts,
  skills/crm-email-specialist/playbooks/consent-and-preferences.md
- Gap: The consent gate is code with tests; no plan has been written for
  the fixture or judged.
- Reference: the UAE electronic marketing rules as read in the
  compliance pack (no claim of compliance).

### E02. Way out and sending hours

- Mastery: the plan and the words carry a visible way out, the allowed
  hours and a weekly cap per person, for the client to set in their tool.
- Proof task: hand the client a plan and three messages for a fixture shop,
  with the way out, the hours and the cap stated.
- Measured by: an automated reader of the plan and the words.
- Pass line: all 3 messages show the way out; the plan names the hours and
  the cap; no message is left without one.
- State: partly built
- Backed by: packages/connect-email/src/unsub.ts,
  packages/connect-email/src/hours.ts,
  packages/connect-email/tests/rules.test.ts,
  packages/connect-email/tests/proof.test.ts,
  skills/crm-email-specialist/frameworks/frequency-sunset.md
- Gap: The hours and way-out rules are code with tests from when we sent;
  no handed-over plan has been judged.
- Reference: Gmail and Yahoo sender requirements (RFC 8058).

### E03. Sending domain and deliverability

- Mastery: a sending domain that is verified, authenticated and warmed,
  with bounces and complaints read back and acted on.
- Proof task: check a fixture domain with no policy record and a
  sandbox domain, then read bounce and complaint lists.
- Measured by: connect-email domain checks and tests.
- Pass line: the sandbox domain and the missing policy record are
  refused; a good domain is judged verified with its policy named;
  all 3 cases give the stated verdict.
- State: partly built
- Backed by: packages/connect-email/src/domain.ts,
  packages/connect-email/src/auth-dns.ts,
  packages/connect-email/src/rates.ts,
  packages/connect-email/src/ramp.ts,
  packages/connect-email/src/dmarc-report.ts,
  packages/connect-email/tests/rules.test.ts,
  packages/connect-email/tests/deliver.test.ts,
  skills/crm-email-specialist/playbooks/deliverability.md,
  skills/crm-email-specialist/frameworks/stop-rules.md,
  skills/crm-email-specialist/frameworks/volume-ramp.md,
  skills/crm-email-specialist/frameworks/dmarc-reports.md
- Taught in: the stop lines (complaints 0.1 and 0.3, hard bounces 2
  per cent) in `stop-rules.md`; the ramp in `volume-ramp.md`; reading
  the three records and aggregate reports in `dmarc-reports.md`;
  one-click unsubscribe, streams, size and BIMI in the playbook.
- Gap: Records, rates, ramp and report reading are code with tests;
  none has run on a live domain or a real aggregate report, and the
  complaint list from a provider is not read.
- Reference: Google and Yahoo bulk sender guidance on spam rates.

### E04. CRM data and lead record

- Mastery: a CRM where each contact has one record, a source and a
  basis, duplicates are caught and stages move forward only.
- Proof task: write 20 fixture leads to a stub CRM, 3 with no basis
  and 2 duplicates by domain.
- Measured by: connect-crm lead rule and adapter tests.
- Pass line: the 3 leads with no basis are refused before any request;
  the duplicates are named; 0 writes repeat on a retry.
- State: partly built
- Backed by: packages/connect-crm/src/lead.ts,
  packages/connect-crm/src/once.ts,
  packages/connect-crm/tests/rules.test.ts,
  packages/connect-crm/tests/hubspot.test.ts,
  skills/crm-email-specialist/frameworks/crm-data-model.md
- Gap: Basis and once rules are code and tested on HubSpot and Zoho writes (23
  tests); no duplicate finder by domain, no stage rule and no 20-lead fixture
  run.
- Reference: HubSpot and Zoho published data model and API limits.

### E05. Lifecycle flows

- Mastery: welcome, abandonment, post purchase, win back and renewal
  plans with timing, exits and a goal, built by the client in their tool.
- Proof task: map the core flows for a fixture shop and write the words of
  the first two.
- Measured by: the lifecycle map record test; an automated reader's trace of
  three paths.
- Pass line: every flow has entry, exit, goal and timing; the reader
  traces 3 of 3 paths with no dead end or loop.
- State: partly built
- Backed by: packages/contract/src/marketing-art-lifecycle-map.ts,
  skills/crm-email-specialist/playbooks/core-flows.md,
  skills/crm-email-specialist/frameworks/flow-timing.md
- Gap: Records are checked (lifecycle map tests); no path tracer finds
  a dead end or a loop, and the automated reader of the trace is not built
  (4er).
- Reference: the Klaviyo and Mailchimp published flow guides.

### E06. Copy, subject lines and design

- Mastery: words that read well in Arabic and English, with a subject
  and preview line, ready for the client's own template.
- Proof task: write the words of one message in both languages for a fixture
  shop.
- Measured by: the engine Arabic checks; an automated reader.
- Pass line: 0 direction faults in the Arabic; every subject under 50
  characters with a preview line.
- State: partly built
- Backed by: skills/crm-email-specialist/frameworks/email-design.md,
  skills/crm-email-specialist/frameworks/subject-lines.md,
  packages/delivery-profiles/tests/market-check.test.ts,
  packages/arabic-check/src/page.ts
- Gap: The Arabic checks read text, not a drawn mail; no fixture message
  has been judged.
- Reference: the Litmus and Email on Acid public client-support data.

### E07. Segmentation and scoring

- Mastery: segments and a lead score that were back-tested on past
  data before use, with a decay and a cap.
- Proof task: back-test a fixture score on 200 past leads.
- Measured by: a back-test script (not in the repository).
- Pass line: the score separates won from lost leads with the top
  third holding at least 2 times the won share of the bottom third.
- State: not built
- Backed by: skills/crm-email-specialist/playbooks/lead-scoring-routing.md,
  skills/crm-email-specialist/frameworks/lead-source-taxonomy.md
- Gap: No back-test code and no fixture leads; the score and the routing are
  text only.

### E08. WhatsApp marketing

- Mastery: a WhatsApp plan and template words the client sends from
  their own account: opt-in, category, hours and a dated cost estimate.
- Proof task: write the plan and two templates for a fixture shop whose list
  has one person who never opted in, and estimate the cost.
- Measured by: an automated reader; the estimate's tests.
- Pass line: the plan leaves out the person with no opt-in and names them;
  the estimate comes from the dated table or says none is read.
- State: partly built
- Backed by: packages/connect-whatsapp/src/rules.ts,
  packages/connect-whatsapp/src/estimate.ts,
  packages/connect-whatsapp/tests/proof.test.ts,
  packages/connect-whatsapp/tests/edges.test.ts
- Gap: The estimate is code with tests; no plan or template has been
  judged, and template approval is Meta's.

### E09. Metrics after privacy changes

- Mastery: reads opens as weak, clicks and conversions as stronger,
  and builds the report on what still holds.
- Proof task: write a lifecycle report from a fixture month.
- Measured by: the lifecycle report record test; an automated reader.
- Pass line: no result is claimed from opens alone; every figure ties
  to a source row; the record test passes.
- State: partly built
- Backed by: packages/contract/src/marketing-art-lifecycle-report.ts,
  packages/contract/tests/marketing-art-lifecycle-report.test.ts,
  skills/crm-email-specialist/frameworks/metrics-after-mpp.md
- Gap: No tie-out of figures to rows in code; nothing checks that opens are not
  used as a result. The record test passes.

### E10. Testing on small lists

- Mastery: a test the client's list can support, and an honest "no
  result" when it cannot.
- Proof task: plan a subject test the client would run on a list of 1,500.
- Measured by: the engine test maths.
- Pass line: the plan states the smallest effect the list can find; a
  test that cannot find the effect it hopes for is refused.
- State: partly built
- Backed by: packages/engine/src/marketing/admath-test.ts,
  skills/crm-email-specialist/frameworks/testing-small-lists.md
- Gap: The maths is two groups with a yes or no result (19 tests); the
  link from the advice is by reading, and no 1,500 plan has been run.

### E11. Incident response

- Mastery: a written incident plan the client follows when a send of
  theirs goes wrong: stop, contain, tell, record.
- Proof task: write the incident plan for a fixture misdirected send by the
  client.
- Measured by: an automated reader of the plan.
- Pass line: the plan names who stops the send, who is told and what is
  recorded, in that order; all 3 are present.
- State: partly built
- Backed by: skills/crm-email-specialist/checklists/incident-containment.md,
  skills/crm-email-specialist/frameworks/stop-rules.md,
  packages/connect-email/src/once.ts
- Gap: The containment checklist is text; no plan has been judged.

### E12. Arabic and bilingual email, rendered

- Mastery: lays out Arabic and bilingual email that reads right when drawn:
  direction, shaping, numerals and mixed-script lines.
- Proof task: check fixture Arabic subject and body text, then render the HTML
  and read it back.
- Measured by: engine arabic-copy tests; packages/arabic-check.
- Pass line: 0 direction, numeral and punctuation faults in the fixture text;
  the rendered page reads back within the stated match; a subject over 50
  characters is named.
- State: partly built
- Backed by: packages/engine/src/marketing/arabic-copy-check.ts,
  packages/engine/tests/marketing/arabic-copy.test.ts,
  packages/arabic-check/tests/readback.test.ts
- Gap: Page render only: no mail client draws it; the OCR path is skipped
  without its tool; a machine reader pass (reader-panel) runs on recorded
  answers only.

### E13. Reading the client's CRM

- Mastery: reads lists, flows and deals from the client's own CRM or mail tool
  and writes nothing without a basis.
- Proof task: read fixture lists, flows and deals from Klaviyo, HubSpot and
  Zoho.
- Measured by: connect-crm tests.
- Pass line: every page is followed and stops at the limit with a cursor;
  the key travels in a header only; a next link off the vendor host is
  ignored; deals carry their amount as a number.
- State: built
- Backed by: packages/connect-crm/src/hubspot.ts,
  packages/connect-crm/src/klaviyo.ts, packages/connect-crm/src/zoho.ts,
  packages/connect-crm/tests/hubspot.test.ts,
  packages/connect-crm/tests/klaviyo.test.ts,
  packages/connect-crm/tests/zoho.test.ts
- Gap: Fakes only; no live account; no Pipedrive, Salesforce or Gulf tools
  (Bitrix, Odoo).

### E14. SMS and the UAE sending window

- Mastery: the plan keeps the client's promotional SMS inside 09:00
  to 18:00 UAE time, wider only on their written word and never past 07:00
  to 21:00, and none without a recorded opt-in.
- Proof task: screen fixture SMS words and a plan naming 03:00, a bought
  list and a recorded opt-in.
- Measured by: engine preflight consent tests.
- Pass line: the 03:00 time is held; the bought list is held; a recorded
  opt-in with a way out passes; all named tests pass.
- State: partly built
- Backed by: packages/engine/src/marketing/preflight-consent.ts,
  packages/engine/tests/marketing/preflight.test.ts
- Gap: The code holds the default and the outer limit; no SMS connector
  exists and we send nothing; sender registration is the client's, no claim
  of compliance.

### E15. Revenue from the CRM back to the ad

- Mastery: ties closed deals back to the ad and the campaign that brought the
  lead, so cost per sale is read from real revenue.
- Proof task: join fixture deals to fixture ad spend by lead source and campaign
  name.
- Measured by: a join check (not in the repository).
- Pass line: every deal is placed or named as unplaced; cost per sale equals
  spend over deals to the fils; 0 deals counted twice.
- State: not built
- Backed by: skills/crm-email-specialist/frameworks/lead-source-taxonomy.md,
  skills/performance-lead/playbooks/lead-to-revenue-reconciliation.md
- Gap: No code joins CRM deals to ad spend; the HubSpot and Zoho reads give the
  deals, the TikTok, LinkedIn and Snapchat joins give the spend; nothing joins
  the two.
