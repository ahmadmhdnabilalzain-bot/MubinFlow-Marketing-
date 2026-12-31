# Skill matrix: the CRO specialist

Version 3, 2026-12-11 (round 58: a Taught in field per row, from the
finished pack; no state changed, since no tool run changed. Version 2,
audit 49).
Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill) and 4eo (websites only for web work). The
shape is the one in `skill-matrix-web.md`; read its "How to read it".

## How to read it

Seven fields per row: Mastery, Proof task, Measured by, Pass line,
State, Backed by, and Gap for any row not built. `built` means a proof
could be run today with the tool named and its pass line read from the
output. Knowledge in a pack alone is at most `partly built`.
Reference standards are public methods, read for technique only.

Tools named here:

- **test maths** (`packages/engine/src/marketing/admath-test.ts`):
  sample size, smallest effect a sample can find, significance.
- **web-capture and web-read** (`packages/web-capture/`,
  `packages/web-read/`): record a page at phone and desktop widths and
  read its text and structure.
- **connect-google** (`packages/connect-google/`): GA4 reports and
  PageSpeed, read only.
- **artifact shapes** (`packages/contract/`): the audit, experiment
  plan and landing page spec as checked records.
- **A reference set**: ten public landing pages from leading brands,
  read for technique only, kept by URL. Not made yet.

The agent counts as built only when every row has passed and the owner
has seen the proof work (4en). Today no row has had that step. The
engine tests were run on 2026-12-11 after a workspace install.

## Summary of state

Built: 0 rows. Partly built: 7. Not built: 2. Rows: 9.

## Rows

### C01. Conversion audit of a page

- Mastery: finds why visitors do not act, from evidence on the page and in the
  data, and ranks the causes by likely effect.
- Proof task: audit a fixture landing page with seeded faults (weak first
  screen, hidden price, long form, no proof) and rank the causes.
- Measured by: the audit record test; web-capture images; a second reader with
  the seeded list.
- Pass line: all 4 seeded faults found, 0 invented; each has a screenshot and a
  ranked effect; the record test passes.
- Taught in: `playbooks/cro-audit.md`, `playbooks/heuristic-evaluation.md`,
  `playbooks/site-audit-fix-list.md`, `playbooks/assess-from-outside.md`,
  `templates/cro-audit.md`, `examples/cro-audit-daleel-home-care.md`.
- State: partly built
- Backed by: packages/contract/src/marketing-art-cro-audit.ts,
  packages/web-capture/src/capture.ts,
  skills/cro-specialist/playbooks/cro-audit.md,
  skills/cro-specialist/templates/cro-audit.md, packages/site-audit/src/audit.ts
- Gap: site-audit (23 tests pass) now ranks page faults with evidence and an
  owner, and gives the cro-specialist the contact-route finding. No CRO fixture
  page with the four seeded faults exists, and causes are not scored; the
  findings are judged by eye.
- Reference: the Baymard Institute public checkout research; Nielsen Norman
  Group heuristics.

### C02. First screen and message match

- Mastery: the first screen says what, for whom and what next, and matches the
  ad or search that brought the visitor.
- Proof task: write the first screen for a fixture service page from its ad and
  check it at phone width.
- Measured by: web-capture at 390 px; a five second test with a second reader.
- Pass line: the second reader states the offer and the next step from the first
  screen in 5 seconds; the main action is visible without scrolling at 390 px.
- Taught in: `frameworks/message-match-and-first-screen.md`,
  `frameworks/calls-to-action.md`, .
- State: partly built
- Backed by: packages/web-capture/src/capture.ts,
  skills/cro-specialist/frameworks/message-match-and-first-screen.md,
  packages/proof-clinic/tests/one-action.test.ts,
  packages/site-judge/src/run.ts
- Gap: A browser test holds one primary action above the fold at 390 and 1440
  px, but only on the clinic proof site. No general above-the-fold check and no
  five-second trial (a reader model, no key).
- Reference: the Nielsen Norman Group first-impression research.

### C03. Forms and lead flows

- Mastery: the fewest fields that still qualify the lead, with errors, consent
  and phone entry that work for UAE numbers.
- Proof task: rebuild a fixture 9 field form and test it with 5 error cases and
  a UAE phone number.
- Measured by: a form test run in a browser (not in the repository).
- Pass line: 0 fields without a stated reason; all 5 error cases show a plain
  message by the field; a +971 number is accepted in 3 forms.
- Taught in: `playbooks/forms-and-lead-flows.md`,
  `frameworks/form-design-evidence.md`,
  `frameworks/microcopy-and-ux-writing.md`,
  `frameworks/accessibility-for-conversion.md`, `uae.md` (phone formats).
- State: partly built
- Backed by: skills/cro-specialist/playbooks/forms-and-lead-flows.md,
  skills/cro-specialist/frameworks/form-design-evidence.md,
  packages/proof-clinic/tests/booking.test.ts,
  packages/proof-clinic/tests/validate.test.ts
