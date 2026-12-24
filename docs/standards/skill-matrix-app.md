# Skill matrix: the app itself

Version 2, 2026-12-11 (audit 49).
Owner directions: `LEDGER.md` 4el (every
website and app interface, our own included, is judged against the
six galleries and returned below it), 4ei (our own app is client
zero), 4em (client zero waits for a real web developer) and 4en
(mastery, a proof per skill). The shape is that of
`skill-matrix-web.md`: the seven fields and the meaning of `built`
are the same. A row is `built` only if its proof could be run today
with the tool named and its pass line read from the output.

This file measures the product a client and the operator meet: the
screens in `org/product.json` and `apps/web/`. It measures the app
as built, with no promise that it is good. Two kinds of row sit side
by side. Function rows ask whether the thing works and is kept to its
owner; most of those have a browser or unit test. Craft rows ask
whether it is the work of a leading agency; none of those has a tool
that reads the result, so none is built.

Tools named here:

- **The web tests** (`apps/web/tests/`): vitest tests of the data and
  words, and browser tests in `apps/web/tests/e2e/` that start the
  app on a made-up client with the installed Chromium. Run on 2026-12-11 after a
  workspace install: 24 files, 132 tests pass.
- **site-judge** (`packages/site-judge/`): records a scroll-through,
  screenshots at 1440 and 390 px and the numbers. It judges a
  running local app too, with no sign-in.
- **The website sheet**:
  `skills/quality-reviewer/checklists/website-sheet.md`.
- **A reference set**: the 4el galleries, read for technique only
  (4eh), kept by URL and title.

The app counts as built only when every row has passed and the owner
has seen it work (4en). Today no row has had that last step. No row
claims compliance or regulator acceptance.

## Summary of state

Built: 6 rows. Partly built: 15. Not built: 7. Rows: 28.

## Rows

### A01. Sign-up to the first screen

- Mastery: a stranger signs up in one sitting and sees at once what happens
  next; the study's progress shows with no fee.
- Proof task: sign up as a made-up business with and without a study fee, in
  English, and read the first screen.
- Measured by: the browser tests for sign-up and the study fee.
- Pass line: every step of both journeys passes; the first screen after sign-up
  names the next action; zero errors on the page.
- State: built
- Backed by: apps/web/src/app/sign-up/page.tsx,
  apps/web/src/components/signup/study.tsx, apps/web/tests/e2e/signup.test.ts,
  apps/web/tests/e2e/signup-fee.test.ts, apps/web/tests/study.test.ts,
  packages/signup/src/flow.ts
- Gap: None for function. Ran 2026-12-11 (audit 49): apps/web 24 test files, 132
  tests pass, browser tests among them. Whether the page persuades is row A18.

### A02. Sign-in by e-mail link

- Mastery: a signed-up owner gets in with a link and a stranger gets none; the
  development form cannot reach production.
- Proof task: request a link as a known and an unknown address; open it; start
  the production build and ask for the development form.
- Measured by: the auth and production tests and the sign-in journey.
- Pass line: the known address signs in; the stranger gets no link and no hint;
  the development form is refused in production.
- State: built
- Backed by: apps/web/src/app/sign-in/page.tsx, apps/web/src/server/auth.ts,
  apps/web/tests/auth.test.ts, apps/web/tests/e2e/journeys.test.ts,
  apps/web/tests/e2e/production.test.ts
- Gap: None for the flow. Ran 2026-12-11 (audit 49): apps/web 24 test files, 132
  tests pass, browser tests among them. Real mail delivery is not tested.

### A03. Brief and set-up

- Mastery: the client confirms the brief the agents drafted, links accounts and
  finishes set-up without help, and is never asked for a card number or a
  password.
- Proof task: confirm a brief, link an account, refuse a card number in a set-up
  step, and try a step as a member.
- Measured by: the client browser tests and the connect test.
- Pass line: every step is kept; a card number is refused; a member is refused a
  step; the link made is shown to the client.
