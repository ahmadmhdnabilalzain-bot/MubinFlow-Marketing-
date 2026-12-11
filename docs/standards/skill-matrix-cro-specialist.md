# Skill matrix: the CRO specialist

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4en (mastery, a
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
engine tests were read, not run, in the sandbox that wrote this file
(no dependencies installed); the lead re-runs them.

## Summary of state

Built: 1 row. Partly built: 8. Not built: 1. Rows: 10.

## Rows

### C01. Conversion audit of a page

- Mastery: finds why visitors do not act, from evidence on the page
  and in the data, and ranks the causes by likely effect.
- Proof task: audit a fixture landing page with seeded faults (weak
  first screen, hidden price, long form, no proof) and rank the causes.
- Measured by: the audit record test; web-capture images; a second
  reader with the seeded list.
- Pass line: all 4 seeded faults found, 0 invented; each has a
  screenshot and a ranked effect; the record test passes.
- State: partly built
- Backed by: packages/contract/src/marketing-art-cro-audit.ts,
  packages/web-capture/src/capture.ts,
  skills/cro-specialist/playbooks/cro-audit.md,
  skills/cro-specialist/templates/cro-audit.md
- Gap: no seeded fixture page and no scoring of causes; the record is
  checked, the findings are judged by eye.
- Reference: the Baymard Institute public checkout research; Nielsen
  Norman Group heuristics.

### C02. Test design and sample size

- Mastery: a test sized before it starts, with one primary measure, a
  stop rule and the smallest effect it can find stated.
- Proof task: size a test for a page with 2,000 visits a month and a
  4 percent rate; state whether it can run.
- Measured by: the engine test maths and its tests.
- Pass line: sample and weeks equal the worked examples A to C with
  0 difference; the smallest effect inverts the sample; impossible
  inputs and groups under ten events are refused.
- State: built
- Backed by: packages/engine/src/marketing/admath-test.ts,
  packages/engine/tests/marketing/admath-test.test.ts,
  skills/cro-specialist/frameworks/test-statistics.md
- Gap: none for the maths. Whether a test is worth its weeks is the
  agent's call, read by eye; choosing what to test is row C03.
- Reference: Evan Miller's published sample size method.

### C03. Hypotheses and backlog

- Mastery: every idea written as a cause, a change and a measure, and
  ranked so the next test is the one with most to learn.
- Proof task: write 12 hypotheses from the fixture audit and rank
  them; run the same list past a second reader.
- Measured by: the experiment plan record test; rank agreement of two
  readers.
- Pass line: every hypothesis has cause, change and measure; the two
  readers agree on 4 of the top 5.
- State: partly built
- Backed by: packages/contract/src/marketing-art-experiment-plan.ts,
  skills/cro-specialist/playbooks/hypotheses-and-backlog.md,
  skills/cro-specialist/templates/experiment-plan.md
- Gap: no second-reader trial; ranking is by a stated method only.
- Reference: the published ICE and PIE prioritisation methods.

### C04. Reading a result

- Mastery: calls a test win, loss or no result without stopping early,
  peeking or reading a rise in a side measure as the result.
- Proof task: read three fixture results (clear win, flat, an early
  peek) and write the verdict for each.
- Measured by: the engine significance function; the readout checklist.
- Pass line: 3 of 3 verdicts match the key; the early peek is refused;
  no result is called with the sample below its stated size.
- State: partly built
- Backed by: packages/engine/src/marketing/admath-test.ts,
  packages/engine/tests/marketing/admath-test.test.ts,
  skills/cro-specialist/checklists/test-readout-review.md
- Gap: the function gives the z and p for two groups; it has no
  early-stop or peeking guard, so that refusal is the agent's. Tests on
  revenue per visitor need another method and are not claimed.
- Reference: the published two proportion test and sequential testing
  cautions in the test-statistics framework.

### C05. First screen and message match

- Mastery: the first screen says what, for whom and what next, and
  matches the ad or search that brought the visitor.
- Proof task: write the first screen for a fixture service page from
  its ad and check it at phone width.
- Measured by: web-capture at 390 px; a five second test with a
  second reader.
- Pass line: the second reader states the offer and the next step
  from the first screen in 5 seconds; the main action is visible
  without scrolling at 390 px.
- State: partly built
- Backed by: packages/web-capture/src/capture.ts,
  skills/cro-specialist/frameworks/message-match-and-first-screen.md,
  skills/cro-specialist/playbooks/landing-page-spec.md
- Gap: capture works; no five second trial and no above the fold check
  in code.
- Reference: the Nielsen Norman Group first-impression research.

### C06. Forms and lead flows

- Mastery: the fewest fields that still qualify the lead, with errors,
  consent and phone entry that work for UAE numbers.
- Proof task: rebuild a fixture 9 field form and test it with 5 error
  cases and a UAE phone number.
- Measured by: a form test run in a browser (not in the repository).
- Pass line: 0 fields without a stated reason; all 5 error cases show
  a plain message by the field; a +971 number is accepted in 3 forms.
- State: not built
- Backed by: skills/cro-specialist/playbooks/forms-and-lead-flows.md,
  skills/cro-specialist/frameworks/form-design-evidence.md
- Gap: no form test tool and no fixture form; knowledge only.
- Reference: the Baymard form usability findings.

### C07. Arabic and right to left pages

- Mastery: Arabic pages that read as written for the reader, with
  direction, numerals, mirrored order and type that hold on a phone.
- Proof task: review a fixture Arabic landing page for direction,
  numerals and mixed text.
- Measured by: the engine Arabic checks and the reader panel.
- Pass line: 0 direction or numeral faults from the checker; the
  native reader marks no sentence as translated-sounding.
- State: partly built
- Backed by: packages/engine/src/marketing/arabic-text.ts,
  packages/engine/src/marketing/arabic-text-bidi.ts,
  packages/engine/tests/marketing/arabic-text.test.ts,
  skills/cro-specialist/playbooks/arabic-reader-review.md
- Gap: the checker reads text, not a rendered page; no native reader
  trial.
- Reference: the W3C internationalisation guidance for right to left.

### C08. Speed and phone experience

- Mastery: a page that loads and responds fast on a mid-range phone,
  with the cost of each second shown.
- Proof task: report mobile speed for a fixture page and name the
  three largest delays.
- Measured by: connect-google PageSpeed adapter.
- Pass line: LCP under 2.5 s and INP under 200 ms in the field data,
  or stated as unavailable; 3 delays named with sizes.
- State: partly built
- Backed by: packages/connect-google/src/pagespeed.ts,
  packages/connect-google/tests/pagespeed.test.ts,
  skills/cro-specialist/frameworks/page-speed-and-mobile.md
- Gap: a stub test only; no live run.
- Reference: web.dev Core Web Vitals.

### C09. Research: recordings, surveys, interviews

- Mastery: asks the right visitors the right question, reads sessions
  without privacy harm, and turns findings into hypotheses.
- Proof task: write a five question exit survey and a recording
  review plan with a consent line.
- Measured by: a second reader and the privacy checklist.
- Pass line: 0 leading questions; every recording has a stated
  consent basis; each finding links to a hypothesis.
- State: partly built
- Backed by: skills/cro-specialist/playbooks/user-research.md,
  skills/cro-specialist/frameworks/survey-design.md,
  skills/cro-specialist/frameworks/session-replay-and-privacy.md
- Gap: knowledge and templates only; no tool reads a survey.
- Reference: Nielsen Norman Group usability testing method.

### C10. Low traffic and honest limits

- Mastery: on a site too small to test, uses research, before and
  after reads and bigger changes, and says what is not proven.
- Proof task: write the plan for a page with 300 visits a month.
- Measured by: the engine test maths and a second reader.
- Pass line: the plan refuses a split test the maths cannot support;
  every claim states its evidence class; 0 results called wins.
- State: partly built
- Backed by: packages/engine/src/marketing/admath-test.ts,
  skills/cro-specialist/playbooks/low-traffic-pages.md,
  skills/cro-specialist/examples/low-traffic-plan-tharwa-advisory.md
- Gap: the refusal is code; the plan and its claims are read by eye.
- Reference: the published low-traffic experimentation guidance (CXL).