- Gap: A tested form exists on the clinic proof site: an error per field, focus
  on the first, a UAE mobile accepted as 05x, +9715x and 009715x, Arabic. No
  tool tests another site's form or counts fields without a stated reason.
- Reference: the Baymard form usability findings.

### C04. Arabic and right to left pages

- Mastery: Arabic pages that read as written for the reader, with direction,
  numerals, mirrored order and type that hold on a phone.
- Proof task: review a fixture Arabic landing page for direction, numerals and
  mixed text.
- Measured by: the engine Arabic checks and the Arabic gate (4me).
- Pass line: 0 direction or numeral faults from the checker; the reader
  panel marks no sentence as translated-sounding.
- Taught in: `playbooks/arabic-reader-review.md`,
  `frameworks/arabic-rtl-evidence.md`, `uae.md`,
  `frameworks/microcopy-and-ux-writing.md`.
- State: partly built
- Backed by: packages/engine/src/marketing/arabic-text.ts,
  packages/engine/src/marketing/arabic-text-bidi.ts,
  packages/engine/tests/marketing/arabic-text.test.ts,
  skills/cro-specialist/playbooks/arabic-reader-review.md,
  packages/arabic-check/src/page-scan.ts, packages/reader-panel/src/panel.ts
- Gap: arabic-check renders a page and reads it back by OCR and shaping, and
  reader-panel runs three blind readers; both are tested, neither run on a
  landing page here. The readers need the key (4eg). Nothing says a native
  speaker read it.
- Reference: the W3C internationalisation guidance for right to left.

### C05. Speed and phone experience

- Mastery: a page that loads and responds fast on a mid-range phone, with the
  cost of each second shown.
- Proof task: report mobile speed for a fixture page and name the three largest
  delays.
- Measured by: connect-google PageSpeed adapter.
- Pass line: LCP under 2.5 s and INP under 200 ms in the field data, or stated
  as unavailable; 3 delays named with sizes.
- Taught in: `tools.md` (speed tools).
- State: partly built
- Backed by: packages/connect-google/src/pagespeed.ts,
  packages/connect-google/tests/pagespeed.test.ts,
  packages/site-judge/src/inp.ts
- Gap: site-judge reads LCP, CLS and INP from a local build or URL, throttled
  phone included (Ran 2026-12-11 (audit 49): five proof sites and the app
  judged); no live PageSpeed run (no key); no ranked list of the three biggest
  delays with their sizes.
- Reference: web.dev Core Web Vitals.

### C06. Funnel and measurement set-up

- Mastery: the steps from visit to sale counted once, with events named and the
  leaks ranked.
- Proof task: read a fixture funnel of five steps and name the largest leak;
  read a tag set for double counts.
- Measured by: connect-google GA4 reader; site-look tag reader.
- Pass line: the leak named matches the key; no step counted twice; every tag
  listed with an owner.
- Taught in: `tools.md`.
- State: not built
- Backed by: skills/cro-specialist/SKILL.md,
  tools/gates/check-tracking-plan.mjs
- Gap: tests use stubs; no live property read; no funnel fixture. Size S. In
  place of tags-inspect.ts: check-tracking-plan.mjs does a tracking plan only.
  Removed, as no flow called it: ga4-report.ts.

### C07. WhatsApp, call and form routes

- Mastery: the contact route a UAE buyer prefers is one tap away and its leads
  are counted.
- Proof task: add a WhatsApp tap and a call tap to a fixture page and count
  both.
- Measured by: a browser test.
- Pass line: both routes reach the client; both are counted once (2 of 2); the
  form route still works.
- Taught in: `playbooks/forms-and-lead-flows.md`,
  `frameworks/calls-to-action.md`, `uae.md` (WhatsApp).
- State: partly built
- Backed by: skills/cro-specialist/playbooks/forms-and-lead-flows.md
- Gap: no page component and no count check. Size S.

### C08. Lead quality and speed to lead

- Mastery: leads judged by what the client's team does with them, with the reply
  time measured.
- Proof task: score a fixture month of 40 leads against sales outcomes and time
  to first reply.
- Measured by: connect-crm tests; a second reader.
- Pass line: each lead has an outcome; the median reply time is stated; no
  source is praised on lead count alone.
- Taught in: no pack file.
- State: partly built
- Backed by: packages/connect-crm/package.json
- Gap: knowledge only; no outcome feed in code. Size M.

### C09. Offers, claims and dark patterns

- Mastery: an offer that is true, dated and shown plainly, with no false urgency
  and no hidden cost.
- Proof task: read a fixture page for urgency, scarcity and price claims.
- Measured by: a second reader and the offers checklist.
- Pass line: every claim has a source and a date; no timer that resets; the full
  price shown before checkout.
- Taught in: `frameworks/offers-and-dark-patterns.md`,
  `frameworks/trust-and-social-proof.md`, .
- State: not built
- Backed by: skills/cro-specialist/frameworks/offers-and-dark-patterns.md,
  skills/cro-specialist/frameworks/trust-and-social-proof.md
- Gap: knowledge only; no scanner. No claim of legal compliance is made. Size S.