- State: partly built
- Backed by: apps/web/src/app/client/connect/[id]/page.tsx,
  apps/web/src/components/client/steps-a.tsx, apps/web/src/server/connect.ts,
  apps/web/tests/connect.test.ts, apps/web/tests/e2e/client.test.ts
- Gap: The link flow runs against the scripted host; no real platform account
  has been linked from the app. Ran 2026-12-11 (audit 49): apps/web 24 test
  files, 132 tests pass, browser tests among them.

### A04. Questions for the client

- Mastery: the few questions that block work are grouped, worded plainly, kept
  when answered and shown in the client's language.
- Proof task: list the questions, answer one, switch language, and paste a card
  number into an answer.
- Measured by: the journey and plain-words tests.
- Pass line: five groups, each worded in both languages; the answer is kept; the
  card number is refused; zero queue words shown.
- State: built
- Backed by: apps/web/src/server/data/mine-questions.ts,
  apps/web/src/components/client/form.tsx, apps/web/tests/e2e/journeys.test.ts,
  apps/web/tests/plain-words.test.ts
- Gap: None for function. Ran 2026-12-11 (audit 49): apps/web 24 test files, 132
  tests pass, browser tests among them. Wording quality is rows A13 and A19.

### A05. Plan, tiers and price lines

- Mastery: the client sees what each tier buys in plain lines and chooses or
  declines; no figure is stated by a page or agent; the price shows before
  paying (5ca), with no VAT line (4ru).
- Proof task: open the plan and tiers as owner and as member.
- Measured by: the journey, client and plain-words tests.
- Pass line: no price figure shows before the pay step and no VAT line
  shows; a member is refused the choice and the owner is not; money is
  AED and a figure.
- State: partly built
- Backed by: apps/web/src/app/client/plan/page.tsx,
  apps/web/src/components/client/tiers.tsx,
  apps/web/src/components/client/priced.tsx, apps/web/src/server/money.ts,
  apps/web/tests/e2e/journeys.test.ts, apps/web/tests/plain-words.test.ts
- Gap: the pages and tests as run 2026-12-11 (audit 49, 132 tests pass) price
  every line; only the two content packages may be told. Whether the page sells
  is row A18.

### A06. Payment

- Mastery: a card payment that opens work on success, holds it and says so on
  failure, and refuses a forged call-back.
- Proof task: pay, fail a payment, and post a forged call-back to the hosted
  checkout against the scripted gateway.
- Measured by: the sign-up browser tests and the gateway tests.
- Pass line: a paid order opens work; a failed payment holds work and says so;
  the forged call-back is refused; zero cards stored.
- State: partly built
- Backed by: apps/web/src/app/checkout/[client]/page.tsx,
  apps/web/src/app/api/pay/callback/route.ts, apps/web/tests/e2e/signup.test.ts,
  packages/pay-stripe/tests/stripe.test.ts, packages/pay-stripe/src/index.ts
- Gap: The live gateway test needs keys and has not run; no real card has been
  charged; no reversal or dispute path is tested
  (we issue no refund, 4no). The forged call-back and failed
  payment tests pass (Ran 2026-12-11 (audit 49): apps/web 24 test files, 132
  tests pass, browser tests among them.).

### A07. Work and review

- Mastery: a piece arrives, the owner approves or sends it back with a comment,
  the new version sits beside the request, a member can only look.
- Proof task: approve one piece, send one back, and try both as a member.
- Measured by: the client browser tests.
- Pass line: approve and send back work for the owner and are all refused for a
  member; the operator sees the comment; the version shows beside the request.
- State: built
- Backed by: apps/web/src/components/client/piece-frame.tsx,
  apps/web/src/components/client/decide.tsx,
  apps/web/src/components/client/versions.tsx, apps/web/tests/client.test.ts,
  apps/web/tests/e2e/client.test.ts
