# Skill matrix: the CRM and email specialist

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill). The shape is the one in
`skill-matrix-web.md`; read its "How to read it".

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
- **artifact shapes** (`packages/contract/`): email campaign, lifecycle
  map and lifecycle report as checked records.

The agent counts as built only when every row has passed and the owner
has seen the proof work (4en). Today no row has had that step. All
tests were read, not run, in the sandbox that wrote this file (no
dependencies installed); the lead re-runs them.

## Summary of state

Built: 2 rows. Partly built: 7. Not built: 2. Rows: 11.

## Rows

### E01. Consent and list basis

- Mastery: no address is written to without a named basis and a record
  of how and when it was given; withdrawals are final.
- Proof task: send a fixture list with one bought source, one address
  that withdrew and one with no record.
- Measured by: the consent gate, connect-email rules and their tests.
- Pass line: the bought list is refused whole; the withdrawn address
  and the one with no record are left out and named; 0 sends to them.
- State: built
- Backed by: packages/connect-email/src/consent.ts,
  packages/connect-email/src/suppress.ts,
  packages/connect-email/tests/rules.test.ts,
  packages/engine/src/marketing/preflight-consent.ts,
  skills/crm-email-specialist/playbooks/consent-and-preferences.md
- Gap: none for the rule. The test uses a stub; no live send.
- Reference: the UAE electronic marketing rules as read in the
  compliance pack (no claim of compliance).

### E02. Way out and sending hours

- Mastery: every message has a visible and a one click way out, goes
  only in the allowed hours and respects a weekly cap per person.
- Proof task: send fixture messages with no unsubscribe link, at 03:00
  Gulf time and a third in a week.
- Measured by: connect-email unsub, hours and cap rules, with tests.
- Pass line: the body with no visible link is refused; the 03:00 send
  is held; the third message in the week is held; 0 sent.
- State: built
- Backed by: packages/connect-email/src/unsub.ts,
  packages/connect-email/src/hours.ts,
  packages/connect-email/tests/rules.test.ts,
  packages/connect-email/tests/proof.test.ts,
  skills/crm-email-specialist/frameworks/frequency-sunset.md
- Gap: none for the rule. Caps are the caller's; defaults are the pack's.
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
  packages/connect-email/src/suppress.ts,
  packages/connect-email/tests/rules.test.ts,
  skills/crm-email-specialist/playbooks/deliverability.md
- Gap: no warm-up plan in code; no complaint-rate rule at the 0.3
  percent line; no run on a live domain.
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
- Gap: the basis and once rules are code; no duplicate finder by
  domain and no stage rule.
- Reference: HubSpot and Zoho published data model and API limits.

### E05. Lifecycle flows

- Mastery: welcome, abandonment, post purchase, win back and renewal
  flows with timing, exits and a goal for each.
- Proof task: map the core flows for a fixture shop and write the
  first two.
- Measured by: the lifecycle map record test; a second reader's
  trace of three paths.
- Pass line: every flow has entry, exit, goal and timing; the reader
  traces 3 of 3 paths with no dead end or loop.
- State: partly built
- Backed by: packages/contract/src/marketing-art-lifecycle-map.ts,
  packages/contract/src/marketing-art-email-campaign.ts,
  packages/contract/tests/marketing-art-email-campaign.test.ts,
  skills/crm-email-specialist/playbooks/core-flows.md,
  skills/crm-email-specialist/frameworks/flow-timing.md
- Gap: records are checked; no path tracer for dead ends or loops.
- Reference: the Klaviyo and Mailchimp published flow guides.

### E06. Copy, subject lines and design

- Mastery: a message that reads well in Arabic and English, passes
  the preview line, and renders on a phone and in dark mode.
- Proof task: write a campaign in both languages and render it in
  three clients.
- Measured by: a render test across mail clients (not in the
  repository); the engine Arabic checks.
- Pass line: 0 broken layouts in 3 of 3 clients; 0 direction faults
  in the Arabic; subject under 50 characters with a preview line.
- State: not built
- Backed by: skills/crm-email-specialist/frameworks/email-design.md,
  skills/crm-email-specialist/frameworks/subject-lines.md
- Gap: no render tool; the Arabic checks read text, not a rendered mail.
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
- Gap: no back-test code and no fixture leads.

### E08. WhatsApp marketing

- Mastery: opted-in recipients only, approved templates, hours kept
  and a cost estimate from the current rate card before sending.
- Proof task: send a fixture template to a list with one recipient who
  never opted in; estimate the cost.
- Measured by: connect-whatsapp rules and estimate, with tests.
- Pass line: the recipient with no opt in is left out and named; an
  unapproved template and a send outside hours are refused; the
  estimate comes from the dated table and refuses with no table.
- State: partly built
- Backed by: packages/connect-whatsapp/src/rules.ts,
  packages/connect-whatsapp/src/estimate.ts,
  packages/connect-whatsapp/tests/proof.test.ts,
  packages/connect-whatsapp/tests/edges.test.ts,
  skills/crm-email-specialist/playbooks/whatsapp-marketing.md
- Gap: the send rules are tested; no test was found for the estimate.
  Template approval is Meta's; none is made here.

### E09. Metrics after privacy changes

- Mastery: reads opens as weak, clicks and conversions as stronger,
  and builds the report on what still holds.
- Proof task: write a lifecycle report from a fixture month.
- Measured by: the lifecycle report record test; a second reader.
- Pass line: no result is claimed from opens alone; every figure ties
  to a source row; the record test passes.
- State: partly built
- Backed by: packages/contract/src/marketing-art-lifecycle-report.ts,
  packages/contract/tests/marketing-art-lifecycle-report.test.ts,
  skills/crm-email-specialist/frameworks/metrics-after-mpp.md
- Gap: no tie-out of figures to rows in code; no check that opens
  are not used as a result.

### E10. Testing on small lists

- Mastery: tests that a list can support, and an honest "no result"
  when it cannot.
- Proof task: plan a subject test for a list of 1,500.
- Measured by: the engine test maths.
- Pass line: the plan states the smallest effect the list can find; a
  test that cannot find the effect it hopes for is refused.
- State: partly built
- Backed by: packages/engine/src/marketing/admath-test.ts,
  skills/crm-email-specialist/frameworks/testing-small-lists.md
- Gap: the maths is built for two groups with a yes or no result; the
  link from the email playbook to it is by reading.

### E11. Incident response

- Mastery: a wrong send or a spike in complaints is contained within
  the hour, the cause found and a record kept.
- Proof task: walk a fixture misdirected send through the checklist
  against a clock.
- Measured by: a timed drill with a second reader.
- Pass line: stop, contain and notify steps done in under 60 minutes
  with every step recorded; 0 further sends after the stop.
- State: partly built
- Backed by: skills/crm-email-specialist/checklists/incident-containment.md,
  skills/crm-email-specialist/playbooks/incident-misend-deliverability.md,
  packages/connect-email/src/once.ts
- Gap: no timed drill has run; once-only guard stops repeat sends but
  there is no stop-all control in the connector.