- Gap: None for function. Ran 2026-12-11 (audit 49): apps/web 24 test files, 132
  tests pass, browser tests among them. Opening a video or a long page is not
  tested.

### A08. Figures in plain words

- Mastery: results shown as what they mean for sales and enquiries, true to the
  source, with the target beside the result.
- Proof task: load the figures for a made-up client and read each chart against
  its source numbers.
- Measured by: the figures browser test; a reader who is not a marketer reads
  the page and answers three questions.
- Pass line: every plotted number equals its source; the reader answers 3 of 3
  questions right without help.
- State: partly built
- Backed by: apps/web/src/components/client/chart.tsx,
  apps/web/src/components/client/figures-body.tsx,
  apps/web/src/server/data/figures-build.ts, apps/web/tests/e2e/figures.test.ts
- Gap: The plotted numbers are tested; no non-marketer reader has tried the
  page, and a reader model needs the key.

### A09. Orders and invoices

- Mastery: each client sees its own orders and invoices, the PDF carries no
  VAT or tax line (4ru, 4vk), and the number is stable.
- Proof task: open an order and an invoice as two clients; download the PDF;
  read its fields against the invoice field list.
- Measured by: the journey and sign-up browser tests; the PDF test.
- Pass line: a client sees its own and no other; the PDF holds every field on
  the list; no VAT line or TRN shows.
- State: partly built
- Backed by: apps/web/src/app/invoices/[client]/page.tsx,
  apps/web/src/app/client/orders/page.tsx, packages/signup/src/invoice.ts,
  packages/signup/tests/pdf.test.ts, apps/web/tests/e2e/journeys.test.ts
- Gap: no accountant has read the invoice; the field list is not a claim of
  compliance.

### A10. Operator console

- Mastery: the operator sees every client, what waits and for whom, documents
  with every version kept, runs and cost, in one place.
- Proof task: sign in as the operator; list clients; open one; read a document
  and its versions.
- Measured by: the operator browser test and the access test.
- Pass line: the list shows what waits and for whom; every version of a document
  opens; a person who is not the operator is refused.
- State: partly built
- Backed by: apps/web/src/app/owner/clients/page.tsx,
  apps/web/src/app/owner/clients/[client]/page.tsx,
  apps/web/tests/access.test.ts
- Gap: The operator screens were removed (4qp); the owner side lists clients.
  A document viewer with every version is not on the owner side yet. Before
  the removal: Ran 2026-12-11 (audit 49): apps/web 24 test files, 132
  tests pass, browser tests among them. Behaviour with a hundred clients is not
  tested (row A25).

### A11. Operator health, costs and standing

- Mastery: the operator sees spend, queue, vendor and grant health, and each
  client's standing, before the client sees a problem.
- Proof task: load the health, cost and standing pages on a run with a seeded
  alert and a seeded overspend.
- Measured by: the health, costs and first-shot tests, unit and browser.
- Pass line: the seeded alert and the overspend both show on the page with the
  right figure (2 of 2); totals equal the run's own records.
- State: partly built
- Backed by: apps/web/src/app/owner/health/page.tsx,
  apps/web/src/app/owner/costs/page.tsx,
  apps/web/src/app/owner/standing/page.tsx, apps/web/tests/costs.test.ts,
  apps/web/tests/first-shot.test.ts
- Gap: The operator screens were removed (4qp); the owner side shows health,
  costs and standing. Order margins and the grant list are not on it yet.
  Before the removal: Ran 2026-12-11 (audit 49): apps/web 24 test files,
  132 tests pass, browser tests among them. Nothing yet sends the operator an
  alert outside the page (row A22).

### A12. Isolation and security

- Mastery: a client reaches only its own pages and files; no page fails with a
  server error on a bad address; scripts carry a nonce.
- Proof task: request another client's page, order, invoice and file; request
  malformed addresses; read the page headers.
- Measured by: the access, safe and browser tests.
- Pass line: every cross-client request is refused; zero 500s on the malformed
  set; the policy carries a nonce on client and operator.
- State: built
- Backed by: apps/web/src/server/access.ts,
  apps/web/src/app/api/file/[client]/[...ref]/route.ts,
  apps/web/tests/access.test.ts, apps/web/tests/safe.test.ts,
  apps/web/tests/e2e/client.test.ts, apps/web/tests/e2e/signup.test.ts
- Gap: None for these checks. Ran 2026-12-11 (audit 49): apps/web 24 test files,
  132 tests pass, browser tests among them. No outside penetration test.

### A13. Arabic wording

- Mastery: every client line reads as natural formal Arabic (MSA, 4rh), with
  the
  Arabic gate (4me)'s attestation, not a literal translation.
- Proof task: send every Arabic line in the messages file to the gulf-reader's
  attested-usage check and read the verdict.
- Measured by: the message-keys test for parity; the gulf-reader's check for
  wording.
- Pass line: both languages hold the same keys; every Arabic line is attested or
  listed as waiting, none shown as read when it is not.
- State: partly built
- Backed by: apps/web/src/messages/ar.json, apps/web/src/messages/en.json,
  apps/web/tests/message-keys.test.ts, apps/web/arabic-attest.md,
  packages/reader-panel/src/panel.ts
- Gap: Message-key parity passes. New Arabic lines wait for the Arabic gate
  (4me) (built, run on recorded answers only; live readers need the key, 4eg);
  today nothing says an Arabic line was read as natural Arabic.

### A14. Arabic layout

- Mastery: the screens mirror as a native app would: direction, icons, charts,
  numerals, fonts and spacing, with no broken join.
- Proof task: capture every client and operator screen in Arabic at 1440 and 390
  px; the Arabic gate (4me) marks faults.
- Measured by: a screenshot set from site-judge or the browser tests; the
  reader's fault list.
- Pass line: zero layout faults marked on all captured screens; every chart and
  table reads right to left.
- State: not built
- Backed by: apps/web/src/app/layout.tsx,
  apps/web/src/components/lang-switch.tsx, apps/web/tests/e2e/client.test.ts,
  packages/arabic-check/src/page-scan.ts
- Gap: Found 2026-12-11: site-judge's `?lang=ar` does not switch the app (judge
  reads `direction ltr (not switched)` on /sign-in and /sign-up), so no Arabic
  screen can be captured yet; the app switches by a button that posts a form.
  Needs a switch the judge can drive, then arabic-check on the capture. Size S
  to M.

### A15. Phone use

- Mastery: every client journey works with one hand on a 390 px phone: reachable
  actions, no sideways scroll, readable type.
- Proof task: drive sign-up, review and payment at 390 x 844 and list overflow
  and tap targets.
- Measured by: a browser test at the phone preset; site-judge's phone
  screenshots.
- Pass line: zero horizontal scroll on every page; every tap target at least 44
  px; each journey completes.
- State: partly built
- Backed by: apps/web/src/components/shell.tsx,
  apps/web/tests/plain-words.test.ts, packages/site-judge/src/types.ts,
  packages/site-judge/src/run.ts
- Gap: site-judge can now judge a running local app. Ran 2026-12-11: production
  build of apps/web on a made-up client, /sign-in and /sign-up at 390 px: no
  sideways scroll in all runs. Signed-in client and operator pages and the tap
  targets are not run.

### A16. Speed

- Mastery: every screen paints in under 2.5 s on a mid phone over slow 4G and
  answers a tap in under 200 ms.
- Proof task: measure each client and operator page on emulated mid phone and
  slow 4G, three runs each; break a budget on purpose.
- Measured by: site-judge or PageSpeed through `packages/connect-google` against
  a running build.
- Pass line: LCP under 2.5 s, INP under 200 ms, CLS under 0.1 on every page, on
  three runs.
- State: partly built
- Backed by: packages/connect-google/src/pagespeed.ts,
  packages/site-judge/src/judge.ts
- Gap: Ran 2026-12-11: /sign-in and /sign-up, production build, software GL, one
  run each: LCP 60 to 108 ms, CLS 0, worst INP 40 ms (throttled phone),
  throttled phone LCP 60 to 556 ms. Not run: signed-in pages (the judge has no
  sign-in), three runs, a budget.

### A17. Accessibility

- Mastery: built to the WCAG 2.2 AA criteria, reported by criterion:
  contrast, focus, names, keyboard order, reduced motion, Arabic order.
- Proof task: scan every page with axe and drive each journey by keyboard alone.
- Measured by: an axe-core run (run only, not bundled) in the browser tests; a
  keyboard run recorded on the website sheet.
- Pass line: zero serious or critical findings on every page; every control
  reachable and visible on focus; text contrast 4.5:1.
- State: partly built
- Backed by: apps/web/tests/plain-words.test.ts, apps/web/src/app/globals.css,
  skills/quality-reviewer/frameworks/accessibility-rows.md
- Gap: The muted colours are tested for 4.5:1. No axe run, no keyboard walk;
  site-judge does not read the accessibility tree.

### A18. The look against the 4el galleries

- Mastery: the app is as well designed as the work in the six galleries:
  hierarchy, type, spacing, motion and a clear identity.
- Proof task: capture the ten main screens at 1440 and 390 px and score them
  against the reference set on the website sheet.
- Measured by: the website sheet, scored by a second reader, with site-judge
  captures.
- Pass line: every screen scores 90 of 100 or more on concept and detail, with
  no critical fault.
- State: not built
- Backed by: apps/web/src/app/globals.css,
  apps/web/src/components/ui/button.tsx, apps/web/src/components/ui/card.tsx,
  skills/quality-reviewer/checklists/website-sheet.md,
  packages/site-judge/src/judge.ts
- Gap: site-judge can capture the app now, so the missing piece is the scored
  review (a reviewer model, no key) and the design work itself. One accent
  colour and plain cards; client zero waits for the web developer (4em).

### A19. Plain words and honest copy

- Mastery: no jargon or queue words reach the client; money is AED and a figure;
  nothing claims compliance, a ranking or a result.
- Proof task: scan every message and page text for banned words and claims; a
  non-marketer reads five screens.
- Measured by: the plain-words and message-keys tests; a word scan; a reader's
  notes.
- Pass line: zero banned words or claims on the scan; the reader names the next
  action on each of five screens.
- State: partly built
- Backed by: apps/web/tests/plain-words.test.ts,
  apps/web/tests/message-keys.test.ts, apps/web/src/messages/en.json
- Gap: The tests cover named groups; no whole-text scan and no outside reader.
  Ran 2026-12-11 (audit 49): apps/web 24 test files, 132 tests pass, browser
  tests among them.

### A20. Empty, error and waiting states

- Mastery: a new client with nothing yet, a failed step and a long wait each
  show what is happening and what to do.
- Proof task: open each client page on an empty run, on a failed payment and on
  a refused action; read the text shown.
- Measured by: the browser tests; a reader's notes.
- Pass line: no page is blank or shows a stack; each says the next action; a bad
  address answers 404.
- State: partly built
- Backed by: apps/web/src/components/refusal.tsx,
  apps/web/src/components/client/notice.tsx,
  apps/web/src/server/data/waiting.ts, apps/web/tests/e2e/client.test.ts,
  apps/web/tests/e2e/signup.test.ts
- Gap: The 404 and the failed payment are tested; the empty run is not.

### A21. Unsubscribe and consent

- Mastery: one touch ends messages, with no sign-in; a look changes nothing; the
  answer is kept.
- Proof task: open the link as a mail scanner would, then confirm it once, then
  open it again.
- Measured by: the unsubscribe unit test and the journey test.
- Pass line: the first look changes nothing; one touch records the answer; every
  later visit shows it kept.
- State: built
- Backed by: apps/web/src/app/unsubscribe/[id]/page.tsx,
  apps/web/src/server/unsubscribe.ts, apps/web/tests/unsubscribe.test.ts,
  apps/web/tests/e2e/journeys.test.ts
- Gap: None for function. Ran 2026-12-11 (audit 49): apps/web 24 test files, 132
  tests pass, browser tests among them.

### A22. Alerts and notices

- Mastery: the operator and the client are told what waits for them where they
  already look, before they have to check.
- Proof task: seed a failed payment, a piece awaiting review and an overspend;
  read what each person is sent.
- Measured by: a mail and message test on the scripted host.
- Pass line: each of the 3 seeded events sends 1 notice to the right person,
  once, in their language; none to a stranger.
- State: not built
- Backed by: apps/web/src/server/data/waiting.ts
- Gap: the page shows what waits; nothing is sent outside it (no notification
  code in apps/web/src). Size M.

### A23. A daily results page against targets (4bd)

- Mastery: the client sees each morning what the spend did for their own
  figures, against the target set in phase 1.
- Proof task: load a made-up client with ninety days of figures and read the
  page.
- Measured by: the figures browser test; source row tie-out.
- Pass line: every number ties to a source row; the target sits beside the
  result; an empty source says so.
- State: partly built
- Backed by: apps/web/src/components/client/figures-body.tsx,
  apps/web/tests/e2e/figures.test.ts
- Gap: tested on made-up data; no live source (Search Console, GA4, an ad
  account) feeds it from the app. Size M.

### A24. Data rights

- Mastery: a client can take their data out and ask for it to be deleted; the
  operator can do it and show it was done.
- Proof task: export one made-up client's data, delete it, and read what
  remains.
- Measured by: an access test plus a deletion test.
- Pass line: the export holds every document and order; after deletion no file
  or row of the client remains but the invoice record the law keeps.
- State: not built
- Backed by: apps/web/src/server/access.ts
- Gap: no export or deletion path found in apps/web/src. No claim of compliance
  is made. Size M.

### A25. Fifty new clients a day (4bd)

- Mastery: the app and the host carry the target intake without a slow page or a
  lost order.
- Proof task: sign up fifty made-up clients in an hour and read the operator
  pages.
- Measured by: a load script and site-judge.
- Pass line: zero failed sign-ups; operator list under 2.5 s with fifty clients.
- State: not built
- Backed by: packages/host-pg/package.json, packages/host-prod/package.json
- Gap: the Postgres host passes its tests (78 pass, 43 skipped, run 2026-12-11)
  but no load run exists. Size M.

### A26. Backups, restore and uptime of the app

- Mastery: the host can be restored from a backup in a stated time, and the
  owner is told when it is down.
- Proof task: back up a made-up run, destroy it, restore it.
- Measured by: host-prod and host-pg tests.
- Pass line: restored data equals the backup; time to restore under 15 minutes.
- State: partly built
- Backed by: packages/host-prod/deploy, packages/host-pg/package.json
- Gap: Ran 2026-12-11: host-prod 75 tests pass, 1 fails on a missing generated
  asset (`npm run assets` makes it); no restore test or uptime alarm found.

### A27. A help route for the client

- Mastery: a stuck client finds who to ask and what it will cost in time, from
  every screen.
- Proof task: open each client page and find the help route; send one question.
- Measured by: a browser test.
- Pass line: every client page shows the route; a question reaches the operator
  queue.
- State: not built
- Backed by: apps/web/src/components/shell.tsx
- Gap: no help or contact route in the messages or pages. Size S.

### A28. Safari, Firefox and a real phone

- Mastery: every client journey checked in the engines the client uses.
- Proof task: run the sign-up, review and payment journeys in WebKit and
  Firefox.
- Measured by: the browser tests in each engine.
- Pass line: every journey completes in all three engines.
- State: not built
- Backed by: apps/web/tests/e2e/kit.ts
- Gap: only Chromium is installed here (/opt/pw-browsers). Size M.
